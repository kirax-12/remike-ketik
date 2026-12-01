// Cek hitungan WPM KetikCepat — jalankan dengan:
//   npx tsc --ignoreConfig src/lib/scoring.ts scripts/check-scoring.ts --outDir /tmp/ketik-check --module commonjs --target es2022
//   node /tmp/ketik-check/scripts/check-scoring.js
import { computeWpm, computeScore, countCorrect } from '../src/lib/scoring';

let failures = 0;

function expect(label: string, actual: number, expected: number) {
  const ok = actual === expected;
  if (!ok) failures++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}: dapat ${actual}, harusnya ${expected}`);
}

// Kasus wajib: 250 karakter benar dalam 60 detik = 50 WPM.
expect('250 benar / 60 dtk', computeWpm(250, 60000), 50);
// Kasus wajib: 125 karakter benar dalam 30 detik = 50 WPM.
expect('125 benar / 30 dtk', computeWpm(125, 30000), 50);
// Kasus tambahan: 300 benar dalam 60 detik = 60 WPM.
expect('300 benar / 60 dtk', computeWpm(300, 60000), 60);
// Nol karakter / nol waktu tidak boleh menghasilkan NaN atau angka aneh.
expect('0 benar / 60 dtk', computeWpm(0, 60000), 0);
expect('100 benar / 0 dtk', computeWpm(100, 0), 0);

// Penilaian per karakter persis (peka huruf besar/kecil).
expect('countCorrect sama persis', countCorrect('Halo, Dunia.', 'Halo, Dunia.'), 12);
expect('countCorrect beda kapital', countCorrect('Halo', 'halo'), 3);

// Skor lengkap: 5 dari 10 karakter benar dalam 60 detik -> 1 WPM, akurasi 50%.
const s = computeScore('abcdefghij', 'abcde12345', 60000);
expect('computeScore wpm', s.wpm, 1);
expect('computeScore akurasi', s.accuracy, 50);
expect('computeScore salah', s.incorrectChars, 5);

if (failures > 0) {
  throw new Error(`${failures} cek GAGAL`);
}
console.log('\nSemua cek lulus.');
