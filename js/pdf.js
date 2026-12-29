/* Clarinetes 3D CCB — PDF da partitura transposta, gerado no próprio
   navegador, sem biblioteca externa: PDF vetorial A4, clave de Sol,
   armadura da parte transposta e DIAGRAMA DE DIGITAÇÃO sob cada nota
   (mesma tabela fingering() de js/music.js que anima o 3D), em preto e
   branco e grande, pensado para o leigo VER quais chaves apertar.
   O desenho é o da versão antiga (DigitaHinos Clarinete), copiado a
   pedido de W como no sax: as chaves junto ao corpo, furos com aro,
   alavancas e o grupo dos mindinhos embaixo — só que em preto e branco
   no papel: preto = apertado, branco/cinza claro = solto, com a
   leitura em palavras
   embaixo (mão esquerda / mão direita). Nome da nota e letra.
   Sem trava por enquanto — o Pro/preço ainda não foi aprovado.
   Limites honestos: notação simples (sem ligaduras de frase, hastes sem
   feixe), uma voz por vez. */
(function () {
  'use strict';
  const PT = ['Dó', 'Dó#', 'Ré', 'Mib', 'Mi', 'Fá', 'Fá#', 'Sol', 'Sol#', 'Lá', 'Sib', 'Si'];
  const STEPS = [0, 0, 1, 2, 2, 3, 3, 4, 4, 5, 6, 6], STEPS_F = [0, 1, 1, 2, 2, 3, 4, 4, 5, 5, 6, 6];
  const INSNAME = { clarinete: 'clarinete Si♭', alto: 'clarone alto Mi♭', baixo: 'clarone baixo Si♭', contrabaixo: 'clarone contrabaixo Si♭' };
  const BASESTEP = 30; /* clave de Sol: Mi4 na linha de baixo */

  function win(s) {
    return String(s || '')
      .replace(/♯/g, '#').replace(/♭/g, 'b').replace(/♮/g, '')
      .replace(/[—–]/g, '-').replace(/[“”]/g, '"').replace(/[‘’]/g, "'")
      .replace(/…/g, '...').replace(/[^\x20-\x7E\xA0-\xFF]/g, '');
  }
  const esc = s => win(s).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  function textW(s, size, bold) {
    let w = 0;
    for (const ch of win(s)) {
      if ('ilj.,:;!|\' '.includes(ch)) w += 278;
      else if ('mwMW'.includes(ch)) w += 889;
      else if (ch >= 'A' && ch <= 'Z') w += 667;
      else if (ch >= '0' && ch <= '9') w += 556;
      else w += 500;
    }
    return w * size / 1000 * (bold ? 1.04 : 1);
  }

  function generate(song, meta) {
    const PW = 595, PH = 842, MX = 42, CW = PW - MX * 2;
    const ins = song.ins || song.sax || 'clarinete';
    const baseStep = BASESTEP;
    const flat = song.fifths < 0, sig = Math.abs(song.fifths);
    const altered = (flat ? [6, 2, 5, 1, 4, 0, 3] : [3, 0, 4, 1, 5, 2, 6]).slice(0, sig);
    const noteName = w => {
      let n = PT[((w % 12) + 12) % 12];
      if (flat) n = ({ 'Dó#': 'Réb', 'Fá#': 'Solb', 'Sol#': 'Láb' })[n] || n;
      return n;
    };
    const barBeats = song.barBeats && song.barBeats.length > 1
      ? song.barBeats : [0, Math.max(4, ...song.notes.map(n => (n.q || 0) + n.beats))];
    const measures = [];
    for (let i = 0; i < barBeats.length - 1; i++) {
      const from = barBeats[i], to = barBeats[i + 1];
      if (to - from < 0.01) continue;
      measures.push({ from, beats: to - from, notes: song.notes.filter(n => (n.q || 0) >= from - 1e-6 && (n.q || 0) < to - 1e-6) });
    }
    if (!measures.length) measures.push({ from: 0, beats: 4, notes: song.notes });

    /* Compasso muito denso (mais de 9 notas) é partido em trechos que
       cabem num sistema sem apertar os diagramas; a barra de compasso só
       aparece no fim de verdade do compasso. */
    const segments = [];
    for (const m of measures) {
      if (m.notes.length <= 9) { segments.push({ ...m, endBar: true }); continue; }
      for (let i = 0; i < m.notes.length; i += 9) {
        const chunk = m.notes.slice(i, i + 9);
        const from = i === 0 ? m.from : (chunk[0].q || 0);
        const to = i + 9 < m.notes.length ? (m.notes[i + 9].q || 0) : m.from + m.beats;
        segments.push({ from, beats: Math.max(0.5, to - from), notes: chunk, endBar: i + 9 >= m.notes.length });
      }
    }

    const HEAD = 34 + sig * 8;
    const systems = []; let cur = [], curW = 0;
    for (const m of segments) {
      const w = Math.max(64, m.beats * 30, m.notes.length * 48);
      if (cur.length && HEAD + curW + w > CW) { systems.push(cur); cur = []; curW = 0; }
      cur.push({ ...m, w }); curW += w;
    }
    if (cur.length) systems.push(cur);

    const GAP = 7, STAFF = GAP * 4, SYS_H = 240;
    const pages = [[]]; let y = PH - 300;
    const newPage = () => { pages.push([]); y = PH - 64; };

    const line = (c, x1, y1, x2, y2, w) => c.push(`${w || 0.7} w ${x1.toFixed(1)} ${y1.toFixed(1)} m ${x2.toFixed(1)} ${y2.toFixed(1)} l S`);
    const text = (c, s, x, yy, size, bold, align, white) => {
      const w = textW(s, size, bold);
      const tx = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
      c.push(`BT /${bold ? 'F2' : 'F1'} ${size} Tf ${white ? '1 1 1' : '0 0 0'} rg ${tx.toFixed(1)} ${yy.toFixed(1)} Td (${esc(s)}) Tj ET`);
    };
    function circle(c, cx, cy, r, fill) {
      const k = 0.5523 * r;
      c.push(`${(cx - r).toFixed(1)} ${cy.toFixed(1)} m ` +
        `${(cx - r).toFixed(1)} ${(cy + k).toFixed(1)} ${(cx - k).toFixed(1)} ${(cy + r).toFixed(1)} ${cx.toFixed(1)} ${(cy + r).toFixed(1)} c ` +
        `${(cx + k).toFixed(1)} ${(cy + r).toFixed(1)} ${(cx + r).toFixed(1)} ${(cy + k).toFixed(1)} ${(cx + r).toFixed(1)} ${cy.toFixed(1)} c ` +
        `${(cx + r).toFixed(1)} ${(cy - k).toFixed(1)} ${(cx + k).toFixed(1)} ${(cy - r).toFixed(1)} ${cx.toFixed(1)} ${(cy - r).toFixed(1)} c ` +
        `${(cx - k).toFixed(1)} ${(cy - r).toFixed(1)} ${(cx - r).toFixed(1)} ${(cy - k).toFixed(1)} ${(cx - r).toFixed(1)} ${cy.toFixed(1)} c ` +
        (fill ? 'f' : 'S'));
    }
    function clefG(c, x, bottom) {
      const s = GAP / 8, X = v => (x + v * s).toFixed(1), Y = v => (bottom + GAP + v * s).toFixed(1);
      c.push('1.3 w 0 0 0 RG',
        `${X(1)} ${Y(-14)} m ${X(-8)} ${Y(-14)} ${X(-12)} ${Y(-6)} ${X(-10)} ${Y(1)} c ` +
        `${X(-8)} ${Y(9)} ${X(8)} ${Y(10)} ${X(11)} ${Y(1)} c ${X(13)} ${Y(-8)} ${X(0)} ${Y(-11)} ${X(-4)} ${Y(-5)} c ` +
        `${X(-7)} ${Y(1)} ${X(-2)} ${Y(5)} ${X(3)} ${Y(4)} c S`,
        `${X(1)} ${Y(-14)} m ${X(13)} ${Y(-14)} ${X(20)} ${Y(-1)} ${X(9)} ${Y(8)} c ` +
        `${X(-4)} ${Y(18)} ${X(-6)} ${Y(24)} ${X(2)} ${Y(30)} c ${X(8)} ${Y(36)} ${X(-6)} ${Y(36)} ${X(-3)} ${Y(24)} c ` +
        `${X(7)} ${Y(-24)} l ${X(9)} ${Y(-34)} ${X(-8)} ${Y(-34)} ${X(-8)} ${Y(-27)} c S`);
    }
    function noteHead(c, x, yy, hollow) {
      const rx = 4.6, ry = 3.4, k = 0.5523;
      c.push(`${(x - rx).toFixed(1)} ${yy.toFixed(1)} m ` +
        `${(x - rx).toFixed(1)} ${(yy + ry * k).toFixed(1)} ${(x - rx * k).toFixed(1)} ${(yy + ry).toFixed(1)} ${x.toFixed(1)} ${(yy + ry).toFixed(1)} c ` +
        `${(x + rx * k).toFixed(1)} ${(yy + ry).toFixed(1)} ${(x + rx).toFixed(1)} ${(yy + ry * k).toFixed(1)} ${(x + rx).toFixed(1)} ${yy.toFixed(1)} c ` +
        `${(x + rx).toFixed(1)} ${(yy - ry * k).toFixed(1)} ${(x + rx * k).toFixed(1)} ${(yy - ry).toFixed(1)} ${x.toFixed(1)} ${(yy - ry).toFixed(1)} c ` +
        `${(x - rx * k).toFixed(1)} ${(yy - ry).toFixed(1)} ${(x - rx).toFixed(1)} ${(yy - ry * k).toFixed(1)} ${(x - rx).toFixed(1)} ${yy.toFixed(1)} c ` +
        (hollow ? '1.1 w S' : 'f'));
    }
    /* Diagrama da versão antiga (DigitaHinos Clarinete, peças CLAK),
       replicado em preto e branco: fantasma do tubo atrás, registro e
       polegar à esquerda no alto, Lá e Sol# à direita, furos com aro das
       duas mãos no centro (esquerda em cima, direita embaixo), alavancas
       de trinado/laterais no meio e o grupo dos mindinhos embaixo, com
       as hastes longas descendo. Coordenadas e tamanhos são os do
       desenho antigo (unidades do diagrama, eixo do tubo em x=107,
       caixa x 48–160, y 2–456), escalados para ~110 pt de altura sob
       cada nota. Preto = apertado; branco/cinza claro com contorno =
       solto. As chaves vêm de fingering() (js/music.js), a mesma tabela
       que anima o 3D — aqui só muda o desenho, via OLD_ID. */
    const OLD_ID = { oct: 'reg', T: 'th', A: 'A', Gs: 'GS',
      L1: 'L1', L2: 'L2', L3: 'L3', R1: 'R1', R2: 'R2', R3: 'R3',
      Cs: 'LC', s1: 'T2', s2: 'RB', s3: 'T1', s4: 's4',
      lE: 'lE', lF: 'lF', rE: 'P3', rF: 'P4', rFs: 'P1', rAb: 'P2' };
    /* [id antigo, tipo ('r' = furo com aro, 'k' = chave/alavanca,
       'd' = decoração), peças] — peças: ['e',cx,cy,rx,ry,rot] elipse,
       ['p',[[x,y],...],largura] alavanca de pontas redondas. */
    const OLD_KEYS = [
      ['reg', 'k', [['p', [[64, 8], [63, 50]], 4], ['e', 63, 55, 8.5, 13, 0]]],
      ['th', 'r', [['e', 63, 86, 10.5, 10.5, 0]]],
      ['A', 'k', [['p', [[109, 10], [109, 62]], 3.6], ['e', 112, 70, 8.5, 13, 0]]],
      ['GS', 'k', [['p', [[120, 8], [121, 40], [134, 58]], 5], ['e', 134, 83, 9.5, 17, .12]]],
      /* Si (s4) do modelo novo, que o antigo não tinha: alavanca fina à
         esquerda da chave de Lá, no mesmo estilo */
      ['s4', 'k', [['p', [[90, 18], [90, 46]], 3.4], ['e', 90, 56, 6, 11, .08]]],
      ['L1', 'r', [['e', 107, 100, 10.5, 10.5, 0]]],
      ['L2', 'r', [['e', 107, 146, 10.5, 10.5, 0]]],
      ['LB', 'k', [['p', [[101, 170], [121, 164], [135, 156]], 4.5], ['p', [[134, 141], [134, 157]], 3.6]]],
      ['L3', 'r', [['e', 111, 185, 8.2, 8.2, 0]]],
      ['LC', 'k', [['p', [[84, 174], [85, 194], [95, 207], [115, 211], [126, 205]], 5], ['e', 130, 202, 13, 9.5, .1]]],
      ['x1', 'd', [['e', 67, 177, 4, 7, 0]]], ['x2', 'd', [['e', 68, 190, 4, 5.5, 0]]],
      ['T1', 'k', [['e', 77, 207, 4.5, 6.5, 0]]], ['T2', 'k', [['e', 73, 224, 5, 8, .2]]],
      ['RB', 'k', [['e', 140, 219, 13, 8, -.35]]],
      ['S1', 'k', [['e', 128, 240, 9, 15, 0], ['p', [[128, 240], [128, 300], [126, 400]], 6.5]]],
      ['S2', 'k', [['e', 142, 246, 6.5, 13, 0], ['p', [[141, 236], [140, 260], [136, 330], [133, 400]], 5]]],
      ['R1', 'r', [['e', 107, 258, 10.5, 10.5, 0]]],
      ['R2', 'r', [['e', 107, 298, 10.5, 10.5, 0]]],
      ['RL', 'k', [['p', [[74, 311], [90, 316], [108, 320]], 4.5]]],
      ['R3', 'r', [['e', 107, 337, 12, 12, 0]]],
      /* mindinhos da mão esquerda (lE/lF) do modelo novo, espelhados ao
         lado do grupo antigo, no mesmo estilo */
      ['lE', 'k', [['e', 58, 366, 14, 8, -.15], ['p', [[64, 372], [64, 410]], 5]]],
      ['lF', 'k', [['e', 60, 394, 14, 8, -.2], ['p', [[66, 400], [66, 438]], 5]]],
      ['P1', 'k', [['e', 76, 361, 17, 9, .12]]],
      ['P2', 'k', [['e', 100, 372, 20, 8.5, .16], ['p', [[122, 378], [122, 411]], 6]]],
      ['P3', 'k', [['e', 80, 388, 22, 9, .2], ['p', [[105, 392], [105, 452]], 7]]],
      ['P4', 'k', [['e', 97, 392, 20, 8.5, .25], ['p', [[112, 398], [113, 447]], 7]]]
    ];
    function ellipse(c, cx, cy, rx, ry, rot, fill) {
      const k = 0.5523;
      /* rot do desenho antigo é em eixo y para baixo; no PDF, inverte */
      const a = -(rot || 0), ca = Math.cos(a), sa = Math.sin(a);
      c.push(`q ${ca.toFixed(4)} ${sa.toFixed(4)} ${(-sa).toFixed(4)} ${ca.toFixed(4)} ` +
        `${cx.toFixed(1)} ${cy.toFixed(1)} cm ` +
        `${(-rx).toFixed(1)} 0 m ${(-rx).toFixed(1)} ${(ry * k).toFixed(1)} ${(-rx * k).toFixed(1)} ${ry.toFixed(1)} 0 ${ry.toFixed(1)} c ` +
        `${(rx * k).toFixed(1)} ${ry.toFixed(1)} ${rx.toFixed(1)} ${(ry * k).toFixed(1)} ${rx.toFixed(1)} 0 c ` +
        `${rx.toFixed(1)} ${(-ry * k).toFixed(1)} ${(rx * k).toFixed(1)} ${(-ry).toFixed(1)} 0 ${(-ry).toFixed(1)} c ` +
        `${(-rx * k).toFixed(1)} ${(-ry).toFixed(1)} ${(-rx).toFixed(1)} ${(-ry * k).toFixed(1)} ${(-rx).toFixed(1)} 0 c ` +
        (fill ? 'f Q' : 'S Q'));
    }
    function diagram(c, px, top, pressed, sc) {
      const K = 0.242 * sc; /* 454 unidades antigas -> ~110 pt de altura */
      const X = x => px + (x - 107) * K, Y = y => top - (y - 2) * K;
      const on = new Set(pressed.map(id => OLD_ID[id] || id));
      /* fantasma do tubo atrás das chaves, como no antigo */
      c.push('0.89 0.89 0.89 rg ' +
        `${X(90).toFixed(1)} ${Y(456).toFixed(1)} ${(34 * K).toFixed(1)} ${(454 * K).toFixed(1)} re f`);
      const piece = (p, grow, col, strokeW) => {
        if (p[0] === 'e') {
          c.push(col + ' rg');
          ellipse(c, X(p[1]), Y(p[2]), (p[3] + grow) * K, (p[4] + grow) * K, p[5], true);
          if (strokeW) {
            c.push(`0.25 0.25 0.25 RG ${strokeW.toFixed(2)} w`);
            ellipse(c, X(p[1]), Y(p[2]), (p[3] + grow) * K, (p[4] + grow) * K, p[5], false);
          }
        } else {
          c.push(col + ' RG 1 J 1 j ' +
            Math.max(0.55, (p[2] + grow * 2) * K).toFixed(2) + ' w ' +
            p[1].map((q, i) => X(q[0]).toFixed(1) + ' ' + Y(q[1]).toFixed(1) + (i ? ' l' : ' m')).join(' ') + ' S');
        }
      };
      /* soltas primeiro, apertadas por cima (como no antigo) */
      const order = OLD_KEYS.slice().sort((a, b) => (on.has(a[0]) ? 1 : 0) - (on.has(b[0]) ? 1 : 0));
      for (const [id, type, pieces] of order) {
        const pressedKey = on.has(id);
        if (type === 'd') { pieces.forEach(p => piece(p, 0, '0.87 0.87 0.87')); continue; }
        if (type === 'r') { /* furo com aro: aro cinza, miolo preto/branco */
          const p = pieces[0];
          piece(p, 3.2, '0.87 0.89 0.90', 0.5);
          piece(p, 0.2, pressedKey ? '0 0 0' : '1 1 1', 0.45);
          continue;
        }
        pieces.forEach(p => piece(p, 1.1, pressedKey ? '0.13 0.13 0.13' : '0.44 0.44 0.44'));
        pieces.forEach(p => piece(p, 0, pressedKey ? '0 0 0' : '0.91 0.93 0.94'));
      }
      c.push('0 0 0 RG 0 0 0 rg');
    }
    /* sob cada nota: o diagrama e, embaixo, a leitura em palavras */
    function fingering(c, px, top, n) {
      const pressed = ClarinetesMusic.fingering(n.w);
      diagram(c, px, top, pressed, 1);
      const left = ['oct', 'T', 'L1', 'L2', 'L3', 'A', 'Gs']
        .filter(id => pressed.includes(id))
        .map(id => id === 'oct' ? 'Rg' : id === 'T' ? 'P' : ClarinetesMusic.KEY_LABEL[id]);
      const right = ['R1', 'R2', 'R3'].filter(id => pressed.includes(id))
        .map(id => ClarinetesMusic.KEY_LABEL[id]);
      const pinky = ['Cs', 's1', 's2', 's3', 's4', 'lE', 'lF', 'rE', 'rF', 'rFs', 'rAb']
        .filter(id => pressed.includes(id)).map(id => ClarinetesMusic.KEY_LABEL[id]);
      text(c, 'esq: ' + (left.join('') || '-'), px, top - 121, 7.4, true, 'center');
      text(c, 'dir: ' + (right.join('') || '-'), px, top - 131, 7.4, true, 'center');
      if (pinky.length) text(c, pinky.join(' '), px, top - 141, 7.6, true, 'center');
      return pressed;
    }

    for (const sys of systems) {
      if (y < 280) newPage(); /* letra do sistema acima do rodapé */
      const c = pages[pages.length - 1];
      const bottom = y - STAFF - 22;
      const stepY = st => bottom + (st - baseStep) * GAP / 2;
      const scale = (CW - HEAD) / Math.max(1, sys.reduce((s, m) => s + m.w, 0));
      c.push('0 0 0 RG 0 0 0 rg');
      for (let l = 0; l < 5; l++) line(c, MX, bottom + l * GAP, MX + CW, bottom + l * GAP, 0.6);
      line(c, MX, bottom, MX, bottom + STAFF, 1.1);
      clefG(c, MX + 13, bottom);
      /* armadura: passos diatônicos dos acidentes por clave */
      const order = flat ? [34, 37, 33, 36, 32, 35, 31] : [38, 35, 39, 36, 33, 37, 34];
      for (let s = 0; s < sig; s++)
        text(c, flat ? 'b' : '#', MX + 27 + s * 8, stepY(order[s]) - 3.5, 11, false, 'center');
      let x = MX + HEAD;
      for (const m of sys) {
        const mw = m.w * scale, x0 = x + 22, x1 = x + mw - 22;
        /* centros das notas: pelo ritmo, mas nunca a menos de 44 pt um do
           outro (o diagrama tem 38 pt de largura) nem fora do compasso */
        const pxs = m.notes.map(n => {
          const frac = m.beats ? ((n.q || 0) - m.from) / m.beats : 0;
          return m.notes.length === 1 ? (x0 + x1) / 2 : x0 + frac * Math.max(8, x1 - x0);
        });
        for (let i = 1; i < pxs.length; i++) pxs[i] = Math.max(pxs[i], pxs[i - 1] + 46);
        for (let i = pxs.length - 1; i >= 0; i--)
          pxs[i] = Math.min(pxs[i], i === pxs.length - 1 ? x1 : pxs[i + 1] - 46);
        m.notes.forEach((n, ni) => {
          const px = pxs[ni];
          const table = flat ? STEPS_F : STEPS, letter = table[((n.w % 12) + 12) % 12];
          const step = Math.floor(n.w / 12 - 1) * 7 + letter, py = stepY(step);
          for (let st = baseStep - 2; st >= step; st -= 2) line(c, px - 7, stepY(st), px + 7, stepY(st), 0.7);
          for (let st = baseStep + 10; st <= step; st += 2) line(c, px - 7, stepY(st), px + 7, stepY(st), 0.7);
          const natural = [0, 2, 4, 5, 7, 9, 11][letter];
          const alt = ((((n.w % 12) + 12) % 12) - natural + 18) % 12 - 6;
          const keyAlt = altered.includes(letter) ? (flat ? -1 : 1) : 0;
          if (alt !== keyAlt) text(c, alt > 0 ? '#' : alt < 0 ? 'b' : 'n', px - 10, py - 3.5, 10, false, 'center');
          noteHead(c, px, py, n.beats >= 1.9);
          const up = step < baseStep + 4, sx = up ? px + 4.3 : px - 4.3;
          const ey = up ? py + 24 : Math.max(py - 24, bottom - 4); /* haste não invade o diagrama */
          line(c, sx, py, sx, ey, 0.9);
          const flags = n.beats < 0.3 ? 2 : n.beats < 0.8 ? 1 : 0;
          for (let f = 0; f < flags; f++) {
            const fy = ey + (up ? -f * 6 : f * 6);
            c.push(`0.9 w ${sx.toFixed(1)} ${fy.toFixed(1)} m ${(sx + 7).toFixed(1)} ${(fy + (up ? -3 : 3)).toFixed(1)} ${(sx + 6).toFixed(1)} ${(fy + (up ? -10 : 10)).toFixed(1)} ${(sx + 1).toFixed(1)} ${(fy + (up ? -13 : 13)).toFixed(1)} c S`);
          }
          if ([0.75, 1.5, 3].some(d => Math.abs(n.beats - d) < 0.05))
            c.push(`${(px + 8.5).toFixed(1)} ${(py + 2).toFixed(1)} m ${(px + 10.2).toFixed(1)} ${(py + 2).toFixed(1)} l 1.7 w S`);
          fingering(c, px, bottom - 9, n);
          text(c, noteName(n.w), px, bottom - 161, 8, true, 'center');
          if (n.lyr) text(c, n.lyr, px, bottom - 173, 7.5, false, 'center');
        });
        x += mw;
        if (m.endBar) line(c, x, bottom, x, bottom + STAFF, 0.8);
      }
      y -= SYS_H;
    }
    const head = [];
    text(head, meta.title || 'Sem título', PW / 2, PH - 52, 19, true, 'center');
    const sub = [meta.credit, 'Partitura transposta para ' + INSNAME[ins] + ' - voz ' + song.voice]
      .filter(Boolean).join('  ·  ');
    text(head, sub, PW / 2, PH - 70, 10.5, false, 'center');
    /* legenda grande da digitação (1ª página), com dois diagramas de
       exemplo no mesmo desenho usado sob as notas */
    const lx = MX, ly = PH - 94;
    text(head, 'Como ler a digitação (embaixo de cada nota):', lx, ly, 11, true, 'left');
    const exTop = ly - 14, exScale = 1.25;
    diagram(head, lx + 34, exTop, ClarinetesMusic.fingering(60), exScale);
    diagram(head, lx + 104, exTop, ClarinetesMusic.fingering(67), exScale);
    text(head, 'Dó (P + esq. 123)', lx + 32, exTop - 110 * exScale - 12, 8, true, 'center');
    text(head, 'Sol (tudo solto)', lx + 108, exTop - 110 * exScale - 12, 8, true, 'center');
    const tx = lx + 150;
    text(head, 'Preto = aperte. Branco = deixe solto.', tx, ly - 26, 9.5, true, 'left');
    text(head, 'Desenho das chaves da versão antiga:', tx, ly - 42, 9.5, false, 'left');
    text(head, 'mão esquerda em cima (1, 2, 3),', tx, ly - 56, 9.5, false, 'left');
    text(head, 'mão direita embaixo (1, 2, 3).', tx, ly - 70, 9.5, false, 'left');
    text(head, 'À esquerda, no alto: Reg (registro) e Pol (polegar).', tx, ly - 86, 9.5, false, 'left');
    text(head, 'À direita, no alto: Lá e Sol#. Embaixo, as chaves', tx, ly - 100, 9.5, false, 'left');
    text(head, 'dos mindinhos (Mi, Fá, Fá#, Lá♭...).', tx, ly - 114, 9.5, false, 'left');
    text(head, 'Embaixo de cada desenho vem escrito, por exemplo:', tx, ly - 132, 9.5, false, 'left');
    text(head, '"esq: P123 / dir: -" (nota Dó; Rg = registro, P = polegar).', tx, ly - 146, 9.5, true, 'left');
    text(head, 'Partitura transposta para ' + INSNAME[ins] + ': leia a nota', lx, ly - 176, 9.5, false, 'left');
    text(head, 'escrita e aperte as chaves pretas do desenho.', lx, ly - 190, 9.5, false, 'left');
    pages[0] = head.concat(pages[0]);
    pages.forEach((c, i) => {
      text(c, 'Clarinetes 3D CCB', MX, 34, 8.5, false, 'left');
      text(c, 'página ' + (i + 1) + ' de ' + pages.length, PW - MX, 34, 8.5, false, 'right');
    });

    const objs = [];
    const addObj = body => { objs.push(body); return objs.length; };
    const font1 = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    const font2 = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
    const pageIds = [];
    for (const c of pages) {
      const stream = c.join('\n');
      const contentId = addObj('<< /Length ' + stream.length + ' >>\nstream\n' + stream + '\nendstream');
      pageIds.push(addObj('<< /Type /Page /Parent PAGES /MediaBox [0 0 ' + PW + ' ' + PH + '] ' +
        '/Resources << /Font << /F1 ' + font1 + ' 0 R /F2 ' + font2 + ' 0 R >> >> /Contents ' + contentId + ' 0 R >>'));
    }
    const pagesId = addObj('<< /Type /Pages /Kids [' + pageIds.map(id => id + ' 0 R').join(' ') + '] /Count ' + pageIds.length + ' >>');
    const catalogId = addObj('<< /Type /Catalog /Pages ' + pagesId + ' 0 R >>');
    for (const id of pageIds) objs[id - 1] = objs[id - 1].replace('PAGES', pagesId + ' 0 R');

    let pdf = '%PDF-1.4\n';
    const offsets = [];
    objs.forEach((body, i) => {
      offsets.push(pdf.length);
      pdf += (i + 1) + ' 0 obj\n' + body + '\nendobj\n';
    });
    const xref = pdf.length;
    pdf += 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n';
    for (const off of offsets) pdf += String(off).padStart(10, '0') + ' 00000 n \n';
    pdf += 'trailer\n<< /Size ' + (objs.length + 1) + ' /Root ' + catalogId + ' 0 R >>\nstartxref\n' + xref + '\n%%EOF';
    const bytes = new Uint8Array(pdf.length);
    for (let i = 0; i < pdf.length; i++) bytes[i] = pdf.charCodeAt(i) & 0xFF;
    return new Blob([bytes], { type: 'application/pdf' });
  }

  window.ClarinetesPdf = { generate };
})();
