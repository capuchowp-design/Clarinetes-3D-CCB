/* Auditoria musical do Clarinetes 3D CCB: 480 hinos × 4 vozes ×
   4 instrumentos. Confere, para cada combinação, a oitava escolhida
   (regra de iniciante: nota escrita entre 52 e 84, sem superagudo),
   a digitação de cada nota, nenhuma nota cortada/clampada e o
   esticamento das gravações reais (a mais grave é Ré3/50; abaixo
   disso entra a fundamental sintetizada misturada).
   Uso: node tools/auditoria.mjs */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
globalThis.window = globalThis;
for (const f of ['js/xml.js', 'js/mxl.js', 'js/music.js'])
  eval(fs.readFileSync(path.join(root, f), 'utf8'));

const { INS, VOICES, BASE, MIN_WRITTEN, MAX_WRITTEN,
        chooseOctave, foldWritten, fingering } = globalThis.ClarinetesMusic;
const catalog = JSON.parse(fs.readFileSync(path.join(root, 'hinos/index.json'), 'utf8'));
const SAMPLES = JSON.parse(fs.readFileSync(
  path.join(root, 'samples/clarinete/index.json'), 'utf8')).notas.map(n => n.midi);
const stretch = m => Math.min(...SAMPLES.map(x => Math.abs(m - x)));

const stats = {};
let combos = 0, notas = 0, fora = 0, semDigitacao = 0, dobradas = 0,
    combosDobradas = 0, ajustadas = 0;
const especiais = [];

for (const h of catalog) {
  const buf = fs.readFileSync(path.join(root, 'hinos', h.file));
  const sc = DH.mxl.parseScore(DH.xml.loadMusicXML(
    buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength)));
  const lines = DH.mxl.extractVoices(sc);
  for (const [voice, key] of Object.entries(VOICES)) {
    const ps = lines[key].map(n => n.p);
    if (!ps.length) { especiais.push(`hino ${h.n}: voz ${voice} vazia`); continue; }
    for (const ins of Object.keys(INS)) {
      combos++;
      const I = INS[ins];
      const sel = chooseOctave(ps, ins, 0, voice);
      const k = ins + '|' + voice;
      const st = stats[k] = stats[k] || { combos: 0, oct: {}, lo: 999, hi: 0,
        somLo: 999, somHi: 0, dobradas: 0, stretchMax: 0, abaixo50: 0 };
      st.combos++;
      st.oct[sel.shift] = (st.oct[sel.shift] || 0) + 1;
      if (sel.shift !== BASE[ins][voice]) ajustadas++;
      let dobrou = 0;
      for (const p of ps) {
        notas++;
        const wRaw = p + sel.shift + I.tr;
        const w = foldWritten(wRaw);
        if (w !== wRaw) { dobradas++; dobrou++; st.dobradas++; }
        if (w < MIN_WRITTEN || w > MAX_WRITTEN) {
          fora++;
          if (especiais.length < 20) especiais.push(`hino ${h.n} ${ins}/${voice}: nota escrita ${w} fora da faixa`);
        }
        if (!fingering(w).length && w !== 67) {  /* 67 = Sol solto, sem chave */
          semDigitacao++;
          if (especiais.length < 20) especiais.push(`hino ${h.n} ${ins}/${voice}: nota escrita ${w} sem digitação`);
        }
        const som = w - I.tr;
        st.lo = Math.min(st.lo, w); st.hi = Math.max(st.hi, w);
        st.somLo = Math.min(st.somLo, som); st.somHi = Math.max(st.somHi, som);
        st.stretchMax = Math.max(st.stretchMax, stretch(som));
        if (som < 50) st.abaixo50++;
      }
      if (dobrou) {
        combosDobradas++;
        if (especiais.length < 20)
          especiais.push(`hino ${h.n} ${ins}/${voice}: ${dobrou} nota(s) extrema(s) dobrada(s) de oitava`);
      }
    }
  }
}

console.log(`Combinações: ${combos} (480 hinos × 4 vozes × 4 instrumentos)`);
console.log(`Notas conferidas: ${notas}`);
console.log(`Fora da faixa confortável (${MIN_WRITTEN}–${MAX_WRITTEN} escrito): ${fora} · sem digitação: ${semDigitacao}`);
console.log(`Oitava ajustada além da base do modelo: ${ajustadas} combinações`);
console.log(`Notas extremas dobradas de oitava: ${dobradas} em ${combosDobradas} combinações`);
for (const [k, st] of Object.entries(stats))
  console.log(`${k.padEnd(24)} escrito ${st.lo}–${st.hi} · soando ${st.somLo}–${st.somHi} · oitavas ${JSON.stringify(st.oct)} · dobradas ${st.dobradas} · esticamento máx. ${st.stretchMax} semitom(ns) · notas abaixo da gravação mais grave: ${st.abaixo50}`);
if (especiais.length) { console.log('Casos especiais:'); for (const e of especiais) console.log(' -', e); }
process.exit(fora || semDigitacao ? 1 : 0);
