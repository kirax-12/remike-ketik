import { useCallback, useEffect, useRef, useState } from 'react';
import { pickSentence } from './lib/sentences';
import { computeScore, type Score } from './lib/scoring';

const DURATION_S = 60;
const HISTORY_KEY = 'ketikcepat.history.v1';
const MAX_HISTORY = 10;

interface HistoryEntry {
  wpm: number;
  accuracy: number;
  correctChars: number;
  totalChars: number;
  at: string; // tanggal ISO
}

type Phase = 'idle' | 'running' | 'done';

function loadHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function App() {
  const [sentence, setSentence] = useState<string>(() => pickSentence());
  const [typed, setTyped] = useState('');
  const [phase, setPhase] = useState<Phase>('idle');
  const [elapsedMs, setElapsedMs] = useState(0);
  const [score, setScore] = useState<Score | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>(loadHistory);
  const [focused, setFocused] = useState(false);

  const startRef = useRef<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const typedRef = useRef('');
  typedRef.current = typed;

  const focusInput = useCallback(() => {
    inputRef.current?.focus();
  }, []);

  const finish = useCallback(
    (finalTyped: string, finalElapsedMs: number) => {
      const result = computeScore(sentence, finalTyped, finalElapsedMs);
      setScore(result);
      setPhase('done');
      setElapsedMs(finalElapsedMs);
      const entry: HistoryEntry = {
        wpm: result.wpm,
        accuracy: result.accuracy,
        correctChars: result.correctChars,
        totalChars: result.totalChars,
        at: new Date().toISOString(),
      };
      setHistory((prev) => {
        const next = [entry, ...prev].slice(0, MAX_HISTORY);
        try {
          localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
        } catch {
          // Penyimpanan penuh/diblokir — riwayat sesi ini saja yang hilang.
        }
        return next;
      });
    },
    [sentence],
  );

  // Timer berjalan: perbarui waktu tempuh, kunci input tepat di 60 detik.
  useEffect(() => {
    if (phase !== 'running') return;
    const id = window.setInterval(() => {
      if (startRef.current === null) return;
      const elapsed = Date.now() - startRef.current;
      if (elapsed >= DURATION_S * 1000) {
        window.clearInterval(id);
        finish(typedRef.current, DURATION_S * 1000);
      } else {
        setElapsedMs(elapsed);
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [phase, finish]);

  const reset = useCallback(
    (newSentence: boolean) => {
      if (newSentence) setSentence((prev) => pickSentence(prev));
      setTyped('');
      setPhase('idle');
      setElapsedMs(0);
      setScore(null);
      startRef.current = null;
      requestAnimationFrame(focusInput);
    },
    [focusInput],
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (phase === 'done') return;
    let value = e.target.value;
    if (value.length > sentence.length) value = value.slice(0, sentence.length);

    if (phase === 'idle' && value.length > 0) {
      startRef.current = Date.now();
      setPhase('running');
    }
    setTyped(value);

    // Kalimat selesai sebelum 60 detik: tes berakhir saat itu juga,
    // WPM dihitung dari waktu tempuh sebenarnya.
    if (value.length === sentence.length && startRef.current !== null) {
      finish(value, Date.now() - startRef.current);
    }
  };

  const secondsLeft = Math.max(0, DURATION_S - Math.floor(elapsedMs / 1000));
  const liveScore =
    phase === 'running' ? computeScore(sentence, typed, Math.max(elapsedMs, 1)) : null;
  const bestWpm = history.reduce((max, h) => Math.max(max, h.wpm), 0);

  return (
    <div className="page">
      <header className="header">
        <h1>
          Ketik<span className="accent">Cepat</span>
        </h1>
        <p className="tagline">Tes kecepatan mengetik Bahasa Indonesia — 60 detik, satu kalimat.</p>
      </header>

      <section className="hud" aria-label="Status tes">
        <div className="hud-item">
          <span className="hud-label">Sisa waktu</span>
          <span className={`hud-value ${phase === 'running' && secondsLeft <= 10 ? 'warn' : ''}`}>
            {secondsLeft} dtk
          </span>
        </div>
        <div className="hud-item">
          <span className="hud-label">WPM langsung</span>
          <span className="hud-value">{liveScore ? liveScore.wpm : (score?.wpm ?? 0)}</span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Akurasi</span>
          <span className="hud-value">
            {liveScore ? `${liveScore.accuracy}%` : score ? `${score.accuracy}%` : '—'}
          </span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Rekor saya</span>
          <span className="hud-value">{bestWpm > 0 ? `${bestWpm} WPM` : '—'}</span>
        </div>
      </section>

      <section
        className={`typebox ${focused && phase !== 'done' ? 'focused' : ''}`}
        onClick={focusInput}
        aria-label="Area mengetik"
      >
        <p className="sentence" aria-hidden="true">
          {sentence.split('').map((ch, i) => {
            let cls = 'char';
            if (i < typed.length) cls += typed[i] === ch ? ' ok' : ' bad';
            else if (i === typed.length && phase !== 'done') cls += ' current';
            return (
              <span key={i} className={cls}>
                {ch}
              </span>
            );
          })}
        </p>
        {phase !== 'done' && !focused && (
          <p className="hint">Klik di sini, lalu mulai mengetik. Waktu berjalan sejak ketikan pertama.</p>
        )}
        <input
          ref={inputRef}
          className="capture"
          value={typed}
          onChange={handleChange}
          onPaste={(e) => e.preventDefault()}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          disabled={phase === 'done'}
          autoFocus
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          aria-label="Ketik kalimat di atas di sini"
        />
      </section>

      <p className="rule">
        Aturan penilaian: persis per karakter — huruf besar/kecil dan tanda baca ikut dinilai.
        Menempel teks (paste) dimatikan. Backspace boleh dipakai untuk memperbaiki.
      </p>

      <div className="actions">
        <button type="button" className="btn" onClick={() => reset(false)}>
          Ulangi kalimat ini
        </button>
        <button type="button" className="btn primary" onClick={() => reset(true)}>
          Kalimat baru
        </button>
      </div>

      {phase === 'done' && score && (
        <section className="results" aria-label="Hasil tes">
          <div className="big-wpm">
            <span className="big-number">{score.wpm}</span>
            <span className="big-unit">WPM</span>
          </div>
          <dl className="result-grid">
            <div>
              <dt>Akurasi</dt>
              <dd>{score.accuracy}%</dd>
            </div>
            <div>
              <dt>Karakter benar</dt>
              <dd>{score.correctChars}</dd>
            </div>
            <div>
              <dt>Karakter salah</dt>
              <dd>{score.incorrectChars}</dd>
            </div>
            <div>
              <dt>Total diketik</dt>
              <dd>{score.totalChars}</dd>
            </div>
            <div>
              <dt>Waktu tempuh</dt>
              <dd>{(score.elapsedMs / 1000).toFixed(1)} dtk</dd>
            </div>
          </dl>
          {score.wpm >= bestWpm && score.wpm > 0 && (
            <p className="new-record">Ini rekor terbaikmu sejauh ini.</p>
          )}
        </section>
      )}

      <section className="history" aria-label="Riwayat hasil">
        <h2>Riwayat hasil tes</h2>
        {history.length === 0 ? (
          <p className="empty">Belum ada hasil. Selesaikan satu tes untuk mulai mencatat rekor.</p>
        ) : (
          <ul>
            {history.map((h, i) => (
              <li key={`${h.at}-${i}`} className={h.wpm === bestWpm && bestWpm > 0 ? 'best' : ''}>
                <span className="h-wpm">{h.wpm} WPM</span>
                <span className="h-meta">
                  akurasi {h.accuracy}% · {h.correctChars}/{h.totalChars} karakter
                </span>
                <span className="h-date">{formatDate(h.at)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <footer className="footer">
        <p>
          Dibuat oleh <strong>Remike Dev (Wiranata Sutoyo)</strong> — bagian dari portofolio
          pengembangan web.
        </p>
      </footer>
    </div>
  );
}
