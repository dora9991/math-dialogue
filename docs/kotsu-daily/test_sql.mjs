// 毎日の1問の サーバー（migration.sql）の 確かめ。PGlite（npm i @electric-sql/pglite@0.2）の 入った フォルダで: node test_sql.mjs
// kotsu の 必要な 部分（orgs・users・sessions・rate・_who・_err・_h・_rate_hit・_rate_locked）だけ 小さく 再現して、migration.sql を 2回 流してから 試す。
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
await db.exec(fs.readFileSync('/home/user/math-dialogue/docs/kotsu-daily/migration.sql', 'utf8'));   // 2回 流しても よいか
const today = (await q(`select ((now() at time zone 'Asia/Tokyo')::date)::text d`))[0].d;
const mark = async (t, d, lv, ev) => { try { return (await q('select kotsu.s_daily_mark($1,$2::date,$3,$4) r', [t, d, lv, ev]))[0].r; } catch (e) { return 'ERR ' + e.message; } };
const stats = async (t, a, b) => { try { return (await q('select kotsu.s_daily_stats($1,$2::date,$3::date) r', [t, a, b]))[0].r; } catch (e) { return 'ERR ' + e.message; } };
let fail = 0; const ok = (n, c, i) => { console.log((c ? 'PASS' : 'FAIL') + '  ' + n + (c ? '' : '  ' + JSON.stringify(i))); if (!c) fail++; };
let r = await mark('tok1', today, 1, 'try'); ok('まちがい1回', r.tries === 1 && !r.solved && r.rank == null, r);
r = await mark('tok1', today, 1, 'ok'); ok('正解 → 1人目', r.solved && r.tries === 2 && r.rank === 1 && r.stats[0].solved === 1 && r.stats[0].tried === 1, r);
r = await mark('tok1', today, 1, 'ok'); ok('もう一度 正解しても 人数は ふえない・順位も同じ', r.rank === 1 && r.stats[0].solved === 1, r);
r = await mark('tok2', today, 1, 'give'); ok('2人目は 解説を見た（解けたに 数えない）', r.gaveup && !r.solved && r.stats[0].solved === 1 && r.stats[0].tried === 2, r);
r = await mark('tok2', today, 1, 'ok'); ok('解説を見たあと 正解 → 解けたに 数えない', !r.solved && r.stats[0].solved === 1, r);
r = await mark('tok2', today, 2, 'ok'); ok('中級 1回で正解 → 1人目', r.solved && r.rank === 1 && r.tries === 1, r);
r = await mark('tok4', today, 1, 'ok'); ok('ほかの学校の 生徒は 別に 数える', r.rank === 1 && r.stats[0].solved === 1, r);
r = await mark('tokT', today, 1, 'ok'); ok('先生は 記録できない', /role/.test(r), r);
r = await mark('tok1', '2099-01-01', 1, 'ok'); ok('未来の日は だめ', /bad_daily/.test(r), r);
r = await mark('tok1', today, 4, 'ok'); ok('レベル 4 は だめ', /bad_daily/.test(r), r);
r = await mark('tok1', today, 1, 'xx'); ok('ev が へん', /bad_daily/.test(r), r);
r = await mark('bad', today, 1, 'ok'); ok('ログインなし', /auth/.test(r), r);
const d2 = (await q(`select ((now() at time zone 'Asia/Tokyo')::date - 2)::text d`))[0].d, d3 = (await q(`select ((now() at time zone 'Asia/Tokyo')::date - 3)::text d`))[0].d;
r = await mark('tok2', d2, 3, 'ok'); ok('2日前の問題（答えの公開前）の 正解は 数える', r.solved && !r.late && r.rank === 1, r);
r = await mark('tok2', d3, 3, 'ok'); ok('3日前の問題（答えの公開日）の 正解は 数えない（late）', !r.solved && r.late && r.tries === 1 && r.stats[0].solved === 0 && r.stats[0].tried === 1, r);
let s = await stats('tok1', today, today); ok('stats：自分の記録と人数・生徒数', s.students === 2 && s.stats.length === 2 && s.stats[0].mine.solved && s.stats[1].mine === null && s.stats[1].solved === 1, s);
s = await stats('tok2', today, today); ok('stats：2人目の自分', s.stats[0].mine.gaveup && !s.stats[0].mine.solved && s.stats[1].mine.solved, s);
s = await stats('tok1', '2026-01-01', '2026-12-31'); ok('stats：長すぎる期間は だめ', /bad_daily/.test(s), s);
for (let i = 0; i < 300; i++) await mark('tok1', today, 3, 'try');
r = await mark('tok1', today, 3, 'try'); ok('1時間に 300回より 多いと 止まる', /rate/.test(r), r);
const pr = await q(`select relrowsecurity rls from pg_class where relname='daily_log'`); ok('RLS が 有効', pr[0].rls === true, pr);
const g = await q(`select has_function_privilege('anon','kotsu.s_daily_mark(text,date,integer,text)','execute') a, has_function_privilege('anon','kotsu._daily_stats(uuid,uuid,date,date)','execute') b, has_table_privilege('anon','kotsu.daily_log','select') c`);
ok('anon：s_daily_mark は 呼べる・_daily_stats と 表は だめ', g[0].a === true && g[0].b === false && g[0].c === false, g);
console.log(fail ? `FAIL ${fail}` : 'ALL PASS'); process.exit(fail ? 1 : 0);
