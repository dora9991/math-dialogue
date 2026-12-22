/* バスケ シーン — 声で記録：画面を持たない部分（お試しページ voice/ で使う。うまくいけば、① 記録でも同じものを使う）
   1) parse(文字) … 聞こえた言葉を、記録の形に：「相手11番3点」→ { ok, team: 1, no: '11', type: 'fg3' }
        type は js/lib/core.js の BT.TYPES の id と同じ。番号がなければ no は null（「相手 2点」のように、チームだけの記録）。
        聞き取りの くせ（7番→7版・2点→に点・72点・十一番・全角）は、ここで そろえる
   2) best([文字…]) … 聞き取りの候補の中から、記録として いちばん使えるもの
   3) talk({ Rec, … }) … ボタンを押している間だけ聞き取る。down() で始め、up() で終わり → onDone(結果) が、かならず 1回
   node からも読める（tests/unit-voice.cjs） */
(function (root) {
  'use strict';
  const LABEL = { fg2: '2P成功', fg3: '3P成功', ft: 'フリースロー成功', fg2x: '2P失敗', fg3x: '3P失敗', ftx: 'フリースロー失敗', reb: 'リバウンド', oreb: 'オフェンスリバウンド',
    dreb: 'ディフェンスリバウンド', ast: 'アシスト', stl: 'スティール', blk: 'ブロック', tov: 'ターンオーバー', foul: 'ファウル', mark: '★ あとで見る' };

  /* ---------- 言葉 → 記録 ---------- */
  const KAN = { 〇: 0, 零: 0, 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
  const ONE = { ぜろ: 0, れい: 0, いち: 1, に: 2, さん: 3, よん: 4, し: 4, ご: 5, ろく: 6, なな: 7, しち: 7, はち: 8, きゅう: 9, く: 9 };
  const ONES = 'ぜろ|れい|いち|に|さん|よん|しち|し|ごー|ご|ろく|なな|はち|きゅう|く';
  const POINT = '点|店|天|典|転|てん|ぽいんと|p|ぴー';
  const BAN = '番|ばん|版|晩|盤|板|判|伴';
  const kanNum = (s) => {          // 「十一」→ 11・「二十三」→ 23・「〇〇」→ 00
    const i = s.indexOf('十');
    if (i < 0) return Array.from(s).map((c) => KAN[c]).join('');
    const a = s.slice(0, i), b = s.slice(i + 1);
    return String((a ? KAN[a[a.length - 1]] : 1) * 10 + (b ? KAN[b[0]] : 0));
  };
  const one = (s) => ONE[s.replace(/ー$/, '')];
  function norm(text) {
    return String(text == null ? '' : text).normalize('NFKC').toLowerCase()
      .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
      .replace(/[\s、。,.・!?「」]/g, '')
      .replace(/[〇零一二三四五六七八九十]+/g, kanNum)
      .replace(new RegExp(`(${ONES})?じゅう(${ONES})?(?=${BAN}|${POINT})`, 'g'), (m, a, b) => String((a ? one(a) : 1) * 10 + (b ? one(b) : 0)))
      .replace(new RegExp(`(?:${ONES})+(?=${BAN}|${POINT})`, 'g'), (m) => (m.match(new RegExp(ONES, 'g')) || []).map(one).join(''));
  }
  /* 背番号の形に：107（「じゅう なな」が 10 と 7 に分かれたもの）→ 17 */
  function number(d) {
    if (d.length === 3) return d[1] === '0' && d[2] !== '0' ? d[0] + d[2] : null;
    return d === '00' ? d : String(+d);
  }
  const has = (s, re) => re.test(s);
  function parse(text) {
    const s = norm(text), out = { ok: false, team: 0, no: null, type: null, text: String(text == null ? '' : text).trim() };
    if (!s) return out;
    if (has(s, /相手|あいて|会いて|合いて|愛て|敵/)) out.team = 1;
    // 背番号 と 点
    const ban = s.match(new RegExp(`(\\d{1,3})(?:${BAN})`));
    let rest = ban ? s.replace(ban[0], '|') : s, pts = null;
    if (ban) out.no = number(ban[1]);
    const pt = rest.match(new RegExp(`(\\d{1,3})(?:${POINT})`));
    if (pt) {
      const last = +pt[1].slice(-1), head = pt[1].slice(0, -1);
      if (last >= 1 && last <= 3) { pts = last; if (!ban && head) out.no = number(head); }          // 「72点」＝ 7番 2点（「番」が聞こえなかった）
      rest = rest.replace(pt[0], '|');
    }
    if (out.no == null && !ban) { const n = rest.match(/\d{1,3}/); if (n) out.no = number(n[0]); }          // 「7 リバウンド」
    // プレー
    const miss = has(s, /失敗|しっぱい|外れ|はずれ|外し|はずし|みす|入らな|はいらな|ばつ|×/);
    const shot = (id) => (miss ? id + 'x' : id);
    if (has(s, /たーんおーば|たーのーば|ぱすみす|とらべり/)) out.type = 'tov';
    else if (has(s, /りば|rebound/)) out.type = has(s, /でぃ?ふぇんす|でぃーりば/) ? 'dreb' : has(s, /おふぇんす|おーりば/) ? 'oreb' : 'reb';
    else if (has(s, /ぶろっく|block/)) out.type = 'blk';
    else if (has(s, /すてぃ|すちー|すてぃる|すてーる|steal/)) out.type = 'stl';
    else if (has(s, /あしすと|assist|足すと/)) out.type = 'ast';
    else if (has(s, /ふぁうる|ふぁーる|ふぁる|反則/)) out.type = 'foul';
    else if (has(s, /ふりー?す|free/) || pts === 1) out.type = shot('ft');
    else if (pts === 3 || has(s, /すりー|three/)) out.type = shot('fg3');
    else if (pts === 2 || has(s, /つー(?:ぽ|ぴ|$)|しゅーと|しゅうと|れいあっぷ|ごーる|みどる/)) out.type = shot('fg2');
    else if (has(s, /あとで見|あとでみ|後で見|まーく/)) out.type = 'mark';
    out.ok = !!out.type;
    return out;
  }
  /* 候補の中から：番号もプレーもある → プレーがある → 番号だけある → はじめのもの */
  function best(texts) {
    const list = (texts || []).filter((t) => t && String(t).trim()).map(parse);
    return list.find((p) => p.ok && p.no != null) || list.find((p) => p.ok) || list.find((p) => p.no != null) || list[0] || parse('');
  }
  const label = (p) => [p.team === 1 ? '相手' : '', p.no != null ? '#' + p.no : '', p.type ? LABEL[p.type] : ''].filter(Boolean).join(' ');
  const same = (a, b) => !!a && !!b && a.type === b.type && a.team === b.team && a.no === b.no;

  /* ---------- 押している間だけ聞き取る ----------
     Rec：SpeechRecognition。1回ごとに 新しく作る（iPhone では、使い回すと 返事が来なくなることがあるため）
     押している間に 聞き取りが切れたら、つなぎ直して続ける（retry 回まで。それまでに聞こえた言葉は つなぐ）。
       iPhone の Safari は、音の出る動画を流したあとに 'aborted'（No speech detected）で切れることがある（WebKit の不具合 321436）
     prime()：2回目からの つなぎ直しの前に呼ぶ（マイクを一度開いて閉じる）
     onState('arming' 準備中 | 'again' つなぎ直し中 | 'listening' 話してよい | 'heard' 押している間に聞き終わった | 'working' 文字にしている | 'idle')
     onDone({ texts（候補。よい順）, error, tries（つなぎ直した回数）, ms: { start（押してから 話してよくなるまで）, text（離してから 文字になるまで）, hold }, trace })
       error：null | 'short'（すぐ離した）| 'cancel'（画面を離れた）| 'nostart'（始まらない）| 'silent'（返事がない）| 'aborted'・'no-speech' など（ブラウザのエラーの名前） */
  const FATAL = ['not-allowed', 'service-not-allowed', 'language-not-supported', 'network'];
  function talk(opt) {
    const o = Object.assign({ lang: 'ja-JP', continuous: true, tail: 250, startMax: 5000, replyMax: 4000, closeMax: 900, minHold: 250, retry: 4, gap: 350, prime: null, now: () => Date.now() }, opt);
    let cur = null, wait = false;          // cur：いまの1回 / wait：前の回が終わる前に押された（終わったら始める）
    const state = (s) => { if (o.onState) o.onState(s); };
    function begin() {
      const c = cur = { t0: o.now(), up: null, started: null, acc: [], final: [], interim: [], error: null, trace: [], done: false, closed: false, timers: [], tries: 0, rec: null };
      const mark = (k) => c.trace.push(`${k} ${o.now() - c.t0}`);
      const after = (ms, f) => { const id = setTimeout(f, ms); c.timers.push(id); return id; };
      const clear = () => { c.timers.forEach(clearTimeout); c.timers = []; };
      const close = () => {          // ブラウザの聞き取りが終わりきった
        if (c.closed) return;
        c.closed = true; clear();
        if (cur === c) cur = null;
        if (wait) { wait = false; begin(); }
      };
      c.settle = (err) => {
        if (c.done) return;
        c.done = true; clear();
        const texts = gather(c), t = o.now();
        state('idle');
        if (o.onDone) {
          o.onDone({ texts, error: texts.length ? null : err || c.error || 'silent', tries: c.tries,
            ms: { start: c.started == null ? null : c.started - c.t0, text: c.up == null ? null : Math.max(0, t - c.up), hold: (c.up == null ? t : c.up) - c.t0 }, trace: c.trace });
        }
        if (!c.rec) { close(); return; }
        after(o.closeMax, close);
        try { c.rec.abort(); } catch (e) { /* もう終わっている */ }
      };
      c.stop = () => { if (!c.rec) return; mark('stop'); try { c.rec.stop(); } catch (e) { /* 無視 */ } after(o.replyMax, () => c.settle('silent')); };
      /* 押している間に終わった：記録になる言葉が聞こえていれば そのまま。なければ つなぎ直す */
      const broken = () => {
        c.acc = c.acc.concat(c.final, c.interim).filter((a) => a.length); c.final = []; c.interim = [];
        if (best(gather(c)).ok) { state('heard'); return; }
        if (c.tries >= o.retry) { if (c.acc.length) state('heard'); else c.settle(c.error); return; }
        c.tries++; state('again');
        after(o.gap, () => {
          if (c.done || c.up != null) return;
          if (!o.prime || c.tries < 2) { attempt(); return; }
          mark('prime');
          const go = () => { if (!c.done && c.up == null && !c.rec) attempt(); };
          Promise.race([Promise.resolve().then(o.prime), new Promise((r) => setTimeout(r, 1200))]).then(go, go);
        });
      };
      function attempt() {
        let live = false, rec;
        const mine = () => c.rec === rec;
        const listening = () => { if (live || c.done || !mine()) return; live = true; if (c.started == null) c.started = o.now(); if (c.up == null) state('listening'); };
        try {
          rec = c.rec = new o.Rec();
          rec.lang = o.lang; rec.continuous = o.continuous; rec.interimResults = true; rec.maxAlternatives = 5;
          rec.onstart = () => { if (!mine()) return; mark('start'); after(300, listening); };          // audiostart が来ないブラウザのため
          rec.onaudiostart = () => { if (!mine()) return; mark('audio'); listening(); };
          rec.onspeechstart = () => { if (mine()) mark('speech'); };
          rec.onresult = (e) => {
            if (!mine() || c.done) return;
            mark('result');
            c.final = []; c.interim = [];
            for (let i = 0; i < e.results.length; i++) {
              const r = e.results[i], alts = [];
              for (let j = 0; j < r.length; j++) if (r[j] && r[j].transcript) alts.push(r[j].transcript);
              (r.isFinal ? c.final : c.interim).push(alts);
            }
            if (c.up != null && c.final.length && !c.interim.length && best(gather(c)).ok) c.settle(null);          // 離したあとに決まったら、終わりの知らせを待たない
          };
          rec.onerror = (e) => {
            if (!mine() || c.done) return;
            c.error = (e && e.error) || 'error';
            mark(`error:${c.error}${e && e.message ? `(${e.message})` : ''}`);
            if (FATAL.indexOf(c.error) >= 0) c.settle(c.error);
          };
          rec.onend = () => {
            if (!mine()) return;
            c.rec = null;
            if (c.done) { close(); return; }
            mark('end');
            if (c.up == null) broken(); else c.settle(c.error);
          };
          after(o.startMax, () => { if (!live && mine()) c.settle('nostart'); });
          rec.start();
        } catch (e) { mark('throw:' + ((e && e.name) || '')); c.rec = null; c.settle((e && e.name) || 'error'); }
      }
      state('arming');
      attempt();
    }
    return {
      busy: () => !!cur && !cur.done,
      down() {
        if (!cur) { begin(); return; }
        if (cur.done || cur.up != null) wait = true;          // 前の回の 文字を待っている・終わりきる前：終わったら すぐ始める
        if (!cur.done && cur.up != null && best(gather(cur)).ok) cur.settle(null);          // もう記録になる言葉が聞こえているなら、待たずに決める
      },
      up(note) {
        if (wait) { wait = false; return; }
        const c = cur;
        if (!c || c.done || c.up != null) return;
        c.up = o.now(); c.trace.push(`${note || 'up'} ${c.up - c.t0}`);
        if (c.up - c.t0 < o.minHold) { c.settle('short'); return; }
        if (!c.rec) { c.settle(c.error || 'aborted'); return; }          // もう聞き終わっている・つなぎ直しの途中
        state('working');
        c.timers.push(setTimeout(c.stop, o.tail));          // 言い終わりが切れないように、少しだけ長く聞く
      },
      cancel() { wait = false; if (cur && !cur.done) { cur.acc = []; cur.final = []; cur.interim = []; cur.settle('cancel'); } }
    };
  }
  /* 聞き取った文字の候補：決まったもの → 途中のもの。いくつかに分かれていたら、つないだものを先に */
  function gather(c) {
    const parts = c.acc.concat(c.final, c.interim).filter((a) => a.length), out = [];
    if (!parts.length) return out;
    if (parts.length > 1) out.push(parts.map((a) => a[0]).join(' '));
    parts[parts.length - 1].forEach((t) => out.push(t));
    parts.slice(0, -1).reverse().forEach((a) => a.forEach((t) => out.push(t)));
    return out.filter((t, i) => out.indexOf(t) === i);
  }

  root.SCVoice = { LABEL, norm, parse, best, label, same, talk };
})(typeof window !== 'undefined' ? window : globalThis);
