/* テスト用：ふつうらしい試合を n こ作る（ブラウザの中で動かす。tests/e2e-totals.cjs が使う） */
window.__seedGames = function (n) {
  let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const names = { 4: 'ゆうと', 5: 'りく', 6: 'そうた', 7: 'たけし', 8: 'はると', 9: 'あおい', 10: 'みなと', 11: 'れん' };
  const opps = ['ヒガシ', 'ミナミ', 'キタ', 'ニシ', '中央', '若葉', '城南', '川上'];
  for (let k = 0; k < n; k++) {
    const g = BT.newGame({ id: 'gs' + k, now: Date.parse('2026-11-0' + (k + 1) + 'T01:00:00Z'), tz: 540, teams: [{ name: 'ミライ', color: '#2563eb', players: Object.keys(names).map((no) => ({ no, name: names[no] })) }, { name: opps[k], color: '#d93636', players: [] }] });
    g.date = `2026-${k < 4 ? '11' : '12'}-${String(k < 4 ? 1 + k * 7 : (k - 4) * 7 + 5).padStart(2, '0')}`; g.startedAt = Date.parse(g.date + 'T01:00:00Z'); g.endedAt = g.startedAt + 3600000; g.parts = [{ name: 'a' + k + '.mp4', size: 1000 + k, duration: 2400, w: 1920, h: 1080 }]; g.mode = 'video'; g.src = { name: 'a' + k + '.mp4', size: 1000 + k, duration: 2400, w: 1920, h: 1080 };
    for (let q = 1; q <= 4; q++) {
      BT.addEvent(g, { t: (q - 1) * 600 + 1, type: 'period', period: q });
      for (let i = 0; i < 22; i++) {
        const t = (q - 1) * 600 + 10 + i * 26, no = String(4 + Math.floor(rnd() * 8)), r = rnd();
        if (r < 0.52) { const three = rnd() < 0.3, x = three ? (rnd() < 0.5 ? 0.12 : 0.85) : 0.35 + rnd() * 0.3, y = three ? 0.35 + rnd() * 0.3 : 0.1 + rnd() * 0.22; const made = rnd() < (three ? 0.24 : 0.42 + k * 0.02); const e = BT.addEvent(g, { t, type: (three ? 'fg3' : 'fg2') + (made ? '' : 'x'), team: 0, no }); e.x = x; e.y = y; if (made && rnd() < 0.3 + k * 0.08) BT.addEvent(g, { t: t + 0.5, type: 'ast', team: 0, no: String(4 + Math.floor(rnd() * 8)) }); else if (!made) BT.addEvent(g, { t: t + 1, type: rnd() < 0.3 ? 'oreb' : 'dreb', team: 0, no: String(4 + Math.floor(rnd() * 8)) }); }
        else if (r < 0.62) BT.addEvent(g, { t, type: rnd() < 0.55 ? 'ft' : 'ftx', team: 0, no });
        else if (r < 0.72) BT.addEvent(g, { t, type: 'tov', team: 0, no });
        else if (r < 0.79) BT.addEvent(g, { t, type: 'stl', team: 0, no });
        if (rnd() < (q === 3 ? 0.42 : 0.24)) BT.addEvent(g, { t: t + 12, type: rnd() < 0.2 ? 'fg3' : 'fg2', team: 1, no: null });
      }
    }
    if (k > 1) g.defense = { marks: [{ t: 0, d: 'マンツー' }, { t: 900, d: '2-3' }, { t: 1500, d: 'マンツー' }] };
    SC.store.saveGame(g);
  }
};
