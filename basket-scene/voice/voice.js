/* バスケ シーン — 声で記録（お試し・2版目）の画面。この端末で どの形なら声を使えるかを、順に確かめる：
     ① 動画を（はじめから音なしで）流しながら 4回 → 3回以上 聞き取れたら、そこで終わり
     ② だめなら、押している間だけ動画を止めて 4回
     ③ それもだめなら、動画を流しながら声を録れるか（文字にする所だけ 別の方法に替えられるか）
   2回つづけて何も聞こえなければ、4回を待たずに次の形へ。
   動画の音を ずっと消しておくのは、iPhone で「音を出す → 録音する」の切りかえと 聞き取りの始まりが ぶつからないようにするため（1版目は、押した瞬間に消していて、途中で切れた）
   何も保存しない・どこにも送らない（声を文字にするのは ブラウザの機能） */
(function () {
  'use strict';
  const V = window.SCVoice, $ = (id) => document.getElementById(id);
  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  const ua = navigator.userAgent;
  const IPAD = /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), IOS = IPAD || /iPhone|iPod/.test(ua), ANDROID = /Android/.test(ua);
  const PROMPTS = ['7番 2点', '相手 11番 3点', '4番 リバウンド', '5番 シュート失敗'], NEED = 3;
  const PART = { play: { mark: '①', name: '動画を流しながら' }, stop: { mark: '②', name: '押している間、動画を止めて' }, rec: { mark: '③', name: '声を録れるか' } };
  const ERR = {
    short: 'はやすぎました。押したまま話して、言い終わったら はなしてください。',
    silent: '返事がありませんでした。', nostart: '聞き取りが始まりませんでした。', 'no-speech': '声が入りませんでした。', aborted: '途中で切れました（つなぎ直してもだめでした）。',
    network: '通信できず、文字にできませんでした。', 'audio-capture': 'マイクが使えませんでした。', 'language-not-supported': '日本語の聞き取りに対応していません。',
    'not-allowed': 'マイクが許可されていません。', 'service-not-allowed': '声を文字にする機能が使えません。'
  };
  const v = $('v');
  const S = { part: 'play', free: false, i: 0, list: [], src: '見本の動画', press: null, rec: null };
  const el = (tag, props, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter((k) => k != null)); return e; };
  const show = (id) => ['start', 'trial', 'end'].forEach((k) => { $(k).hidden = k !== id; });
  const mid = (a) => { const b = a.filter((x) => x != null).sort((x, y) => x - y); return b.length ? b[Math.floor((b.length - 1) / 2)] : null; };
  const secs = (ms) => (ms == null ? '—' : (ms / 1000).toFixed(1) + '秒');
  const clock = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  const of = (part) => S.list.filter((x) => x.part === part), hits = (L) => L.filter((x) => x.hit).length, good = (part) => hits(of(part)) >= NEED;
  const play = () => { v.muted = true; return v.play().catch(() => {}); };

  /* ---------- はじめ：動画の用意 → マイクの許可 ---------- */
  v.muted = true; v.src = 'sample.mp4';
  const say = (t) => { $('startMsg').textContent = t || ''; $('startMsg').hidden = !t; };
  if (!Rec) {
    say(IOS ? 'このアプリの中では使えません。Safari で開いてください。' : 'このブラウザは、声を文字にする機能に対応していません。Chrome・Edge・Safari で開いてください。');
    $('go').disabled = $('own').disabled = true;
  }
  $('own').onclick = () => $('file').click();
  $('file').onchange = () => { const f = $('file').files[0]; if (!f) return; v.src = URL.createObjectURL(f); S.src = '自分の動画'; $('own').textContent = '✓ 動画を選びました（変える）'; };
  /* 一度だけ聞き取りを始めて、すぐ終える（許可の小窓を、ここで出しておく） */
  function permit() {
    return new Promise((resolve) => {
      let end = false, started = false, tm = null;
      const fin = (r) => { if (end) return; end = true; clearTimeout(tm); resolve(r); };
      try {
        const r = new Rec();
        r.lang = 'ja-JP';
        const on = () => { if (started) return; started = true; setTimeout(() => { try { r.abort(); } catch (e) { /* 無視 */ } }, 150); setTimeout(() => fin(null), 1200); };
        r.onstart = on; r.onaudiostart = on;
        r.onerror = (e) => { if (!started || /not-allowed/.test(e.error)) fin(e.error); };
        r.onend = () => setTimeout(() => fin(null), 150);
        tm = setTimeout(() => { try { r.abort(); } catch (e) { /* 無視 */ } fin('nostart'); }, 30000);
        r.start();
      } catch (e) { fin(e.name || 'error'); }
    });
  }
  const DENIED = IOS ? 'マイクが使えません。Safari のアドレス欄の「ぁあ」やページのメニューから「Webサイトの設定」→ マイクを「許可」に。それでもだめなら、設定アプリの「一般 → キーボード → 音声入力」がオンか見てください。'
    : 'マイクが使えません。アドレス欄の左のマークから、マイクを「許可」にしてください。';
  $('go').onclick = async () => {
    say(''); $('go').disabled = true; $('go').textContent = 'マイクの許可を待っています…';
    play();
    const err = await permit();
    $('go').disabled = false; $('go').textContent = 'はじめる（マイクを許可）';
    if (err && /not-allowed/.test(err)) { say(DENIED); return; }
    if (err === 'language-not-supported') { say(ERR[err]); return; }
    begin();
  };

  /* ---------- 試す ---------- */
  function begin() { S.free = false; S.list = []; S.rec = null; $('log').hidden = true; $('res').hidden = true; show('trial'); part('play'); }
  function part(p, why) {
    talk.cancel(); S.part = p; S.i = 0;
    $('hint').hidden = !why; $('hint').textContent = why || ''; $('heard').hidden = true;
    onState('idle'); prompt(); play();
  }
  function prompt() {
    const p = PART[S.part];
    $('say').className = 'say' + (S.free ? ' free' : '');
    $('step').textContent = S.free ? '自由に試す' : S.part === 'rec' ? `${p.mark} ${p.name}` : `${p.mark} ${p.name}　${S.i + 1} / ${PROMPTS.length}`;
    $('say').textContent = S.free ? '「（相手）背番号 ＋ プレー」で話してください。プレーは、2点・3点・フリースロー・リバウンド・アシスト・スティール・ブロック・ターンオーバー・ファウル。「失敗」を付けると、外したシュートになります。' : S.part === 'rec' ? '7番 2点' : PROMPTS[S.i];
    $('skip').textContent = S.free ? 'おわる' : 'とばす';
  }
  const TXT = { idle: '押している間、話す', arming: 'まって…', again: 'つなぎ直し中…', listening: '話して！', heard: 'はなしてください', working: '文字にしています…' };
  function onState(s) {
    if (s === 'arming' && S.part !== 'rec' && !S.press) grab();          // 前の回を待っている間に押された分
    const t = S.part === 'rec' && s === 'working' ? '録っています…' : TXT[s];
    $('hold').className = 'hold ' + s; $('holdT').textContent = t; $('ask').className = 'ask ' + s;
    $('badge').hidden = s === 'idle'; $('badge').className = 'badge ' + s; $('badge').textContent = s === 'idle' ? '' : t;
    if (s === 'idle' && S.press) {          // 終わったら、止めた（止められた）動画を また流す
      S.press.cut = S.press.playing && S.part !== 'stop' && v.paused;
      if (S.press.playing && v.paused) play();
      S.last = S.press; S.press = null;
    }
  }
  /* 押したときの 動画の時刻と、流れていたか。② は 動画を止める */
  function grab() { S.press = { t: S.at, playing: !v.paused }; if (S.part === 'stop') v.pause(); }
  /* つなぎ直しの前に、マイクを一度開いて閉じる（iPhone で、録音の状態に そろえるため） */
  const prime = async () => { if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return; const m = await navigator.mediaDevices.getUserMedia({ audio: true }); m.getTracks().forEach((t) => t.stop()); };
  const talk = Rec && V.talk({ Rec, continuous: !ANDROID, prime: IOS ? prime : null, onState, onDone });
  function onDone(r) {
    const press = S.last || { t: v.currentTime };
    if (r.error === 'short') { result(false, ERR.short); return; }
    if (r.error === 'cancel' || (!S.free && S.i >= PROMPTS.length)) return;
    if (/not-allowed/.test(r.error || '')) { result(false, ERR[r.error], DENIED); return; }
    const got = V.best(r.texts), heard = got.text, re = r.tries ? `・つなぎ直し ${r.tries}回` : '';
    if (S.free) {
      result(got.ok, got.ok ? V.label(got) : heard ? '記録の形になりませんでした' : ERR[r.error] || ERR.silent, heard ? `聞こえた言葉：「${heard}」・${secs(r.ms.text)}${re}` : '');
      if (got.ok) $('log').prepend(el('li', null, el('time', null, clock(press.t)), el('span', null, V.label(got))));
      return;
    }
    const hit = V.same(V.parse(PROMPTS[S.i]), got);
    S.list.push({ part: S.part, say: PROMPTS[S.i], heard, hit, error: r.error, ms: r.ms, tries: r.tries, cut: !!press.cut, trace: r.trace });
    result(hit, hit ? V.label(got) : heard ? 'ちがう言葉に聞こえました' : ERR[r.error] || ERR.silent, heard ? `「${PROMPTS[S.i]}」→ 聞こえた言葉「${heard}」・${secs(r.ms.text)}${re}` : `「${PROMPTS[S.i]}」${re}`);
    next();
  }
  function result(ok, head, sub) { const b = $('res'); b.hidden = false; b.className = 'res ' + (ok ? 'ok' : 'ng'); b.replaceChildren(el('b', null, (ok ? '✓ ' : '') + head), el('span', null, sub || '')); }
  /* 次の言葉・次の形・結果へ */
  function next() {
    S.i++;
    const L = of(S.part), quiet = L.length >= 2 && L.slice(-2).every((x) => !x.heard) && !hits(L);
    if (S.i < PROMPTS.length && !quiet) { prompt(); return; }
    if (S.part === 'play' && !good('play')) part('stop', 'つぎは、押している間だけ動画を止めて試します。');
    else if (S.part === 'stop' && !good('stop')) part('rec', 'さいごに、声をきれいに録れるかを試します。録った声は この画面で聞くだけで、どこにも送りません。');
    else { S.i = PROMPTS.length; talk.cancel(); setTimeout(finish, 900); }
  }
  $('skip').onclick = () => {
    if (talk.busy() || mic.on) return;
    if (S.free) { v.pause(); show(S.list.length ? 'end' : 'start'); return; }
    if (S.part === 'rec') { finish(); return; }
    if (S.i < PROMPTS.length) next();
  };
  $('pp').onclick = () => { if (v.paused) play(); else v.pause(); };
  v.onplay = v.onpause = () => { $('pp').textContent = v.paused ? '▶' : '⏸'; };

  /* ---------- ③ 声を録る（文字にはしない。録ったものは この場で聞くだけ） ---------- */
  const mic = { on: false, stream: null, mr: null, url: null, audio: null };
  async function micDown() {
    mic.on = true; mic.t0 = Date.now(); mic.want = true; $('heard').hidden = true;
    onState('arming');
    try {
      if (!mic.stream || !mic.stream.getAudioTracks().some((t) => t.readyState === 'live')) mic.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mic.want) { mic.on = false; onState('idle'); result(false, 'マイクの用意ができました。もう一度 押して話してください。'); return; }
      const mr = mic.mr = new MediaRecorder(mic.stream), parts = [];
      mr.ondataavailable = (e) => { if (e.data && e.data.size) parts.push(e.data); };
      mr.onstop = () => recorded(new Blob(parts, { type: mr.mimeType || 'audio/mp4' }));
      mr.start(); mic.ready = Date.now() - mic.t0;
      onState('listening');
    } catch (e) { mic.on = false; onState('idle'); S.rec = { ok: false, error: e.name || 'error' }; result(false, '声を録れませんでした。', e.name || ''); }
  }
  function micUp() {
    mic.want = false;
    const mr = mic.mr;
    if (!mr || mr.state !== 'recording') return;
    if (S.press) S.press.stopped = v.paused;
    onState('working');
    setTimeout(() => { try { mr.stop(); } catch (e) { /* 無視 */ } }, 200);
  }
  async function recorded(blob) {
    const cut = !!(S.press && S.press.stopped);
    mic.on = false; mic.mr = null; onState('idle');
    let level = null, len = null;
    try {          // 大きさ（いちばん大きい所。0〜1）と 長さ
      const C = window.OfflineAudioContext || window.webkitOfflineAudioContext, buf = await new C(1, 44100, 44100).decodeAudioData(await blob.arrayBuffer()), d = buf.getChannelData(0);
      let m = 0; for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); if (a > m) m = a; }
      level = m; len = buf.duration;
    } catch (e) { /* 大きさは分からないまま */ }
    if (mic.url) URL.revokeObjectURL(mic.url);
    mic.url = URL.createObjectURL(blob);
    S.rec = { ok: null, level, len, ready: mic.ready, size: blob.size, cut };
    result(blob.size > 0, blob.size > 0 ? '録れました' : '声を録れませんでした。', len != null ? `${len.toFixed(1)}秒・大きさ ${Math.round(level * 100)}` : '');
    if (blob.size > 0) { $('hint').hidden = true; $('heard').hidden = false; $('heard').scrollIntoView({ block: 'nearest' }); listen(); }
  }
  function listen() { if (mic.audio) mic.audio.pause(); mic.audio = new Audio(mic.url); mic.audio.play().catch(() => {}); }
  $('replay').onclick = listen;
  document.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { if (mic.on || !S.rec) return; S.rec.ok = b.dataset.rec === 'yes'; finish(); }; });
  function micOff() { if (mic.audio) mic.audio.pause(); if (mic.stream) mic.stream.getTracks().forEach((t) => t.stop()); mic.stream = null; }

  /* ---------- 押す・はなす（指・マウス・スペースキー） ---------- */
  const hold = $('hold');
  let held = false;
  const down = () => {
    if (held || $('trial').hidden || (!S.free && S.part !== 'rec' && S.i >= PROMPTS.length)) return;
    S.at = v.currentTime;
    if (S.part === 'rec' && !S.free) { if (mic.on) return; held = true; S.press = { t: S.at, playing: !v.paused }; if (mic.audio) mic.audio.pause(); micDown(); return; }
    held = true;
    talk.down();
  };
  const up = (note) => { if (!held) return; held = false; if (S.part === 'rec' && !S.free) micUp(); else talk.up(note); };
  if (talk) {
    hold.addEventListener('pointerdown', (e) => { if (e.button > 0) return; e.preventDefault(); try { hold.setPointerCapture(e.pointerId); } catch (x) { /* 無視 */ } down(); });
    [['pointerup', 'up'], ['pointercancel', 'pointercancel'], ['lostpointercapture', 'lostcapture']].forEach(([n, note]) => hold.addEventListener(n, () => up(note)));
    hold.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });          // 長押しの選択・拡大を出さない
    hold.addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('keydown', (e) => { if (e.code !== 'Space' || $('trial').hidden) return; e.preventDefault(); if (!e.repeat) down(); });
    document.addEventListener('keyup', (e) => { if (e.code !== 'Space' || $('trial').hidden) return; e.preventDefault(); up('up'); });
    window.addEventListener('blur', () => up('blur'));
    document.addEventListener('visibilitychange', () => { if (document.hidden) { up('hidden'); talk.cancel(); } });
  }
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) $('holdS').textContent = 'スペースキーでも';

  /* ---------- 結果 ---------- */
  function verdict() {
    if (good('play')) return ['ok', 'この端末では、使えそうです', '動画の音を消しておけば、流しながら聞き取れました。'];
    if (good('stop')) return ['stop', '動画を止めれば、使えそうです', '流しながらは むずかしく、押している間だけ動画を止めれば聞き取れました。'];
    if (S.rec && S.rec.ok) return ['rec', 'ブラウザの聞き取りは、むずかしそうです', '声はきれいに録れています。文字にする所だけを 別の方法に替えれば、使える見込みがあります。'];
    if (S.rec) return ['no', 'この端末では、声での記録は むずかしそうです', '声を文字にすることも、録ることも、うまくいきませんでした。'];
    return ['none', '途中までの結果です', '決めるには回数が足りません。「もう一度」で、試してください。'];
  }
  function finish() {
    const L = S.list, t = verdict();
    v.pause(); micOff(); show('end'); $('end').scrollTop = 0;
    $('verdict').textContent = t[1]; $('verdictS').textContent = t[2];
    const cell = (p) => (of(p).length ? `${hits(of(p))} / ${of(p).length}` : '—');
    $('nums').replaceChildren(...[['① 流しながら', cell('play')], ['② 止めて', cell('stop')], ['文字になるまで', secs(mid(L.filter((x) => x.heard).map((x) => x.ms.text)))]].map(([a, b]) => el('div', null, el('dt', null, a), el('dd', null, b))));
    $('rows').replaceChildren(...L.map((x) => el('li', null, el('b', { className: x.hit ? 'ok' : '' }, x.hit ? '✓ ' : '✕ '), `${PART[x.part].mark} ${x.say}`, el('span', null, x.heard ? ` → 「${x.heard}」` : ` → ${ERR[x.error] || x.error}`))));
    $('copy').hidden = $('copyMsg').hidden = !L.length;
    $('free').hidden = !(good('play') || good('stop'));
  }
  $('again').onclick = begin;
  $('free').onclick = () => { S.free = true; $('log').hidden = false; $('log').replaceChildren(); $('res').hidden = true; show('trial'); part(good('play') ? 'play' : 'stop'); };
  function device() {
    const ver = (re) => { const m = ua.match(re); return m ? m[1] : ''; };
    const os = IPAD ? 'iPad' : IOS ? 'iPhone' : ANDROID ? 'Android' : /Windows/.test(ua) ? 'Windows' : /Macintosh/.test(ua) ? 'Mac' : 'その他';
    const br = /CriOS/.test(ua) ? 'Chrome ' + ver(/CriOS\/([\d]+)/) : /Edg/.test(ua) ? 'Edge ' + ver(/Edg\w*\/(\d+)/) : /Chrome/.test(ua) ? 'Chrome ' + ver(/Chrome\/(\d+)/) : 'Safari ' + ver(/Version\/([\d.]+)/);
    return `${os}・${br}${IOS ? '・OS ' + ver(/OS ([\d_]+)/).replace(/_/g, '.') : ''}${navigator.standalone ? '・ホーム画面から' : ''}`;
  }
  function report() {
    const L = S.list, R = S.rec;
    return ['【声で記録のお試し・2版目】', `結果：${verdict()[1]}`, ...['play', 'stop'].filter((p) => of(p).length).map((p) => `${PART[p].mark} ${PART[p].name}：${hits(of(p))} / ${of(p).length}`)]
      .concat(R ? [`③ 声を録れるか：${R.ok === true ? 'はっきり聞こえた' : R.ok === false ? '聞こえない・小さい' : '（答えなし）'}${R.level != null ? `・大きさ ${Math.round(R.level * 100)}・${R.len.toFixed(1)}秒・用意 ${secs(R.ready)}` : ''}${R.cut ? '・動画が止められた' : ''}${R.error ? '・' + R.error : ''}`] : [])
      .concat([`話せるまで ${secs(mid(L.map((x) => x.ms.start)))}・文字になるまで ${secs(mid(L.filter((x) => x.heard).map((x) => x.ms.text)))}・つなぎ直し ${L.reduce((a, x) => a + x.tries, 0)}回・動画が勝手に止まった ${L.filter((x) => x.cut).length}回`, `動画：${S.src}`, `端末：${device()}`])
      .concat(L.map((x) => `${PART[x.part].mark}${x.hit ? '○' : '×'} ${x.say} → ${x.heard ? `「${x.heard}」` : x.error}${x.hit && !x.tries ? '' : `（${x.trace.join(', ')}）`}`)).join('\n');
  }
  $('copy').onclick = async () => {
    const t = report();
    try { await navigator.clipboard.writeText(t); $('copy').textContent = '✓ コピーしました'; setTimeout(() => { $('copy').textContent = '結果をコピー'; }, 2500); }
    catch (e) { const b = $('copyBox'); b.hidden = false; b.value = t; b.focus(); b.select(); $('copyMsg').textContent = '下の文を長押しして、コピーしてください。'; }
  };
  window.SCVoiceTest = { S, mic, report, busy: () => mic.on || (!!talk && talk.busy()) };          // テスト用
})();
