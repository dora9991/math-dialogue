#!/usr/bin/env node
/* クラブ v3 の通しの検査（club/schema.sql の v3：活動日誌・コーチの返事・おうちの人のページ）。
   手元の Postgres に schema.sql を流し、検査用サーバー（tools/club-dev-server.cjs）ごしに bg_* の関数を呼ぶ。本番の Supabase には向けない。
   使い方：NODE_PATH=$(npm root -g) node tools/club-api-test3.cjs [--db=postgres://postgres@127.0.0.1:54434/bgtest] */
const { start } = require('./club-dev-server.cjs');

const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const DB = arg('db', process.env.BG_DB || 'postgres://postgres@127.0.0.1:54434/bgtest');
if (/supabase\.co/.test(DB)) { console.error('本番には実行できません'); process.exit(2); }

let pass = 0, fail = 0;
const ok = (cond, msg, extra) => { if (cond) pass++; else { fail++; console.log('✗ ' + msg + (extra !== undefined ? '  ' + JSON.stringify(extra).slice(0, 400) : '')); } };
const rnd = () => Math.random().toString(36).slice(2, 7);
const SOGO = [{ name: '10級', color: '#e9e5dc', tasks: [{ title: 'ボディサークル', drill_id: '', target: 10, unit: '周', cond: '', how: '', photo: 'opt' }] }];

(async () => {
  const srv = await start({ port: 54439, db: DB, schema: true });
  const rpc = async (fn, args, ip) => {
    const r = await fetch(`${srv.url}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-test-ip': ip || '10.3.0.1' }, body: JSON.stringify(args || {}) });
    const j = await r.json().catch(() => null);
    return r.status === 200 ? j : { http: r.status, ...(j || {}) };
  };
  const q1 = async (sql, params) => (await srv.pool.query(sql, params)).rows[0];
  const save = (tok, o) => rpc('bg_journal_save', Object.assign({ p_token: tok, p_day: null, p_kind: 'practice', p_feel: 4, p_good: '', p_hard: '', p_next: '', p_ask: false, p_family: false }, o));
  const list = (tok, member, before) => rpc('bg_journal_list', { p_token: tok, p_member_id: member || null, p_before: before || null });
  const react = (tok, id, stamp, comment) => rpc('bg_journal_react', { p_token: tok, p_id: id, p_stamp: stamp, p_comment: comment || '' });
  const view = (code, ip) => rpc('bg_family_view', { p_code: code }, ip);
  try {
    await srv.pool.query(`delete from bg_rate where key like 'family:%' or key like 'create:%'`);
    const TODAY = (await q1(`select (now() at time zone 'Asia/Tokyo')::date::text as d`)).d;
    const day = (n) => { const d = new Date(TODAY + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

    let r = await rpc('bg_club_create', { p_name: 'v3クラブ' + rnd(), p_pass: 'coach-pass-123', p_coach: 'たなか', p_levels: SOGO });
    const C = r.token, CODE = r.club.code, CLUB = r.club.id;
    const C2 = (await rpc('bg_coach_login', { p_code: CODE, p_pass: 'coach-pass-123', p_name: 'さとう' })).token;
    const kids = [];
    for (const n of ['けんた', 'ゆい']) {
      const a = await rpc('bg_member_add', { p_token: C, p_nickname: n, p_grade: 'e56' });
      kids.push({ id: a.member.id, tok: (await rpc('bg_kid_login', { p_code: CODE, p_no: a.member.no, p_pin: a.pin })).token });
    }
    const [K1, K2] = kids;
    r = await rpc('bg_club_create', { p_name: 'べつのクラブ' + rnd(), p_pass: 'other-pass-123', p_coach: 'やまだ', p_levels: SOGO }, '10.3.0.9');
    const OC = r.token;
    ok(C && C2 && K1.tok && K2.tok && OC, 'じゅんび：クラブ2つ・コーチ3人・子ども2人');

    // ---------- 書く ----------
    r = await rpc('bg_home', { p_token: K1.tok });
    ok(r.journal && r.journal.today === false && r.journal.family === false && r.notices.journal === 0, 'ホーム：きょうは まだ書いていない', r.journal);
    r = await save(K1.tok, { p_good: 'ドリブルで ぬけた！\n2回', p_hard: '「死ね」と言われて いやだった', p_next: '声を出す', p_ask: true });
    ok(r.ok && r.journal.day === TODAY && r.journal.good === 'ドリブルで ぬけた！\n2回' && r.journal.ask === true && r.journal.read === false, '書ける（改行も。相談の文が、悪口の点検で 止まらない）', r);
    const J1 = r.journal.id;
    ok((await rpc('bg_home', { p_token: K1.tok })).journal.today === true, 'ホーム：きょうは 書いた');
    r = await save(K1.tok, { p_good: 'ドリブルで ぬけた！', p_hard: 'つかれた', p_ask: true });
    ok(r.ok && r.journal.id === J1 && r.journal.hard === 'つかれた', '同じ日は 直しになる（1日に1つ）', r);
    ok((await save(K1.tok, { p_feel: null })).error === 'empty', 'なにも書かないと 送れない');
    ok((await save(K1.tok, { p_feel: 5, p_day: day(-1), p_kind: 'rest' })).ok, '気分だけでも書ける・きのうの分');
    ok((await save(K1.tok, { p_day: day(1), p_good: 'x' })).error === 'bad_day' && (await save(K1.tok, { p_day: day(-8), p_good: 'x' })).error === 'bad_day', '先の日・8日より前は 書けない');
    ok((await save(K1.tok, { p_good: 'x', p_kind: 'zzz' })).error === 'bad_jkind' && (await save(K1.tok, { p_good: 'x', p_feel: 9 })).error === 'bad_count', '種類と気分の点検');
    ok((await save(C, { p_good: 'x' })).error === 'not_kid' && (await save('zzz', { p_good: 'x' })).error === 'auth', 'コーチ・ログインなしは 書けない');
    r = await save(K2.tok, { p_good: 'あ'.repeat(500), p_day: day(-2) });
    ok(r.ok && r.journal.good.length === 300, '300字まで');

    // 自主練の記録が、その日の日誌にならぶ
    const q = await rpc('bg_quest_save', { p_token: C, p_id: null, p_title: 'ハンドリング', p_drill_id: '', p_target: 100, p_unit: '回', p_times: 5, p_start: TODAY, p_end: day(6), p_photo: 'none', p_how: '', p_members: null });
    await rpc('bg_quest_log', { p_token: K1.tok, p_quest_id: q.quest.id, p_count: 120, p_note: '', p_photo: '', p_mime: '' });

    // ---------- 読む：本人とコーチだけ ----------
    r = await list(K1.tok);
    ok(r.ok && r.journals.length === 2 && r.journals[0].day === TODAY && r.journals.every((j) => !j.member) && r.journals[0].logs[0].title === 'ハンドリング' && r.journals[0].logs[0].count === 120, '子ども：自分の分（新しい日から・その日の自主練つき）', r);
    ok((await list(K2.tok, K1.id)).journals.every((j) => j.good !== 'ドリブルで ぬけた！'), 'ほかの子の id を入れても、自分の分だけ');
    r = await rpc('bg_home', { p_token: C });
    ok(r.counts.journals === 3 && r.counts.asks === 1, 'コーチのホーム：まだ読んでいない 3・話したい 1', r.counts);
    r = await list(C, K1.id);
    ok(r.ok && r.journals.length === 2 && r.journals.every((j) => j.fresh && j.member.nickname === 'けんた') && r.family === null, 'コーチ：えらんだ子の分', r);
    r = await list(C);
    ok(r.journals.length === 3 && r.journals.filter((j) => j.fresh).length === 1, 'コーチ：クラブぜんぶ。もう読んだものは fresh が つかない');
    ok((await rpc('bg_home', { p_token: C2 })).counts.journals === 0, '読んだら 数が へる');
    ok((await list(K1.tok)).journals[0].read === true, '子どもの画面に「読んだ」');
    await save(K1.tok, { p_good: 'ドリブルで ぬけた！（直した）', p_ask: true });
    ok((await rpc('bg_home', { p_token: C })).counts.journals === 1, '直したら、また「まだ読んでいない」');
    ok((await list(OC)).journals.length === 0 && (await list(OC, K1.id)).journals.length === 0, 'べつのクラブのコーチには 見えない');

    // ---------- 返事 ----------
    ok((await react(K2.tok, J1, 'clap')).error === 'not_coach' && (await react(OC, J1, 'clap')).error === 'bad_journal' && (await react(C, J1, 'angry')).error === 'bad_stamp', '子ども・べつのクラブは 返事できない。怒りの スタンプは ない');
    r = await react(C, J1, 'cheer', 'あした 話そう');
    ok(r.ok && r.journal.coach.length === 1 && r.journal.coach[0].by === 'たなか' && r.journal.member.nickname === 'けんた', '返事（スタンプと ひとこと）', r);
    await react(C2, J1, '', 'ナイス！');
    r = await rpc('bg_home', { p_token: K1.tok });
    ok(r.notices.journal === 2, '子どものお知らせに 2つ', r.notices);
    ok((await rpc('bg_home', { p_token: C })).counts.asks === 0, '返事をすると「話したい」が へる');
    await rpc('bg_seen', { p_token: K1.tok });
    ok((await rpc('bg_home', { p_token: K1.tok })).notices.journal === 0, '見たら 0');
    r = await react(C2, J1, '', '');
    ok(r.ok && r.journal.coach.length === 1, '空にすると、自分の返事だけ 消える');

    // ---------- おうちの人のページ ----------
    ok((await rpc('bg_family_issue', { p_token: K1.tok, p_member_id: K1.id })).error === 'not_coach' && (await rpc('bg_family_issue', { p_token: OC, p_member_id: K1.id })).error === 'bad_member', 'リンクを出せるのは、そのクラブのコーチだけ');
    r = await rpc('bg_family_issue', { p_token: C, p_member_id: K1.id });
    ok(r.ok && /^[A-Za-z0-9_-]{24}$/.test(r.code), 'リンクのコード（24文字）', r);
    const F1 = r.code;
    const raw = await q1('select code_hash from bg_families where member_id = $1', [K1.id]);
    ok(raw.code_hash !== F1 && raw.code_hash.length === 64, 'コードは そのままでは 残さない');
    ok((await rpc('bg_home', { p_token: K1.tok })).journal.family === true && (await rpc('bg_home', { p_token: K2.tok })).journal.family === false, '子どもの画面でも、ページがあることが 分かる');
    r = await view(F1);
    ok(r.ok && r.nickname === 'けんた' && r.journals.length === 0 && r.quests.length === 1 && r.quests[0].n === 1, 'おうちの人：自主練が見える。日誌は、見せるとえらぶまで 出ない', r);
    await save(K1.tok, { p_good: '見せる日', p_family: true, p_ask: true, p_day: day(-3) });
    r = await view(F1);
    ok(r.journals.length === 1 && r.journals[0].good === '見せる日' && !('ask' in r.journals[0]) && !('member' in r.journals[0]), '見せるとえらんだ日だけ。「話したい」の印は 出さない', r.journals);
    const all = JSON.stringify(r);
    ok(!/ゆい|photo|"id": ?"[^"]*", ?"no"/.test(all) && !all.includes(CODE) && !all.includes(K2.id), 'ほかの子の名前・写真・クラブコードは 入らない');
    await rpc('bg_event_save', { p_token: C, p_id: null, p_title: '練習試合', p_kind: 'game', p_day: day(5), p_time: '9:00', p_place: '体育館', p_note: '', p_deadline: null, p_capacity: 0, p_members: [K1.id] });
    r = await view(F1);
    ok(r.events.length === 1 && r.events[0].title === '練習試合' && r.events[0].answer === null && !('members' in r.events[0]) && !('yes' in r.events[0]), '予定と、その子の答え', r.events);
    r = await rpc('bg_family_list', { p_token: C });
    ok(r.families.length === 1 && r.families[0].member_id === K1.id && r.families[0].opened_at, 'コーチ：だれに出したか・ひらいたか', r);
    const F2 = (await rpc('bg_family_issue', { p_token: C, p_member_id: K1.id })).code;
    ok(F2 !== F1 && (await view(F1)).error === 'bad_family' && (await view(F2)).ok, '作りなおすと、前のリンクは 使えない');
    await srv.pool.query(`update bg_families set expires_at = now() - interval '1 day' where member_id = $1`, [K1.id]);
    ok((await view(F2)).error === 'bad_family' && (await rpc('bg_home', { p_token: K1.tok })).journal.family === false, '期限が切れたら 見られない');
    const F3 = (await rpc('bg_family_issue', { p_token: C, p_member_id: K1.id })).code;
    ok((await view(F3)).ok, '出しなおすと、期限も もどる');
    ok((await rpc('bg_family_stop', { p_token: OC, p_member_id: K1.id })).ok && (await view(F3)).ok, 'べつのクラブのコーチには 止められない');
    ok((await rpc('bg_family_stop', { p_token: C, p_member_id: K1.id })).ok && (await view(F3)).error === 'bad_family', '止めると すぐ 見られない');
    for (let i = 0; i < 31; i++) await view('zzzz' + i, '10.3.9.9');
    ok((await view('zzzz', '10.3.9.9')).error === 'locked' && (await view('zzzz', '10.3.9.8')).error === 'bad_family', 'まちがいが続いた所からは、しばらく ひらけない（ほかの所には ひびかない）');

    // ---------- 消す ----------
    ok((await rpc('bg_journal_delete', { p_token: K2.tok, p_id: J1 })).error === 'bad_journal' && (await rpc('bg_journal_delete', { p_token: C, p_id: J1 })).error === 'bad_journal', '消せるのは 本人だけ（コーチも 消せない）');
    ok((await rpc('bg_journal_delete', { p_token: K1.tok, p_id: J1 })).ok && (await q1('select count(*)::int as n from bg_journal_reacts where journal_id = $1', [J1])).n === 0, '消すと、返事も 消える');
    await rpc('bg_family_issue', { p_token: C, p_member_id: K1.id });
    await rpc('bg_member_remove', { p_token: C, p_member_id: K1.id });
    ok((await q1('select (select count(*) from bg_journals where member_id = $1)::int + (select count(*) from bg_families where member_id = $1)::int as n', [K1.id])).n === 0, 'メンバーを消すと、日誌とリンクも のこらない');
    // 長い一覧：30件ずつ（同じ日の途中で 切れない）
    await srv.pool.query(`insert into bg_journals (club_id, member_id, day, good) select $1, $2, $3::date - 10 - g, 'n' || g from generate_series(1, 45) g`, [CLUB, K2.id, TODAY]);
    r = await list(K2.tok);
    const r2 = await list(K2.tok, null, r.journals[r.journals.length - 1].day);
    ok(r.journals.length === 30 && r.more === true && r2.journals.length === 16 && r2.more === false, '30件ずつ・つづき', [r.journals.length, r.more, r2.journals.length, r2.more]);

    for (const s of ['select * from bg_journals', 'select * from bg_journal_reacts', 'select * from bg_families', 'select _bg_family_on(gen_random_uuid())']) {
      const cli = await srv.pool.connect();
      let denied = false;
      try { await cli.query('begin'); await cli.query('set local role anon'); await cli.query(s); } catch (e) { denied = /permission denied/.test(e.message); }
      await cli.query('rollback').catch(() => {});
      cli.release();
      ok(denied, `anon は「${s}」ができない`);
    }
    ok((await rpc('bg_club_delete', { p_token: C, p_pass: 'coach-pass-123' })).ok && (await q1('select count(*)::int as n from bg_journals where club_id = $1', [CLUB])).n === 0, 'クラブを消すと、日誌も のこらない');
    await rpc('bg_club_delete', { p_token: OC, p_pass: 'other-pass-123' });
  } catch (e) {
    fail++;
    console.log('✗ とちゅうで止まった：' + e.stack);
  } finally {
    await srv.close();
  }
  console.log(`\n${fail ? '✗' : '✓'} ${pass} 合格・${fail} 不合格`);
  process.exit(fail ? 1 : 0);
})();
