// Logika penilaian KetikCepat.
//
// Aturan: penilaian persis per karakter, termasuk huruf besar/kecil dan
// tanda baca. Satu "kata" standar = 5 karakter benar.
//
//   WPM = (karakter benar / 5) / menit berlalu
//
// Akurasi = karakter benar / total karakter yang diketik * 100%.

export interface Score {
  wpm: number;
  accuracy: number;
  correctChars: number;
  incorrectChars: number;
  totalChars: number;
  elapsedMs: number;
}

/** Hitung berapa karakter yang diketik persis sama dengan target. */
export function countCorrect(target: string, typed: string): number {
  let correct = 0;
  const limit = Math.min(target.length, typed.length);
  for (let i = 0; i < limit; i++) {
    if (typed[i] === target[i]) correct++;
  }
  return correct;
}

/** WPM dari jumlah karakter benar dan waktu tempuh dalam milidetik. */
export function computeWpm(correctChars: number, elapsedMs: number): number {
  if (elapsedMs <= 0 || correctChars <= 0) return 0;
  const minutes = elapsedMs / 60000;
  return Math.round(correctChars / 5 / minutes);
}

export function computeScore(target: string, typed: string, elapsedMs: number): Score {
  const correctChars = countCorrect(target, typed);
  const totalChars = typed.length;
  const incorrectChars = totalChars - correctChars;
  const accuracy = totalChars === 0 ? 0 : Math.round((correctChars / totalChars) * 1000) / 10;
  return {
    wpm: computeWpm(correctChars, elapsedMs),
    accuracy,
    correctChars,
    incorrectChars,
    totalChars,
    elapsedMs,
  };
}
