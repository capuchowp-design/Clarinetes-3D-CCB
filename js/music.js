/* Clarinetes 3D CCB — regras musicais puras (sem DOM): transposição,
   oitava confortável para iniciante e digitação Boehm.
   Compartilhado entre aplicativo, PDF e tools/auditoria.mjs.
   Instrumentos, transposições e tabela de digitação exatamente como no
   modelo HTML de W: clarinete Si♭ (+2), clarone alto Mi♭ (+9), clarone
   baixo Si♭ (+14) e clarone contrabaixo Si♭ (+26) no escrito.
   Escrito = som real + transposição. Nenhuma nota é cortada/clampada
   (o modelo clampava em 52–88): a oitava de execução é escolhida por
   hino/voz/instrumento para a nota ESCRITA caber em 52–84 (Mi grave
   escrito ao Dó agudo do registro clarino, sem superagudo de altíssimo);
   nota extrema que não couber em oitava nenhuma dobra de oitava, com
   registro — nunca muda de altura em silêncio. */
(function (G) {
  'use strict';
  const INS = {
    clarinete:   { n: 'CLARINETE SI♭',       label: 'Clarinete Si♭',       r: .88,  tr: 2,  fifths: 2, oct: 0,   low: false, bright: 1 },
    alto:        { n: 'CLARONE ALTO',        label: 'Clarone alto Mi♭',    r: .98,  tr: 9,  fifths: 3, oct: 0,   low: true,  bright: .75 },
    baixo:       { n: 'CLARONE BAIXO',       label: 'Clarone baixo Si♭',   r: 1.08, tr: 14, fifths: 2, oct: -12, low: true,  bright: .55 },
    contrabaixo: { n: 'CLARONE CONTRABAIXO', label: 'Clarone contrabaixo Si♭', r: 1.22, tr: 26, fifths: 2, oct: -24, low: true, bright: .4 }
  };
  const VOICES = { soprano: 'S', contralto: 'A', tenor: 'T', baixo: 'B' };
  /* Oitava base (deslocamento do som real) por instrumento/voz, como no
     modelo dela: soprano/contralto usam a oitava do instrumento, tenor e
     baixo sobem em direção ao registro do instrumento. */
  const BASE = {};
  for (const [ins, I] of Object.entries(INS))
    BASE[ins] = { soprano: I.oct, contralto: I.oct,
      tenor: Math.min(0, I.oct + 12), baixo: Math.min(0, I.oct + 24) };
  const MIN_WRITTEN = 52;  // Mi3 escrito, nota mais grave da digitação
  const MAX_WRITTEN = 84;  // Dó6 escrito, teto confortável (sem altíssimo)

  /* Oitava de execução: parte da base do modelo e ajusta de 12 em 12 para
     a faixa escrita inteira caber em [52, 84]; entre as que cabem, a mais
     perto da base. Se nenhuma couber inteira, a que deixa menos notas
     fora (só essas dobram de oitava, via foldWritten). */
  function chooseOctave(pitches, ins, transpose, voice) {
    const I = INS[ins], t = I.tr + (transpose || 0), base = BASE[ins][voice] || 0;
    let best = null;
    for (let s = base - 36; s <= base + 36; s += 12) {
      const out = pitches.filter(p => p + t + s < MIN_WRITTEN || p + t + s > MAX_WRITTEN).length;
      if (!best || out < best.out || (out === best.out && Math.abs(s - base) < Math.abs(best.shift - base)))
        best = { shift: s, out };
    }
    return best;
  }
  function foldWritten(w) {
    let f = w;
    while (f < MIN_WRITTEN) f += 12;
    while (f > MAX_WRITTEN) f -= 12;
    return f;
  }

  /* Armadura da parte escrita: Si♭ soma 2 quintas, Mi♭ soma 3; transpor o
     tom soma as quintas do intervalo; normaliza para -6..6. */
  const FIFTHS_BY_SEMITONE = [0, -5, 2, -3, 4, -1, 6, 1, -4, 3, -2, 5];
  function writtenFifths(concertFifths, ins, transpose) {
    let f = concertFifths + INS[ins].fifths +
      FIFTHS_BY_SEMITONE[((transpose || 0) % 12 + 12) % 12];
    while (f > 6) f -= 12;
    while (f < -6) f += 12;
    return f;
  }

  /* Nota escrita (MIDI) -> chaves apertadas. Tabela Boehm exatamente como
     no modelo: registro grave (chalumeau) 52–70, clarino = grave + 19
     semitons com a chave de registro (o clarinete sobe uma duodécima),
     até o teto confortável 84. Os ids são os das chaves 3D do modelo. */
  function fingering(w) {
    const L = ['T', 'L1', 'L2', 'L3'], A = [...L, 'R1', 'R2', 'R3'];
    const low = {
      52: [...A, 'rE'], 53: [...A, 'rF'], 54: [...A, 'rFs'], 55: A,
      56: [...A, 'rAb'], 57: [...L, 'R1', 'R2'], 58: [...L, 'R1'],
      59: [...L, 'R2'], 60: L, 61: [...L, 'Cs'], 62: ['T', 'L1', 'L2'],
      63: ['T', 'L1', 'L2', 's1'], 64: ['T', 'L1'], 65: ['T'],
      66: ['L1'], 67: [], 68: ['Gs'], 69: ['A'], 70: ['A', 'oct']
    };
    if (w <= 70) return low[w] || [];
    if (w <= 89) return ['oct', ...(low[w - 19] || [])];
    return [];
  }
  /* Rótulos em português para o PDF e legendas. */
  const KEY_LABEL = {
    oct: 'Registro', T: 'Polegar', L1: '1', L2: '2', L3: '3',
    R1: '1', R2: '2', R3: '3', A: 'Lá', Gs: 'Sol#', Cs: 'Dó#',
    s1: 'Mi♭', s2: 'Si♭', s3: 'Fá#', s4: 'Si',
    lE: 'mi', lF: 'fá', rE: 'Mi', rF: 'Fá', rFs: 'Fá#', rAb: 'Lá♭'
  };
  const PT = ['Dó', 'Dó♯', 'Ré', 'Mi♭', 'Mi', 'Fá', 'Fá♯', 'Sol', 'Sol♯', 'Lá', 'Si♭', 'Si'];
  function noteName(w, flat) {
    const n = PT[((w % 12) + 12) % 12];
    return flat ? ({ 'Dó♯': 'Ré♭', 'Fá♯': 'Sol♭', 'Sol♯': 'Lá♭' })[n] || n : n;
  }

  G.ClarinetesMusic = { INS, VOICES, BASE, MIN_WRITTEN, MAX_WRITTEN,
    chooseOctave, foldWritten, writtenFifths, fingering, KEY_LABEL, noteName };
})(typeof window !== 'undefined' ? window : globalThis);
