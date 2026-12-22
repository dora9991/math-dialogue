/* バスケ シーン — 声で記録（お試し）の画面。動画を流しながら、押している間だけ聞き取れるかを 8回で確かめる。
   何も保存しない・どこにも送らない（声を文字にするのは ブラウザの機能） */
(function () {
  'use strict';
  const V = window.SCVoice, $ = (id) => document.getElementById(id);
  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  const ua = navigator.userAgent;
  const IPAD = /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), IOS = IPAD || /iPhone|iPod/.test(ua), ANDROID = /Android/.test(ua);
  const PROMPTS = ['7番 2点', '相手 11番 3点', '4番 リバウンド', '10番 アシスト', '5番 シュート失敗', '相手 2点', '23番 スティール', '4番 フリースロー'];
  const ERR = {
    short: 'はやすぎました。押したまま話して、言い終わったら はなしてください。',
    silent: '返事がありませんでした。', nostart: '聞き取りが始まりませんでした。', 'no-speech': '声が入りませんでした。', aborted: '途中で止まりました。',
    network: '通信できず、文字にできませんでした。', 'audio-capture': 'マイクが使えませんでした。', 'language-not-supported': '日本語の聞き取りに対応していません。',
    'not-allowed': 'マイクが許可されていません。', 'service-not-allowed': '声を文字にする機能が使えません。'
  };
  const v = $('v');
  const S = { mode: 'mute', free: false, i: 0, list: [], freeList: [], src: '見本の動画', snd: null, press: null, quiet: 0 };
  const el = (tag, props, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter((k) => k != null)); return e; };
  const show = (id) => ['start', 'trial', 'end'].forEach((k) => { $(k).hidden = k !== id; });
  const mid = (a) => { const b = a.filter((x) => x != null).sort((x, y) => x - y); return b.length ? b[Math.floor((b.length - 1) / 2)] : null; };
  const secs = (ms) => (ms == null ? '—' : (ms / 1000).toFixed(1) + '秒');
  const clock = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

  /* ---------- はじめ：動画の用意 → マイクの許可 ---------- */
  v.src = 'sample.mp4';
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
    const p = v.play(); if (p) p.then(() => v.pause()).catch(() => {});          // 押したこの場で一度流しておく（あとで音つきで流せるように）
    const err = await permit();
    $('go').disabled = false; $('go').textContent = 'はじめる（マイクを許可）';
    if (err && /not-allowed/.test(err)) { say(DENIED); return; }
    if (err === 'language-not-supported') { say(ERR[err]); return; }
    begin(S.mode, false);
  };

  /* ---------- 試す ---------- */
  function begin(mode, free) {
    S.free = free; S.i = 0; S.quiet = 0; S.snd = null;
    if (!free) S.list = [];
    show('trial'); setMode(mode); $('hint').hidden = true; $('res').hidden = true; $('log').hidden = !free; $('log').replaceChildren();
    prompt(); v.muted = false; v.play().catch(() => {});
  }
  function setMode(m) { S.mode = m; document.querySelectorAll('[data-mode]').forEach((b) => { const on = b.dataset.mode === m; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); }
  function prompt() {
    $('say').className = 'say' + (S.free ? ' free' : '');
    $('step').textContent = S.free ? '自由に試す' : `${S.i + 1} / ${PROMPTS.length}　こう言ってください`;
    $('say').textContent = S.free ? '「（相手）背番号 ＋ プレー」で話してください。プレーは、2点・3点・フリースロー・リバウンド・アシスト・スティール・ブロック・ターンオーバー・ファウル。「失敗」を付けると、外したシュートになります。' : PROMPTS[S.i];
    $('skip').textContent = S.free ? 'おわる' : 'とばす';
  }
  const TXT = { idle: '押している間、話す', arming: 'まって…', listening: '話して！', heard: 'はなしてください', working: '文字にしています…' };
  function onState(s) {
    $('hold').className = 'hold ' + s; $('holdT').textContent = TXT[s]; $('ask').className = 'ask ' + s;
    $('badge').hidden = s === 'idle'; $('badge').className = 'badge ' + s; $('badge').textContent = s === 'idle' ? '' : TXT[s];
    if (s === 'idle') restore();
  }
  /* 押している間：動画の音を消す（または止める）。終わったら元に */
  function hush() {
    if (!S.press) S.press = { t: v.currentTime, playing: !v.paused, cut: false };
    if (S.mode === 'stop') v.pause(); else v.muted = true;
  }
  function restore() {
    const p = S.press; if (!p) return;
    p.cut = p.playing && S.mode === 'mute' && v.paused;          // 消すだけのはずが、端末に止められていた
    v.muted = false;
    if (p.playing && v.paused) v.play().catch(() => {});
    S.last = p; S.press = null;
  }
  const talk = Rec && V.talk({ Rec, continuous: !ANDROID, onState, onDone });
  function onDone(r) {
    const press = S.last || { t: v.currentTime };
    if (r.error === 'short' || r.error === 'aborted') { result(null, ERR[r.error]); return; }
    if (/not-allowed/.test(r.error || '')) { result(null, ERR[r.error], DENIED); return; }
    const got = V.best(r.texts), heard = got.text;
    if (S.free) {
      result(got.ok, got.ok ? V.label(got) : heard ? '記録の形になりませんでした' : ERR[r.error] || ERR.silent, heard ? `聞こえた言葉：「${heard}」・${secs(r.ms.text)}` : '');
      if (got.ok) $('log').prepend(el('li', null, el('time', null, clock(press.t)), el('span', null, V.label(got))));
      return;
    }
    const want = V.parse(PROMPTS[S.i]), hit = V.same(want, got);
    S.list.push({ say: PROMPTS[S.i], heard, got: V.label(got), hit, error: r.error, ms: r.ms, cut: !!press.cut, trace: r.trace, mode: S.mode });
    result(hit, hit ? V.label(got) : heard ? 'ちがう言葉に聞こえました' : ERR[r.error] || ERR.silent, heard ? `「${PROMPTS[S.i]}」→ 聞こえた言葉「${heard}」・${secs(r.ms.text)}` : `「${PROMPTS[S.i]}」`);
    S.quiet = heard ? 0 : S.quiet + 1;
    $('hint').hidden = !(S.quiet >= 2 && S.mode === 'mute');
    next();
  }
  function result(ok, head, sub) { const b = $('res'); b.hidden = false; b.className = 'res ' + (ok ? 'ok' : 'ng'); b.replaceChildren(el('b', null, (ok ? '✓ ' : '') + head), el('span', null, sub || '')); }
  function next() { S.i++; if (S.i >= PROMPTS.length) setTimeout(finish, 900); else prompt(); }
  $('skip').onclick = () => { if (talk.busy()) return; if (S.free) { v.pause(); show(S.list.length ? 'end' : 'start'); return; } if (S.i < PROMPTS.length) next(); };
  $('toStop').onclick = () => { setMode('stop'); S.quiet = 0; $('hint').hidden = true; };
  document.querySelectorAll('[data-mode]').forEach((b) => { b.onclick = () => { if (!talk.busy()) { setMode(b.dataset.mode); $('hint').hidden = true; } }; });
  $('pp').onclick = () => { if (v.paused) v.play().catch(() => {}); else v.pause(); };
  v.onplay = v.onpause = () => { $('pp').textContent = v.paused ? '▶' : '⏸'; };

  /* 押す・はなす（指・マウス・スペースキー） */
  const hold = $('hold');
  let held = false;
  const down = () => { if (held || $('trial').hidden || (!S.free && S.i >= PROMPTS.length)) return; held = true; if (!talk.busy()) hush(); talk.down(); };
  const up = () => { if (!held) return; held = false; talk.up(); };
  if (talk) {
    hold.addEventListener('pointerdown', (e) => { if (e.button > 0) return; e.preventDefault(); try { hold.setPointerCapture(e.pointerId); } catch (x) { /* 無視 */ } down(); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => hold.addEventListener(n, up));
    hold.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });          // 長押しの選択・拡大を出さない
    hold.addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('keydown', (e) => { if (e.code !== 'Space' || $('trial').hidden) return; e.preventDefault(); if (!e.repeat) down(); });
    document.addEventListener('keyup', (e) => { if (e.code !== 'Space' || $('trial').hidden) return; e.preventDefault(); up(); });
    window.addEventListener('blur', up);
    document.addEventListener('visibilitychange', () => { if (document.hidden) { up(); talk.cancel(); } });
  }
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) $('holdS').textContent = 'スペースキーでも';

  /* ---------- 結果 ---------- */
  function finish() {
    const L = S.list, n = L.length, hit = L.filter((x) => x.hit).length, none = L.filter((x) => !x.heard).length, stop = S.mode === 'stop';
    v.pause(); show('end'); $('end').scrollTop = 0;
    const t = !n ? ['まだ試していません', '「もう一度」から、試してください。']
      : n < 4 ? [`${n}回中 ${hit}回 聞き取れました`, '決めるには回数が足りません。もう少し試してください。']
      : hit / n >= 0.8 ? ['この端末では、使えそうです', `${n}回中 ${hit}回、そのまま記録できる形で聞き取れました。`]
      : none / n >= 0.5 ? (stop ? ['この端末では、むずかしそうです', '動画を止めても、声が文字になりませんでした。'] : ['声が文字になりませんでした', '「動画を止める」形で、もう一度 試してみてください。'])
      : ['おしい所まで来ています', `${n}回中 ${hit}回 聞き取れました。聞こえた言葉を見て、受け取り方を直せば、良くなるかもしれません。`];
    $('verdict').textContent = t[0]; $('verdictS').textContent = t[1];
    $('nums').replaceChildren(...[['聞き取れた', `${hit} / ${n}`], ['話せるまで', secs(mid(L.map((x) => x.ms.start)))], ['文字になるまで', secs(mid(L.filter((x) => x.heard).map((x) => x.ms.text)))]].map(([a, b]) => el('div', null, el('dt', null, a), el('dd', null, b))));
    $('rows').replaceChildren(...L.map((x) => el('li', null, el('b', { className: x.hit ? 'ok' : '' }, x.hit ? '✓ ' : '✕ '), x.say, el('span', null, x.heard ? ` → 「${x.heard}」` : ` → ${ERR[x.error] || x.error}`))));
    $('q').hidden = $('copy').hidden = $('copyMsg').hidden = !n;
    document.querySelectorAll('[data-snd]').forEach((b) => { b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); });
    $('again').textContent = stop ? 'もう一度（音を消す形で）' : 'もう一度（動画を止める形で）';
  }
  document.querySelectorAll('[data-snd]').forEach((b) => { b.onclick = () => { S.snd = b.dataset.snd; document.querySelectorAll('[data-snd]').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); }; });
  $('again').onclick = () => begin(S.mode === 'stop' ? 'mute' : 'stop', false);
  $('free').onclick = () => begin(S.mode, true);
  function device() {
    const ver = (re) => { const m = ua.match(re); return m ? m[1] : ''; };
    const os = IPAD ? 'iPad' : IOS ? 'iPhone' : ANDROID ? 'Android' : /Windows/.test(ua) ? 'Windows' : /Macintosh/.test(ua) ? 'Mac' : 'その他';
    const br = /CriOS/.test(ua) ? 'Chrome ' + ver(/CriOS\/([\d]+)/) : /Edg/.test(ua) ? 'Edge ' + ver(/Edg\w*\/(\d+)/) : /Chrome/.test(ua) ? 'Chrome ' + ver(/Chrome\/(\d+)/) : 'Safari ' + ver(/Version\/([\d.]+)/);
    return `${os}・${br}${IOS ? '・OS ' + ver(/OS ([\d_]+)/).replace(/_/g, '.') : ''}${navigator.standalone ? '・ホーム画面から' : ''}`;
  }
  function report() {
    const L = S.list, hit = L.filter((x) => x.hit).length;
    return ['【声で記録のお試し】', `聞き取れた：${hit} / ${L.length}（返事なし ${L.filter((x) => !x.heard).length}・動画が勝手に止まった ${L.filter((x) => x.cut).length}）`,
      `話せるまで ${secs(mid(L.map((x) => x.ms.start)))}・文字になるまで ${secs(mid(L.filter((x) => x.heard).map((x) => x.ms.text)))}`, `動画：${S.src}・試したあとの音：${S.snd || '（答えなし）'}`, `端末：${device()}`]
      .concat(L.map((x, i) => `${i + 1} ${x.hit ? '○' : '×'} [${x.mode === 'stop' ? '止める' : '音を消す'}] ${x.say} → ${x.heard ? `「${x.heard}」` : x.error}${x.hit ? '' : `（${x.trace.join(', ')}）`}`)).join('\n');
  }
  $('copy').onclick = async () => {
    const t = report();
    try { await navigator.clipboard.writeText(t); $('copy').textContent = '✓ コピーしました'; setTimeout(() => { $('copy').textContent = '結果をコピー'; }, 2500); }
    catch (e) { const b = $('copyBox'); b.hidden = false; b.value = t; b.focus(); b.select(); $('copyMsg').textContent = '下の文を長押しして、コピーしてください。'; }
  };
  window.SCVoiceTest = { S, report };          // テスト用
})();
