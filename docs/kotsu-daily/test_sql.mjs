// 毎日の1問の サーバー（migration.sql → migration_2.sql）の 確かめ。PGlite（npm i @electric-sql/pglite@0.2）の 入った フォルダで: node test_sql.mjs
// kotsu の 必要な 部分（orgs・users・sessions・rate・_who・_err・_h・_rate_hit・_rate_locked）だけ 小さく 再現して、その1（migration.sql）で 前の しくみの 記録を 作ってから、その2（migration_2.sql）を 2回 流して 試す。
import { PGlite } from '@electric-sql/pglite'; import fs from 'fs';
const db = new PGlite();
const q = async (s, p) => (await db.query(s, p)).rows;
await db.exec(`
create role anon; create role authenticated;
create schema kotsu; create schema extensions;
create table kotsu.orgs (id uuid primary key, active boolean default true);
create table kotsu.users (id uuid primary key, org_id uuid references kotsu.orgs(id), role text, active boolean default true);
create table kotsu.sessions (token_hash text primary key, user_id uuid, kind text, expires_at timestamptz, last_seen timestamptz default now());
create table kotsu.rate (k text primary key, n int, since timestamptz);
create function kotsu._err(p_code text) returns void language plpgsql as $$ begin raise exception '%', p_code; end $$;
create function kotsu._h(p text) returns text language sql as $$ select md5(p) $$;
create function kotsu._who(p_token text) returns kotsu.users language plpgsql as $$
declare s kotsu.sessions; u kotsu.users; begin
  select * into s from kotsu.sessions where token_hash = kotsu._h(p_token); if not found then perform kotsu._err('auth'); end if;
  select * into u from kotsu.users where id = s.user_id; return u; end $$;
create function kotsu._rate_hit(p_k text, p_win interval) returns void language sql as $$
  insert into kotsu.rate (k, n, since) values (p_k, 1, now()) on conflict (k) do update set
    n = case when kotsu.rate.since < now() - p_win then 1 else kotsu.rate.n + 1 end,
    since = case when kotsu.rate.since < now() - p_win then now() else kotsu.rate.since end $$;
create function kotsu._rate_locked(p_k text, p_lim integer, p_win interval) returns boolean language sql stable as $$
  select exists (select 1 from kotsu.rate r where r.k = p_k and r.n >= p_lim and r.since > now() - p_win) $$;
insert into kotsu.orgs values ('00000000-0000-0000-0000-00000000000a', true), ('00000000-0000-0000-0000-00000000000b', true);
insert into kotsu.users values ('00000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-00000000000a','student',true),
 ('00000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-00000000000a','student',true),
 ('00000000-0000-0000-0000-000000000003','00000000-0000-0000-0000-00000000000a','teacher',true),
 ('00000000-0000-0000-0000-000000000004','00000000-0000-0000-0000-00000000000b','student',true);
insert into kotsu.sessions values (md5('tok1'),'00000000-0000-0000-0000-000000000001','user',now()+interval '1 day'),
 (md5('tok2'),'00000000-0000-0000-0000-000000000002','user',now()+interval '1 day'),
 (md5('tokT'),'00000000-0000-0000-0000-000000000003','user',now()+interval '1 day'),
 (md5('tok4'),'00000000-0000-0000-0000-000000000004','user',now()+interval '1 day');
`);
await db.exec(fs.readFileSync('/home/user/math-dialogue/docs/kotsu-daily/migration.sql', 'utf8'));
const today = (await q(`select ((now() at time zone 'Asia/Tokyo')::date)::text d`))[0].d;
const dd = async (n) => (await q(`select ((now() at time zone 'Asia/Tokyo')::date - ${n})::text d`))[0].d;
const d1 = await dd(1), d2 = await dd(2), d3 = await dd(3), d5 = await dd(5);
// その1 の しくみで 正解した 記録（読みかえの 確かめ用）
await q(`insert into kotsu.daily_log (user_id, org_id, d, lv, tries, solved_at) values ('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-00000000000a', $1::date, 1, 2, now() - interval '5 days')`, [d5]);   // 5日前に その1 で 正解した ことに する
await q(`select kotsu.s_daily_mark('tok2', $1::date, 2, 'ok')`, [d2]);
const M2 = fs.readFileSync('/home/user/math-dialogue/docs/kotsu-daily/migration_2.sql', 'utf8');
await db.exec(M2); await db.exec(M2);   // 2回 流しても よいか
const ans = async (t, d, lv, a, okk) => { try { return (await q('select kotsu.s_daily_answer($1,$2::date,$3,$4,$5) r', [t, d, lv, a, okk]))[0].r; } catch (e) { return 'ERR ' + e.message; } };
const stats = async (t, a, b) => { try { return (await q('select kotsu.s_daily_stats($1,$2::date,$3::date) r', [t, a, b]))[0].r; } catch (e) { return 'ERR ' + e.message; } };
let fail = 0; const ok = (n, c, i) => { console.log((c ? 'PASS' : 'FAIL') + '  ' + n + (c ? '' : '  ' + JSON.stringify(i))); if (!c) fail++; };
const leak = (x) => JSON.stringify(x).match(/"correct":\s*(true|false)/);
let r = await ans('tok1', today, 1, '50π', false); ok('きょうの問題に 答えを 出す：正誤は 返さない（本人にも）', r.ok && !r.locked && r.tries === 1 && r.stats[0].answered === 1 && r.stats[0].correct === null && r.stats[0].mine.answer === '50π' && !leak(r), r);
r = await ans('tok1', today, 1, ' 53π ', true); ok('答えを 変えられる：新しい 答えに なる・出した人は 1人のまま', r.tries === 2 && r.stats[0].answered === 1 && r.stats[0].mine.answer === '53π' && r.stats[0].solved === 0 && !leak(r), r);
r = await ans('tok2', today, 1, '53π', true); ok('2人目：出した人 2人・正解の 人数は まだ 出ない', r.stats[0].answered === 2 && r.stats[0].correct === null && !leak(r), r);
r = await ans('tok2', d2, 3, '12', true); ok('2日前の問題（答え合わせの 前）は まだ 出せる', !r.locked && r.stats[0].correct === null, r);
r = await ans('tok2', d3, 3, '12', true); ok('3日前の問題（答え合わせの日）は 変えられない（locked）・記録しない', r.locked === true && r.stats.length === 0, r);
r = await ans('tok4', today, 1, '53π', true); ok('ほかの学校の 生徒は 別に 数える', r.stats[0].answered === 1, r);
r = await ans('tokT', today, 1, '1', true); ok('先生は 出せない', /role/.test(r), r);
r = await ans('tok1', '2099-01-01', 1, '1', true); ok('未来の日は だめ', /bad_daily/.test(r), r);
r = await ans('tok1', today, 4, '1', true); ok('レベル 4 は だめ', /bad_daily/.test(r), r);
r = await ans('tok1', today, 1, '   ', true); ok('からの 答えは だめ', /bad_daily/.test(r), r);
r = await ans('tok1', today, 1, 'x'.repeat(61), true); ok('長すぎる 答えは だめ', /bad_daily/.test(r), r);
r = await ans('tok1', today, 1, '1', null); ok('正誤が ないのは だめ', /bad_daily/.test(r), r);
r = await ans('bad', today, 1, '1', true); ok('ログインなし', /auth/.test(r), r);
// 答え合わせの日の あと：その1 の 正解（5日前）は 正解として 数える・本人の 正誤も 出る
let s = await stats('tok2', d5, today);
const x5 = s.stats.find((x) => x.d === d5 && x.lv === 1), x2 = s.stats.find((x) => x.d === d2 && x.lv === 2), xt = s.stats.find((x) => x.d === today && x.lv === 1);
ok('答え合わせの すんだ日：正解の 人数と 本人の 正誤が 出る（その1 の 正解を 読みかえ）', x5 && x5.open === true && x5.answered === 1 && x5.correct === 1 && x5.mine.correct === true && x5.mine.answer === null, x5);
ok('答え合わせの 前の日：その1 の 正解も 正誤は 出さない', x2 && x2.open === false && x2.correct === null && x2.mine.correct === null && x2.solved === 0, x2);
ok('きょう：出した人 2人・正誤は 出さない・生徒数', xt && xt.answered === 2 && xt.correct === null && s.students === 2 && xt.mine.answer === '53π', { xt, students: s.students });
await db.exec(`update kotsu.daily_log set d = d - 3 where d = '${today}'`);   // 3日 たった ことに する
s = await stats('tok1', d3, d3); ok('3日 たつと：tok1（50π→53π に 変えた）は 正解・正解 2人／出した 2人', s.stats[0].open && s.stats[0].correct === 2 && s.stats[0].answered === 2 && s.stats[0].mine.correct === true && s.stats[0].mine.answer === '53π', s);
r = await ans('tok1', d3, 1, '99', false); ok('答え合わせの あとは 変えられない（答えは 53π のまま）', r.locked && r.stats[0].mine.answer === '53π' && r.stats[0].mine.correct === true, r);
s = await stats('tok1', '2026-01-01', '2026-12-31'); ok('stats：長すぎる期間は だめ', /bad_daily/.test(s), s);
for (let i = 0; i < 300; i++) await ans('tok1', today, 3, String(i), false);
r = await ans('tok1', today, 3, '1', true); ok('1時間に 300回より 多いと 止まる', /rate/.test(r), r);
const pr = await q(`select relrowsecurity rls from pg_class where relname='daily_log'`); ok('RLS が 有効', pr[0].rls === true, pr);
const g = await q(`select has_function_privilege('anon','kotsu.s_daily_answer(text,date,integer,text,boolean)','execute') a, has_function_privilege('anon','kotsu._daily_stats(uuid,uuid,date,date)','execute') b, has_table_privilege('anon','kotsu.daily_log','select') c, to_regprocedure('kotsu.s_daily_mark(text,date,integer,text)') is null d`);
ok('anon：s_daily_answer は 呼べる・_daily_stats と 表は だめ・s_daily_mark は ない', g[0].a === true && g[0].b === false && g[0].c === false && g[0].d === true, g);
// ---- その3：先生の 一覧（t_daily）----
await db.exec(`
alter table kotsu.users add column nick text default '', add column login_id text, add column name_enc text;
update kotsu.users set login_id = 's' || right(id::text, 1), nick = 'ニック' || right(id::text, 1);
update kotsu.users set name_enc = 'v1.aaaa.bbbb' where id = '00000000-0000-0000-0000-000000000001';
insert into kotsu.users (id, org_id, role, active, login_id) values ('00000000-0000-0000-0000-000000000005','00000000-0000-0000-0000-00000000000a','teacher',true,'t5'),
 ('00000000-0000-0000-0000-000000000006','00000000-0000-0000-0000-00000000000a','admin',true,'ad');
insert into kotsu.sessions values (md5('tokT5'),'00000000-0000-0000-0000-000000000005','user',now()+interval '1 day'), (md5('tokA'),'00000000-0000-0000-0000-000000000006','user',now()+interval '1 day');
create table kotsu.classes (id uuid primary key, org_id uuid, name text, year int, archived boolean default false);
create table kotsu.class_students (class_id uuid, user_id uuid, no int);
create table kotsu.class_teachers (class_id uuid, user_id uuid);
insert into kotsu.classes values ('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-00000000000a','1年1組',2026,false),
 ('00000000-0000-0000-0000-0000000000c2','00000000-0000-0000-0000-00000000000b','よその組',2026,false);
insert into kotsu.class_students values ('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-000000000002',2),
 ('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-000000000001',1),
 ('00000000-0000-0000-0000-0000000000c2','00000000-0000-0000-0000-000000000004',1);
insert into kotsu.class_teachers values ('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-000000000003');
create function kotsu._staff(p_token text) returns kotsu.users language plpgsql as $f$
declare u kotsu.users := kotsu._who(p_token); begin if u.role not in ('admin','teacher') then perform kotsu._err('role'); end if; return u; end $f$;
create function kotsu._can_class(t kotsu.users, p_class uuid) returns boolean language sql stable as $f$
  select exists (select 1 from kotsu.classes c where c.id = p_class and c.org_id = t.org_id
    and (t.role = 'admin' or exists (select 1 from kotsu.class_teachers ct where ct.class_id = c.id and ct.user_id = t.id))) $f$;
`);
const M3 = fs.readFileSync('/home/user/math-dialogue/docs/kotsu-daily/migration_3.sql', 'utf8');
await db.exec(M3); await db.exec(M3);
const C1 = '00000000-0000-0000-0000-0000000000c1', C2 = '00000000-0000-0000-0000-0000000000c2';
const td = async (t, c, a, b) => { try { return (await q('select kotsu.t_daily($1,$2::uuid,$3::date,$4::date) r', [t, c, a, b]))[0].r; } catch (e) { return 'ERR ' + e.message; } };
const from = await dd(10);
r = await td('tokT', C1, from, today);
ok('先生（担当）：クラスの 生徒（番号順・ニックネーム・ID・暗号の 本名）', r.ok && r.class.name === '1年1組' && r.students.length === 2 && r.students[0].no === 1 && r.students[0].login === 's1' && r.students[0].name_enc === 'v1.aaaa.bbbb' && r.students[1].nick === 'ニック2', r);
const mineLog = r.logs.filter((x) => x.u === '00000000-0000-0000-0000-000000000001');
ok('先生：出した 答え・正誤（答え合わせの 前でも）・時刻・回数。ほかの組の 生徒は 入らない', r.logs.length > 0 && mineLog.some((x) => x.answer === '53π' && x.correct === true && x.tries === 2 && x.at) && !r.logs.some((x) => x.u === '00000000-0000-0000-0000-000000000004') && r.today === today, r.logs);
ok('出していない 記録（その1 の まちがいだけ など）は 入らない', r.logs.every((x) => x.answer !== null || x.correct === true), r.logs);
r = await td('tokT5', C1, from, today); ok('担当でない 先生は 見られない', /not_found/.test(r), r);
r = await td('tokA', C1, from, today); ok('管理者は 見られる', r.ok && r.students.length === 2, r);
r = await td('tokA', C2, from, today); ok('ほかの学校の クラスは 管理者でも 見られない', /not_found/.test(r), r);
r = await td('tok1', C1, from, today); ok('生徒は 見られない', /role/.test(r), r);
r = await td('bad', C1, from, today); ok('ログインなし', /auth/.test(r), r);
r = await td('tokT', C1, '2026-01-01', '2026-12-31'); ok('長すぎる 期間は だめ', /bad_daily/.test(r), r);
const g3 = await q(`select has_function_privilege('anon','kotsu.t_daily(text,uuid,date,date)','execute') a`); ok('anon：t_daily は 呼べる（中で 先生の ログインを 確かめる）', g3[0].a === true, g3);
console.log(fail ? `FAIL ${fail}` : 'ALL PASS'); process.exit(fail ? 1 : 0);
