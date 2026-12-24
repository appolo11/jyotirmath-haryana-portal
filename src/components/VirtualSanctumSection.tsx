import { FormEvent, useEffect, useRef, useState } from 'react';
import { AARTI_SCHEDULE } from '../data/templeData';

interface VirtualSanctumSectionProps {
  diyaCount: number;
  onLightDiya: (name: string) => void;
}

interface Petal {
  id: number;
  emoji: string;
  leftPct: number;
  delaySec: number;
}

export function VirtualSanctumSection({ diyaCount, onLightDiya }: VirtualSanctumSectionProps) {
  const audioCtxRef = useRef<AudioContext | null>(null);
  const omOscRef = useRef<OscillatorNode | null>(null);
  const omGainRef = useRef<GainNode | null>(null);
  const petalIdRef = useRef(0);

  const [omActive, setOmActive] = useState(false);
  const [feedback, setFeedback] = useState('नीचे दिए गए बटनों से पावन अर्चना करें (Web Audio सक्रिय)');
  const [petals, setPetals] = useState<Petal[]>([]);
  const [sankalpName, setSankalpName] = useState('');
  const [sankalpPrayer, setSankalpPrayer] = useState('');

  useEffect(() => {
    return () => {
      if (omOscRef.current) {
        try {
          omOscRef.current.stop();
        } catch {
          // ignore
        }
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const getAudioCtx = () => {
    if (!audioCtxRef.current) {
      const AudioCtor =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      audioCtxRef.current = new AudioCtor();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  };

  const playBell = () => {
    setFeedback('🔔 पावन मंदिर घंटा नाद अर्पित हुआ');
    try {
      const c = getAudioCtx();
      const now = c.currentTime;
      [880, 1320, 1760, 2640].forEach((f, i) => {
        const o = c.createOscillator();
        const g = c.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f, now);
        g.gain.setValueAtTime(0.16 / (i + 1), now);
        g.gain.exponentialRampToValueAtTime(0.0008, now + 2.0);
        o.connect(g).connect(c.destination);
        o.start(now);
        o.stop(now + 2.05);
      });
    } catch {
      // audio unavailable
    }
  };

  const playShankh = () => {
    setFeedback('🐚 मंगलमय शंखनाद गूंज उठा');
    try {
      const c = getAudioCtx();
      const now = c.currentTime;
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(320, now);
      o.frequency.linearRampToValueAtTime(415, now + 0.55);
      o.frequency.linearRampToValueAtTime(395, now + 1.9);
      g.gain.setValueAtTime(0.01, now);
      g.gain.linearRampToValueAtTime(0.2, now + 0.4);
      g.gain.exponentialRampToValueAtTime(0.001, now + 2.1);
      o.connect(g).connect(c.destination);
      o.start(now);
      o.stop(now + 2.15);
    } catch {
      // audio unavailable
    }
  };

  const toggleOmDrone = () => {
    try {
      const c = getAudioCtx();
      if (omOscRef.current && omGainRef.current) {
        omGainRef.current.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.4);
        omOscRef.current.stop(c.currentTime + 0.45);
        omOscRef.current = null;
        omGainRef.current = null;
        setOmActive(false);
        return;
      }
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(136.1, c.currentTime);
      gain.gain.setValueAtTime(0.001, c.currentTime);
      gain.gain.linearRampToValueAtTime(0.12, c.currentTime + 0.6);
      osc.connect(gain).connect(c.destination);
      osc.start();
      omOscRef.current = osc;
      omGainRef.current = gain;
      setOmActive(true);
      setFeedback('ॐ पावन प्रणव नाद (136.1 Hz) सक्रिय है');
    } catch {
      // audio unavailable
    }
  };

  const triggerPushpanjali = () => {
    setFeedback('🌸 श्रीहरि के चरणों में पुष्पांजलि अर्पित हुई');
    const flowers = ['🌼', '🌹', '🌸', '🏵️'];
    const batch: Petal[] = Array.from({ length: 18 }, (_, i) => ({
      id: ++petalIdRef.current,
      emoji: flowers[i % flowers.length],
      leftPct: 6 + Math.random() * 88,
      delaySec: Math.random() * 0.6,
    }));
    setPetals((prev) => [...prev, ...batch]);
    const batchIds = new Set(batch.map((p) => p.id));
    window.setTimeout(() => {
      setPetals((prev) => prev.filter((p) => !batchIds.has(p.id)));
    }, 3100);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = sankalpName.trim();
    if (!trimmed) return;
    onLightDiya(trimmed);
    playBell();
    triggerPushpanjali();
    setFeedback(`🪔 ${trimmed} जी का पावन दीपक प्रज्वलित हुआ! श्रीहरि कृपा करें।`);
    setSankalpName('');
    setSankalpPrayer('');
  };

  return (
    <section id="virtual-darshan" className="jsh-section jsh-section-sand">
      <div className="jsh-container">
        <div className="jsh-section-header">
          <span className="jsh-pill-badge">🪔 VIRTUAL SANCTUM &amp; WEB AUDIO AARTI</span>
          <h2 className="jsh-section-title">
            दिव्य दर्शन, <span>पुष्पांजलि एवं महाआरती सेवा</span>
          </h2>
          <p className="jsh-section-sub">
            घर बैठे भगवान श्रीहरि एवं पूज्यपाद शंकराचार्य जी के पावन सान्निध्य का अनुभव करें। दीपक प्रज्वलित करें, पुष्प अर्पित करें एवं पावन घंटा-शंख नाद करें।
          </p>
        </div>

        <div className="jsh-grid-2">
          {/* Left: Live Garbhagriha Stage & Ashirvachan */}
          <div className="jsh-card flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-center mb-3.5">
                <span className="bg-[#FEE2E2] text-[#B91C1C] px-3 py-1 rounded-full text-[11px] font-extrabold">
                  ● OFFICIAL DARSHAN STREAM
                </span>
                <span className="text-[12px] font-bold text-[var(--ink-muted)]">
                  👥 1,248+ श्रद्धालु दर्शन कर रहे हैं
                </span>
              </div>

              <div className="jsh-sanctum-stage">
                <div className="absolute top-3 flex gap-[140px] text-[26px]">
                  <span className="jsh-bell-sway">🔔</span>
                  <span className="jsh-bell-sway [animation-delay:0.6s]">🔔</span>
                </div>
                <div className="jsh-smoke-wisp left-[46%]" />
                <div className="jsh-smoke-wisp left-[53%] [animation-delay:1.4s]" />
                <svg width="130" height="130" viewBox="0 0 140 140" fill="none">
                  <circle cx="70" cy="70" r="62" stroke="#EBC97E" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.6" />
                  <path d="M70 16L88 46H52L70 16Z" fill="#EBC97E" />
                  <path d="M44 50H96L104 66H36L44 50Z" fill="#C88A2E" />
                  <rect x="44" y="68" width="52" height="48" rx="4" fill="#B84718" stroke="#EBC97E" strokeWidth="2" />
                  <path d="M58 116V88C58 81 63 76 70 76C77 76 82 81 82 88V116H58Z" fill="#240B06" stroke="#EBC97E" strokeWidth="1.5" />
                  <text x="70" y="102" textAnchor="middle" fill="#FFE09E" fontSize="18">
                    ॐ
                  </text>
                </svg>
                <div className="font-extrabold text-[var(--gold-light)] mt-1.5">
                  ॐ नमो भगवते वासुदेवाय
                </div>
                <div className="text-[12px] opacity-85">
                  पंचदेव श्रीराम मंदिर गर्भगृह, हिसार (सरसाना)
                </div>
              </div>

              <blockquote className="mt-[18px] px-4 py-3.5 bg-[var(--sand)] border-l-4 border-[var(--saffron)] rounded-xl">
                <div className="text-[12px] font-extrabold text-[var(--saffron)] mb-1">
                  पूज्यपाद जगद्गुरु शंकराचार्य जी का आशीर्वचन
                </div>
                <p className="text-[13.5px] italic text-[var(--maroon)] m-0">
                  “भगवान श्रीहरि के 24 अवतारों का यह पावन परिक्रमा प्रकल्प हरियाणा की धरा को आध्यात्मिक ऊर्जा से अभिसिंचित करेगा। प्रत्येक भक्त इस महायज्ञ में सहभागी बनें।”
                </p>
                <div className="text-right text-[12px] font-bold text-[var(--ink-muted)] mt-1.5">
                  — स्वामीश्री अविमुक्तेश्वरानन्दः सरस्वती जी महाराज
                </div>
              </blockquote>
            </div>

            <div className="jsh-schedule-grid">
              {AARTI_SCHEDULE.map((item) => (
                <div key={item.label} className="jsh-schedule-item">
                  <div className="text-[11px] text-[var(--ink-muted)]">{item.label}</div>
                  <div className="text-[12px] font-extrabold text-[var(--saffron)]">{item.time}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Interactive Altar with Web Audio Synthesis */}
          <div className="jsh-card flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-center mb-3.5">
                <span className="text-[12px] font-extrabold text-[var(--saffron)] tracking-[0.05em]">
                  VIRTUAL SANCTUM ALTAR
                </span>
                <span className="text-[13px] font-bold">
                  प्रज्वलित दीप:{' '}
                  <strong className="text-[var(--saffron)]">
                    {diyaCount.toLocaleString('en-IN')}
                  </strong>
                </span>
              </div>

              <div className="relative h-[210px] rounded-2xl bg-[linear-gradient(180deg,var(--ivory),var(--sand))] border border-[rgba(200,138,46,0.4)] overflow-hidden flex flex-col items-center justify-center p-3">
                {petals.map((p) => (
                  <span
                    key={p.id}
                    className="jsh-petal"
                    style={{ left: `${p.leftPct}%`, animationDelay: `${p.delaySec}s` }}
                  >
                    {p.emoji}
                  </span>
                ))}
                <svg width="96" height="96" viewBox="0 0 100 100" fill="none">
                  <g className="jsh-flame-flicker">
                    <path
                      d="M50 14C50 14 63 32 63 43C63 50.2 57.2 56 50 56C42.8 56 37 50.2 37 43C37 32 50 14 50 14Z"
                      fill="#F59E0B"
                    />
                    <path
                      d="M50 26C50 26 57 37 57 43C57 46.9 53.9 50 50 50C46.1 50 43 46.9 43 43C43 37 50 26 50 26Z"
                      fill="#FEF08A"
                    />
                  </g>
                  <path
                    d="M20 56H80C78 72 66 80 50 80C34 80 22 72 20 56Z"
                    fill="#B84718"
                    stroke="#C88A2E"
                    strokeWidth="2"
                  />
                </svg>
                <div className="text-[13px] font-bold text-[var(--maroon)] mt-1.5 text-center">
                  {feedback}
                </div>
              </div>

              <div className="jsh-aarti-controls">
                <button type="button" className="jsh-aarti-btn" onClick={playBell}>
                  🔔
                  <br />
                  घंटी बजाएँ
                </button>
                <button type="button" className="jsh-aarti-btn" onClick={playShankh}>
                  🐚
                  <br />
                  शंखनाद
                </button>
                <button type="button" className="jsh-aarti-btn" onClick={triggerPushpanjali}>
                  🌸
                  <br />
                  पुष्पांजलि
                </button>
                <button
                  type="button"
                  className={`jsh-aarti-btn ${omActive ? 'active' : ''}`}
                  onClick={toggleOmDrone}
                >
                  ॐ
                  <br />
                  {omActive ? 'ॐ नाद (On)' : 'ॐ नाद (Off)'}
                </button>
              </div>
            </div>

            <form
              onSubmit={handleSubmit}
              className="mt-[18px] pt-4 border-t border-[rgba(200,138,46,0.25)]"
            >
              <div className="jsh-form-grid mt-0">
                <div className="jsh-field">
                  <input
                    type="text"
                    required
                    value={sankalpName}
                    onChange={(e) => setSankalpName(e.target.value)}
                    placeholder="आपका नाम (Your Name)"
                  />
                </div>
                <div className="jsh-field">
                  <input
                    type="text"
                    value={sankalpPrayer}
                    onChange={(e) => setSankalpPrayer(e.target.value)}
                    placeholder="आपकी प्रार्थना / संकल्प"
                  />
                </div>
              </div>
              <button type="submit" className="jsh-btn jsh-btn-primary w-full mt-3">
                🪔 दीपक प्रज्वलित करें एवं आशीर्वाद प्राप्त करें
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
