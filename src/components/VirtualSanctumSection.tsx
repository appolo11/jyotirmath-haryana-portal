import { FormEvent, useEffect, useRef, useState } from 'react';
import { Bell, Flower2, Volume2, VolumeX } from 'lucide-react';
import { AARTI_SCHEDULE, MEDIA } from '../data/templeData';

interface VirtualSanctumSectionProps {
  diyaCount: number;
  onLightDiya: (name: string, prayer: string) => Promise<void>;
}

interface Petal {
  id: number;
  leftPct: number;
  delaySec: number;
  tone: string;
}

export function VirtualSanctumSection({ diyaCount, onLightDiya }: VirtualSanctumSectionProps) {
  const audioCtxRef = useRef<AudioContext | null>(null);
  const omOscRef = useRef<OscillatorNode | null>(null);
  const omGainRef = useRef<GainNode | null>(null);
  const petalIdRef = useRef(0);

  const [omActive, setOmActive] = useState(false);
  const [feedback, setFeedback] = useState('वेब ऑडियो के माध्यम से घंटा, शंख या ॐ नाद अर्पित करें।');
  const [petals, setPetals] = useState<Petal[]>([]);
  const [sankalpName, setSankalpName] = useState('');
  const [sankalpPrayer, setSankalpPrayer] = useState('');
  const [savingDiya, setSavingDiya] = useState(false);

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
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      audioCtxRef.current = new AudioCtor();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  };

  const playBell = () => {
    setFeedback('पावन मंदिर घंटा नाद अर्पित हुआ।');
    try {
      const c = getAudioCtx();
      const now = c.currentTime;
      [880, 1320, 1760, 2640].forEach((f, i) => {
        const o = c.createOscillator();
        const g = c.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f, now);
        g.gain.setValueAtTime(0.15 / (i + 1), now);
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
    setFeedback('मंगलमय शंखनाद संपन्न हुआ।');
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
      g.gain.linearRampToValueAtTime(0.18, now + 0.4);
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
        setFeedback('प्रणव ॐ नाद बंद किया गया।');
        return;
      }
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(136.1, c.currentTime);
      gain.gain.setValueAtTime(0.001, c.currentTime);
      gain.gain.linearRampToValueAtTime(0.11, c.currentTime + 0.6);
      osc.connect(gain).connect(c.destination);
      osc.start();
      omOscRef.current = osc;
      omGainRef.current = gain;
      setOmActive(true);
      setFeedback('ॐ प्रणव नाद (136.1 Hz) सक्रिय है।');
    } catch {
      // audio unavailable
    }
  };

  const triggerPushpanjali = () => {
    setFeedback('श्रीहरि के चरणों में पुष्पांजलि अर्पित हुई।');
    const tones = ['#D97706', '#EA580C', '#B45309', '#DC2626'];
    const batch: Petal[] = Array.from({ length: 16 }, (_, i) => ({
      id: ++petalIdRef.current,
      leftPct: 6 + Math.random() * 88,
      delaySec: Math.random() * 0.5,
      tone: tones[i % tones.length],
    }));
    setPetals((prev) => [...prev, ...batch]);
    const ids = new Set(batch.map((p) => p.id));
    window.setTimeout(() => {
      setPetals((prev) => prev.filter((p) => !ids.has(p.id)));
    }, 3000);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const name = sankalpName.trim();
    if (!name || savingDiya) return;
    setSavingDiya(true);
    try {
      await onLightDiya(name, sankalpPrayer.trim());
      playBell();
      triggerPushpanjali();
      setFeedback(`${name} जी का पावन दीपक प्रज्वलित कर सुरक्षित किया गया।`);
      setSankalpName('');
      setSankalpPrayer('');
    } finally {
      setSavingDiya(false);
    }
  };

  return (
    <section id="virtual-darshan" className="py-20 bg-[#F3EFE7]/72 border-y border-[#E5DEC9]">
      <div className="max-w-6xl mx-auto px-5 md:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs tracking-[0.14em] uppercase text-[#78350F] font-medium mb-2">
            Virtual Sanctum · Original Darshan Video & Daily Aarti
          </p>
          <h2 className="text-3xl md:text-4xl font-semibold text-[#1C1917]">
            दिव्य दर्शन, दीपदान एवं आरती सेवा
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          <div className="flex flex-col justify-between bg-white border border-[#E5DEC9] rounded-lg overflow-hidden">
            <div className="relative aspect-[4/3] bg-black">
              <video
                src={MEDIA.darshanVideo}
                poster={MEDIA.frontMain}
                controls
                playsInline
                preload="metadata"
                className="w-full h-full object-cover"
              >
                आपका ब्राउज़र वीडियो सपोर्ट नहीं करता।
              </video>
            </div>

            <div className="p-6">
              <p className="text-sm italic text-[#1C1917] leading-relaxed border-y border-[#E5DEC9] py-4">
                “भगवान श्रीहरि के 24 अवतारों का यह पावन परिक्रमा प्रकल्प हरियाणा की धरा को आध्यात्मिक ऊर्जा से अभिसिंचित करेगा।”
                <span className="block not-italic text-xs text-[#57534E] mt-2">
                  — जगद्गुरु शंकराचार्य स्वामी अविमुक्तेश्वरानन्द सरस्वती जी महाराज
                </span>
              </p>

              <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-5">
                {AARTI_SCHEDULE.map((item) => (
                  <div key={item.label}>
                    <dt className="text-xs text-[#57534E]">{item.label}</dt>
                    <dd className="text-sm font-mono-tabular font-semibold text-[#1C1917] mt-0.5">
                      {item.time}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div className="bg-white border border-[#E5DEC9] rounded-lg p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs text-[#57534E] pb-4 border-b border-[#E5DEC9]">
                <span>Interactive Altar</span>
                <span className="font-mono-tabular text-[#1C1917]">
                  प्रज्वलित दीप: {diyaCount.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="relative h-[220px] mt-5 rounded-md bg-[#FBF9F5] border border-[#E5DEC9] overflow-hidden flex flex-col items-center justify-center px-4">
                {petals.map((p) => (
                  <span
                    key={p.id}
                    className="petal-drop w-2.5 h-3.5 rounded-full opacity-90"
                    style={{
                      left: `${p.leftPct}%`,
                      animationDelay: `${p.delaySec}s`,
                      backgroundColor: p.tone,
                    }}
                  />
                ))}
                <svg width="84" height="84" viewBox="0 0 100 100" fill="none" aria-hidden="true">
                  <g className="flame-soft">
                    <path
                      d="M50 14C50 14 63 32 63 43C63 50.2 57.2 56 50 56C42.8 56 37 50.2 37 43C37 32 50 14 50 14Z"
                      fill="#D97706"
                    />
                    <path
                      d="M50 26C50 26 57 37 57 43C57 46.9 53.9 50 50 50C46.1 50 43 46.9 43 43C43 37 50 26 50 26Z"
                      fill="#FEF08A"
                    />
                  </g>
                  <path
                    d="M20 56H80C78 72 66 80 50 80C34 80 22 72 20 56Z"
                    fill="#9A3412"
                    stroke="#78350F"
                    strokeWidth="2"
                  />
                </svg>
                <p className="text-xs text-[#57534E] text-center mt-2 max-w-xs">{feedback}</p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-4">
                <button
                  type="button"
                  onClick={playBell}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-2 text-xs font-medium rounded-md border border-[#D6CEBE] bg-[#FBF9F5] text-[#1C1917] hover:bg-[#F3EFE7] cursor-pointer whitespace-nowrap"
                >
                  <Bell className="w-3.5 h-3.5 text-[#9A3412]" />
                  घंटी बजाएँ
                </button>
                <button
                  type="button"
                  onClick={playShankh}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-2 text-xs font-medium rounded-md border border-[#D6CEBE] bg-[#FBF9F5] text-[#1C1917] hover:bg-[#F3EFE7] cursor-pointer whitespace-nowrap"
                >
                  <Volume2 className="w-3.5 h-3.5 text-[#9A3412]" />
                  शंखनाद
                </button>
                <button
                  type="button"
                  onClick={triggerPushpanjali}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-2 text-xs font-medium rounded-md border border-[#D6CEBE] bg-[#FBF9F5] text-[#1C1917] hover:bg-[#F3EFE7] cursor-pointer whitespace-nowrap"
                >
                  <Flower2 className="w-3.5 h-3.5 text-[#9A3412]" />
                  पुष्पांजलि
                </button>
                <button
                  type="button"
                  onClick={toggleOmDrone}
                  className={`inline-flex items-center justify-center gap-1.5 py-2.5 px-2 text-xs font-medium rounded-md border cursor-pointer whitespace-nowrap ${
                    omActive
                      ? 'border-[#9A3412] bg-[#9A3412] text-white'
                      : 'border-[#D6CEBE] bg-[#FBF9F5] text-[#1C1917] hover:bg-[#F3EFE7]'
                  }`}
                >
                  {omActive ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5 text-[#9A3412]" />}
                  {omActive ? 'ॐ नाद बंद' : 'ॐ नाद'}
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 pt-5 border-t border-[#E5DEC9] space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={sankalpName}
                  onChange={(e) => setSankalpName(e.target.value)}
                  placeholder="आपका नाम"
                  className="w-full px-3.5 py-2.5 text-sm rounded-md border border-[#D6CEBE] bg-[#FBF9F5] text-[#1C1917] focus:outline-none focus:border-[#9A3412]"
                />
                <input
                  type="text"
                  value={sankalpPrayer}
                  onChange={(e) => setSankalpPrayer(e.target.value)}
                  placeholder="आपकी प्रार्थना (वैकल्पिक)"
                  className="w-full px-3.5 py-2.5 text-sm rounded-md border border-[#D6CEBE] bg-[#FBF9F5] text-[#1C1917] focus:outline-none focus:border-[#9A3412]"
                />
              </div>
              <button
                type="submit"
                disabled={savingDiya}
                className="w-full py-2.5 px-4 rounded-md bg-[#1C1917] text-white text-sm font-medium hover:bg-[#292524] transition-colors disabled:opacity-60 cursor-pointer"
              >
                {savingDiya ? 'दीप प्रज्वलित हो रहा है…' : 'दीपक प्रज्वलित करें'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
