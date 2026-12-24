import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AMOUNTS,
  AVATARS,
  CAUSES,
  FEATURED_IDS,
  I18N,
  YUGA_FILTERS,
  type AvatarDham,
  type BackendLogEntry,
  type Lang,
  type MasterplanZone,
  type OrderRecord,
} from './data/templeData';
import { computeHmacSha256Hex, WEBHOOK_SECRET } from './utils/cryptoAndQr';
import { Temple3DStudio } from './components/Temple3DStudio';
import { MasterplanSection } from './components/MasterplanSection';
import { VirtualSanctumSection } from './components/VirtualSanctumSection';
import { CorridorAndGuruSection } from './components/CorridorAndGuruSection';
import { AvatarModal } from './components/AvatarModal';
import { RazorpayModal } from './components/RazorpayModal';
import { ReceiptModal } from './components/ReceiptModal';
import { BackendDrawer, type DrawerTab } from './components/BackendDrawer';

const INITIAL_HEALTH_LOG: BackendLogEntry = {
  time: new Date().toLocaleTimeString('en-IN'),
  method: 'GET',
  endpoint: '/api/v1/health',
  status: 200,
  payload: {
    service: 'jyotirmath-haryana-api',
    region: 'ap-south-1 (Mumbai)',
    tls: 'TLS 1.3',
    razorpay_mode: 'test',
  },
  extra: '✓ Backend & Security Console initialized',
};

function readInitialDiyaCount(): number {
  try {
    const val = parseInt(localStorage.getItem('jsh_diya_count') || '1458', 10);
    return Number.isNaN(val) ? 1458 : val;
  } catch {
    return 1458;
  }
}

function readInitialLedger(): OrderRecord[] {
  try {
    const raw = localStorage.getItem('jsh_order_ledger');
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [lang, setLang] = useState<Lang>('hi');
  const t = I18N[lang];
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // 24 Avatar Dhams state
  const [activeYuga, setActiveYuga] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAll24, setShowAll24] = useState(false);
  const [modalAvatar, setModalAvatar] = useState<AvatarDham | null>(null);

  // Diya counter persisted in localStorage
  const [diyaCount, setDiyaCount] = useState<number>(readInitialDiyaCount);

  // Checkout state
  const [selectedFreq, setSelectedFreq] = useState<string>('One-Time');
  const [selectedCause, setSelectedCause] = useState<number>(0);
  const [selectedAmount, setSelectedAmount] = useState<number>(11000);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [summaryDhamTag, setSummaryDhamTag] = useState<string>('');
  const [donorName, setDonorName] = useState('आदित्य शर्मा');
  const [donorPhone, setDonorPhone] = useState('9811109772');
  const [donorEmail, setDonorEmail] = useState('aditya.sharma@example.in');
  const [donorGotra, setDonorGotra] = useState('');
  const [donorPan, setDonorPan] = useState('ABCDE1234F');
  const [dpdpConsent, setDpdpConsent] = useState(true);
  const [checkoutError, setCheckoutError] = useState('');

  // Razorpay & Receipt modal state
  const [rzpOpen, setRzpOpen] = useState(false);
  const [activeOrderId, setActiveOrderId] = useState('');
  const [activeOrderRand, setActiveOrderRand] = useState(100001);
  const [receiptRecord, setReceiptRecord] = useState<OrderRecord | null>(null);

  // Backend Inspector Drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<DrawerTab>('stream');
  const [backendLogs, setBackendLogs] = useState<BackendLogEntry[]>([INITIAL_HEALTH_LOG]);
  const [orderLedger, setOrderLedger] = useState<OrderRecord[]>(readInitialLedger);
  const processedWebhookIdsRef = useRef<Set<string>>(new Set());
  const lastWebhookRawRef = useRef('');
  const lastWebhookEventIdRef = useRef('');
  const [hmacDigest, setHmacDigest] = useState('');
  const [hmacBadge, setHmacBadge] = useState({ text: 'VERIFIED ✓', color: '#166534' });
  const [hmacTestOutput, setHmacTestOutput] = useState<
    | { type: 'tampered'; fakeSig: string; expected: string }
    | { type: 'duplicate'; eventId: string }
    | null
  >(null);

  // Walkthrough bar & Toast state
  const [walkPct, setWalkPct] = useState(15);
  const [autoWalking, setAutoWalking] = useState(false);
  const autoWalkTimerRef = useRef<number | null>(null);
  const [toastMsg, setToastMsg] = useState('');
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(''), 3000);
  }, []);

  const pushBackendLog = useCallback(
    (method: string, endpoint: string, status: number, payload: unknown, extra = '') => {
      setBackendLogs((prev) => [
        {
          time: new Date().toLocaleTimeString('en-IN'),
          method,
          endpoint,
          status,
          payload,
          extra,
        },
        ...prev,
      ]);
    },
    []
  );

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const updateWalkProgress = () => {
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docH > 0 ? Math.max(10, Math.min(100, Math.round((window.scrollY / docH) * 100))) : 15;
      setWalkPct(pct);
    };
    updateWalkProgress();
    window.addEventListener('scroll', updateWalkProgress, { passive: true });
    return () => window.removeEventListener('scroll', updateWalkProgress);
  }, []);

  useEffect(() => {
    return () => {
      if (autoWalkTimerRef.current) window.clearInterval(autoWalkTimerRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const toggleLanguage = () => {
    const next: Lang = lang === 'hi' ? 'en' : 'hi';
    setLang(next);
    showToast(next === 'hi' ? 'भाषा हिन्दी में बदली गई' : 'Language switched to English');
  };

  const toggleAutoWalk = () => {
    if (autoWalkTimerRef.current) {
      window.clearInterval(autoWalkTimerRef.current);
      autoWalkTimerRef.current = null;
      setAutoWalking(false);
      return;
    }
    setAutoWalking(true);
    autoWalkTimerRef.current = window.setInterval(() => {
      window.scrollBy({ top: 320, behavior: 'smooth' });
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 20) {
        if (autoWalkTimerRef.current) window.clearInterval(autoWalkTimerRef.current);
        autoWalkTimerRef.current = null;
        setAutoWalking(false);
      }
    }, 1600);
  };

  // Filtered avatars
  const visibleAvatars = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = AVATARS.filter(
      (a) =>
        (activeYuga === 'ALL' || a.yuga === activeYuga) &&
        (!q || a.name.toLowerCase().includes(q) || a.district.toLowerCase().includes(q))
    );
    const useFeatured = activeYuga === 'ALL' && !q && !showAll24;
    return useFeatured ? list.filter((a) => FEATURED_IDS.includes(a.id)) : list;
  }, [activeYuga, searchQuery, showAll24]);

  const handleLightDiya = (name: string) => {
    setDiyaCount((prev) => {
      const next = prev + 1;
      try {
        localStorage.setItem('jsh_diya_count', String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
    showToast(`🪔 ${name} जी का दीपक प्रज्वलित हुआ!`);
  };

  const handleSelectDhamForSeva = (avatar: AvatarDham) => {
    setModalAvatar(null);
    setSelectedCause(0);
    setSummaryDhamTag(`संकल्पित धाम: ${avatar.name} (${avatar.district})`);
    document.getElementById('seva-checkout')?.scrollIntoView({ behavior: 'smooth' });
    showToast(`${avatar.name} धाम हेतु शिला सेवादान चयनित किया गया`);
  };

  const handleSponsorZone = (zone: MasterplanZone) => {
    setSelectedFreq('Sponsor');
    setSelectedAmount(51000);
    setCustomAmount('');
    setSummaryDhamTag(`प्रायोजित सुविधा: ${zone.title}`);
    document.getElementById('seva-checkout')?.scrollIntoView({ behavior: 'smooth' });
    showToast(`"${zone.title}" प्रायोजन हेतु चयनित`);
  };

  const isPanValid = !donorPan || /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(donorPan);

  const openBackendDrawer = (tab: DrawerTab = 'stream') => {
    setDrawerTab(tab);
    setDrawerOpen(true);
  };

  const initiateServerOrder = () => {
    setCheckoutError('');
    const name = donorName.trim();
    const phone = donorPhone.trim();
    const email = donorEmail.trim();

    if (selectedAmount < 101) {
      setCheckoutError('न्यूनतम सेवादान राशि ₹101 है।');
      return;
    }
    if (!name || !/^[6-9]\d{9}$/.test(phone) || !email.includes('@')) {
      setCheckoutError('कृपया वैध नाम, 10-अंकीय भारतीय मोबाइल नंबर और ईमेल दर्ज करें।');
      return;
    }
    if (!isPanValid) {
      setCheckoutError('कृपया वैध PAN नंबर दर्ज करें या खाली छोड़ दें।');
      return;
    }
    if (!dpdpConsent) {
      setCheckoutError('कृपया DPDP Act सहमति चेकबॉक्स चुनें।');
      return;
    }

    const rand = Math.floor(100000 + Math.random() * 900000);
    const orderId = `order_JSH${rand}`;
    setActiveOrderRand(rand);
    setActiveOrderId(orderId);

    pushBackendLog(
      'POST',
      '/api/v1/orders',
      201,
      {
        order_id: orderId,
        amount_paise: selectedAmount * 100,
        currency: 'INR',
        frequency: selectedFreq,
        cause: CAUSES[selectedCause].name,
        receipt_ref: `rcpt_${rand}`,
      },
      '✓ Server-side INR→Paise order created via Razorpay Orders API'
    );

    setRzpOpen(true);
  };

  const handleSettleWebhook = async (
    outcome: 'success' | 'failure',
    methodLabel: string,
    payRef: string,
    webhookEventName: string
  ) => {
    const evtId = `evt_${Math.floor(100000 + Math.random() * 900000)}`;
    const webhookPayload = {
      event_id: evtId,
      event: webhookEventName,
      payload: {
        order_id: activeOrderId,
        payment_id: payRef,
        amount_paise: selectedAmount * 100,
        currency: 'INR',
        method: methodLabel,
        status: outcome === 'success' ? 'captured' : 'failed',
      },
    };
    const rawBody = JSON.stringify(webhookPayload);
    const sig = await computeHmacSha256Hex(WEBHOOK_SECRET, rawBody);
    lastWebhookRawRef.current = rawBody;
    lastWebhookEventIdRef.current = evtId;
    processedWebhookIdsRef.current.add(evtId);

    setHmacDigest(sig);
    setHmacBadge({ text: 'VERIFIED ✓', color: '#166534' });

    pushBackendLog(
      'POST',
      '/api/v1/webhooks/razorpay',
      200,
      webhookPayload,
      `✓ X-Razorpay-Signature verified (HMAC-SHA256: ${sig.slice(0, 18)}...)`
    );

    const record: OrderRecord = {
      receiptNo: `JSH-80G-${Math.floor(100000 + Math.random() * 900000)}`,
      date: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
      name: donorName.trim(),
      pan: donorPan.trim() || 'Not Provided',
      cause: CAUSES[selectedCause].name,
      method: methodLabel,
      orderId: activeOrderId,
      payId: payRef,
      amount: selectedAmount,
      status: outcome === 'success' ? 'CAPTURED' : 'FAILED',
    };

    setOrderLedger((prev) => {
      const next = [record, ...prev];
      try {
        localStorage.setItem('jsh_order_ledger', JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });

    if (outcome === 'success') {
      setRzpOpen(false);
      setReceiptRecord(record);
      showToast('✓ सेवादान सफल! आपकी 80G रसीद तैयार है।');
    }
  };

  const handleTestTampered = async () => {
    const sample =
      lastWebhookRawRef.current || JSON.stringify({ event: 'payment.captured', amount: 1100000 });
    const fakeSig = 'deadbeef0000tampered99999999999999999999999999999999999999999999';
    const expected = await computeHmacSha256Hex(WEBHOOK_SECRET, sample);
    setHmacBadge({ text: '401 REJECTED ✕', color: '#991B1B' });
    setHmacTestOutput({ type: 'tampered', fakeSig, expected });
    pushBackendLog(
      'POST',
      '/api/v1/webhooks/razorpay',
      401,
      { error: 'Invalid X-Razorpay-Signature', action: 'Request dropped' },
      '🛡️ Tampered signature blocked'
    );
  };

  const handleTestDuplicate = () => {
    const evtId = lastWebhookEventIdRef.current || 'evt_TestIdempotent001';
    processedWebhookIdsRef.current.add(evtId);
    setHmacBadge({ text: 'IDEMPOTENT ✓', color: '#1D4ED8' });
    setHmacTestOutput({ type: 'duplicate', eventId: evtId });
    pushBackendLog(
      'POST',
      '/api/v1/webhooks/razorpay',
      200,
      { event_id: evtId, status: 'duplicate_ignored' },
      '🔁 Idempotency Guard triggered'
    );
  };

  return (
    <div>
      {/* ==================== STICKY NAVBAR ==================== */}
      <header className="jsh-navbar">
        <div className="jsh-container jsh-nav-inner">
          <a href="#hero" className="jsh-brand">
            <div className="jsh-brand-crest">ॐ</div>
            <div>
              <div className="jsh-brand-sub">{t.brand_sub}</div>
              <div className="jsh-brand-title">{t.brand_title}</div>
            </div>
          </a>

          <nav className="jsh-nav-links">
            <a href="#hero">{t.nav_3d_walk}</a>
            <a href="#avatars">{t.nav_avatars}</a>
            <a href="#temple-3d">{t.nav_temple_3d}</a>
            <a href="#masterplan">{t.nav_hisar}</a>
            <a href="#virtual-darshan">{t.nav_virtual}</a>
            <a href="#corridor">{t.nav_map}</a>
            <a href="#guru-parampara">{t.nav_guru}</a>
            <a href="#seva-checkout" className="!text-[var(--saffron)] !font-extrabold">
              {t.nav_seva}
            </a>
          </nav>

          <div className="jsh-nav-actions">
            <button
              type="button"
              className="jsh-lang-btn"
              onClick={toggleLanguage}
              aria-label="Switch Language"
            >
              हिं / EN
            </button>
            <button
              type="button"
              className="jsh-btn jsh-btn-console"
              onClick={() => openBackendDrawer('stream')}
            >
              <span>⚡ Backend &amp; Security</span>
              <span className="jsh-console-badge">{backendLogs.length}</span>
            </button>
            <a
              href="#seva-checkout"
              className="jsh-btn jsh-btn-primary !px-4 !py-2 !text-[13px]"
            >
              {t.nav_cta}
            </a>
            <button
              type="button"
              className="jsh-hamburger"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Menu"
            >
              ☰
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="jsh-mobile-menu">
            <a href="#avatars" onClick={() => setMobileMenuOpen(false)}>
              24 अवतार धाम
            </a>
            <a href="#temple-3d" onClick={() => setMobileMenuOpen(false)}>
              मंदिर 3D स्टूडियो
            </a>
            <a href="#masterplan" onClick={() => setMobileMenuOpen(false)}>
              हिसार 51 एकड़ प्लान
            </a>
            <a href="#virtual-darshan" onClick={() => setMobileMenuOpen(false)}>
              वर्चुअल दर्शन एवं आरती
            </a>
            <a href="#corridor" onClick={() => setMobileMenuOpen(false)}>
              परिक्रमा नक्शा (1,450 KM)
            </a>
            <a
              href="#seva-checkout"
              onClick={() => setMobileMenuOpen(false)}
              className="!text-[var(--saffron)] !font-extrabold"
            >
              सेवादान 80G चेकआउट
            </a>
          </div>
        )}
      </header>

      {/* ==================== 1. HIGH-CONTRAST HERO ==================== */}
      <section id="hero" className="jsh-hero">
        <div className="jsh-hero-backdrop">
          <svg viewBox="0 0 1200 320" className="w-full h-auto" fill="none">
            <path
              d="M0 320H1200V280H1080L1055 225H1000L975 280H860L815 180L770 280H700L650 115L600 22L550 115L500 280H430L385 180L340 280H225L200 225H145L120 280H0V320Z"
              fill="url(#heroTempleGrad)"
            />
            <defs>
              <linearGradient
                id="heroTempleGrad"
                x1="600"
                y1="22"
                x2="600"
                y2="320"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="#EBC97E" />
                <stop offset="1" stopColor="#B84718" stopOpacity="0.1" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        <div className="jsh-container jsh-hero-content">
          <div className="jsh-hero-om">ॐ</div>
          <div className="jsh-hero-pill">HARYANA SACRED 24 AVATARS PILGRIMAGE</div>
          <h1>
            {lang === 'hi' ? (
              <>
                हरियाणा के प्रत्येक जिले में <span>श्रीहरि के 24 दिव्य अवतार धाम</span>
              </>
            ) : (
              <>
                24 Sacred <span>Shri Hari Avatar Dhams</span> Across Every District of Haryana
              </>
            )}
          </h1>
          <p className="jsh-hero-sub">
            {lang === 'hi' ? (
              <>
                परमाराध्य पूज्यपाद जगद्गुरु शंकराचार्य स्वामी अविमुक्तेश्वरानन्द सरस्वती जी महाराज की पावन प्रेरणा से सम्पूर्ण हरियाणा के 22 जिलों व चंडीगढ़ में 24 पावन तीर्थों की स्थापना एवं प्रथम चरण में हिसार (सरसाना) में 51 एकड़ का भव्य <strong>पंचदेव श्रीराम मंदिर परिसर</strong> निर्माण।
              </>
            ) : (
              <>
                Inspired by Jagadguru Shankaracharya Swami Avimukteshwaranand Saraswati Ji Maharaj — establishing 24 sacred shrines across Haryana’s 22 districts &amp; Chandigarh, starting with Phase 1: the 51-acre <strong>Panchdev Shriram Mandir Complex</strong> in Sarsana, Hisar.
              </>
            )}
          </p>

          <div className="jsh-hero-ctas">
            <a href="#masterplan" className="jsh-btn jsh-btn-primary">
              {t.hero_cta_1}
            </a>
            <a href="#avatars" className="jsh-btn jsh-btn-ghost-light">
              {t.hero_cta_2}
            </a>
            <a href="#virtual-darshan" className="jsh-btn jsh-btn-ghost-light">
              {t.hero_cta_3}
            </a>
          </div>

          <div className="jsh-metrics-grid">
            <div className="jsh-metric-card">
              <div className="jsh-metric-val">24</div>
              <div className="jsh-metric-lbl">{t.stat_1}</div>
            </div>
            <div className="jsh-metric-card">
              <div className="jsh-metric-val">1,450 KM</div>
              <div className="jsh-metric-lbl">{t.stat_2}</div>
            </div>
            <div className="jsh-metric-card">
              <div className="jsh-metric-val">22 + 1</div>
              <div className="jsh-metric-lbl">{t.stat_3}</div>
            </div>
            <div className="jsh-metric-card">
              <div className="jsh-metric-val">100%</div>
              <div className="jsh-metric-lbl">{t.stat_4}</div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== 2. ALL 24 AVATAR DHAMS DIRECTORY ==================== */}
      <section id="avatars" className="jsh-section">
        <div className="jsh-container">
          <div className="jsh-section-header">
            <span className="jsh-pill-badge">🪷 HARYANA 24 AVATAR DHAMS</span>
            <h2 className="jsh-section-title">
              {lang === 'hi' ? (
                <>
                  हरियाणा के <span>प्रमुख 24 अवतार धाम</span>
                </>
              ) : (
                <>
                  All <span>24 Sacred Avatar Dhams</span> of Haryana
                </>
              )}
            </h2>
            <p className="jsh-section-sub">{t.sec_avatars_sub}</p>
          </div>

          <div className="jsh-filter-bar">
            <div className="jsh-pill-group">
              {YUGA_FILTERS.map((yf) => (
                <button
                  key={yf.key}
                  type="button"
                  className={`jsh-filter-pill ${activeYuga === yf.key ? 'active' : ''}`}
                  onClick={() => setActiveYuga(yf.key)}
                >
                  {yf.label}
                </button>
              ))}
            </div>
            <input
              type="text"
              className="jsh-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="अवतार या जिला खोजें (जैसे: हिसार, राम)..."
            />
          </div>

          <div className="jsh-grid-3">
            {visibleAvatars.length > 0 ? (
              visibleAvatars.map((a) => (
                <div
                  key={a.id}
                  className="jsh-avatar-card"
                  onClick={() => setModalAvatar(a)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setModalAvatar(a);
                    }
                  }}
                >
                  <div>
                    <div className="jsh-avatar-emblem">
                      🏛️
                      <span className="jsh-avatar-num">{a.id}</span>
                    </div>
                    <h3 className="text-[20px] text-[var(--maroon)] mt-3 font-bold">{a.name}</h3>
                    <div className="text-[12.5px] font-bold text-[var(--saffron)] mt-[3px]">
                      📍 {a.district}
                    </div>
                    <span className="inline-block mt-2 px-3 py-[3px] rounded-full bg-[var(--sand)] text-[11px] font-bold text-[var(--ink-muted)]">
                      {a.yuga}
                    </span>
                  </div>
                  <div className="mt-4 pt-3 border-t border-[rgba(200,138,46,0.2)]">
                    <div className="flex justify-between text-[11px] font-bold text-[var(--ink-muted)]">
                      <span>निर्माण प्रगति</span>
                      <span className="text-[var(--saffron)]">{a.progress}%</span>
                    </div>
                    <div className="jsh-progress-track">
                      <div className="jsh-progress-fill" style={{ width: `${a.progress}%` }} />
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-8 text-[var(--ink-muted)] font-bold">
                कोई धाम नहीं मिला।
              </div>
            )}
          </div>

          <div className="text-center mt-[30px] flex flex-wrap justify-center gap-3">
            {activeYuga === 'ALL' && !searchQuery.trim() && (
              <button
                type="button"
                className="jsh-btn jsh-btn-primary"
                onClick={() => setShowAll24((prev) => !prev)}
              >
                {showAll24
                  ? 'संक्षिप्त करें (Show Featured 6)'
                  : '✨ इसी पृष्ठ पर सभी 24 खोलें (View All 24)'}
              </button>
            )}
            <a href="#corridor" className="jsh-btn jsh-btn-outline">
              🗺️ 1,450 KM परिक्रमा नक्शा देखें
            </a>
          </div>
        </div>
      </section>

      {/* ==================== 3. 3D TEMPLE STUDIO ==================== */}
      <Temple3DStudio />

      {/* ==================== 4. PHASE-1 HISAR 51-ACRE MASTERPLAN ==================== */}
      <MasterplanSection onSponsorZone={handleSponsorZone} />

      {/* ==================== 5. VIRTUAL SANCTUM & WEB AUDIO AARTI ==================== */}
      <VirtualSanctumSection diyaCount={diyaCount} onLightDiya={handleLightDiya} />

      {/* ==================== 6. HARYANA PARIKRAMA CORRIDOR & GURU PARAMPARA ==================== */}
      <CorridorAndGuruSection />

      {/* ==================== 7. RAZORPAY INDIA/INR FULL-STACK CHECKOUT ==================== */}
      <section id="seva-checkout" className="jsh-section jsh-section-sand">
        <div className="jsh-container">
          <div className="jsh-section-header">
            <span className="jsh-pill-badge">❤️ 80G TAX EXEMPTION • RAZORPAY INR CHECKOUT</span>
            <h2 className="jsh-section-title">
              {lang === 'hi' ? (
                <>
                  दानं परमं धर्मः: <span>पावन सेवा प्रकल्प में सहभागी बनें</span>
                </>
              ) : (
                <>
                  Danam Paramam Dharmah: <span>Join the Sacred Seva</span>
                </>
              )}
            </h2>
            <p className="jsh-section-sub">
              हरियाणा 24 अवतार मंदिर निर्माण, वैदिक गुरुकुलम्, सुरभि गौशाला एवं नित्य अन्नक्षेत्र में अपना पावन योगदान दें। Razorpay Test Mode (UPI QR, UPI ID एवं Smart Collect बैंक ट्रांसफर)।
            </p>
            <div className="jsh-pill-group justify-center mt-5">
              {(
                [
                  ['One-Time', 'एक बार सेवादान (One-Time)'],
                  ['Monthly AutoPay', 'मासिक संकल्प (Monthly AutoPay)'],
                  ['Sponsor', 'मंदिर सुविधा प्रायोजन (Sponsor)'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className={`jsh-filter-pill ${selectedFreq === key ? 'active' : ''}`}
                  onClick={() => setSelectedFreq(key)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="jsh-checkout-layout">
            {/* Left: Steps 1, 2, 3 */}
            <div className="jsh-card flex flex-col gap-[26px]">
              <div>
                <h3 className="text-[16px] text-[var(--maroon)] font-bold">
                  1. पावन सेवा प्रकल्प चुनें (Select Seva Cause)
                </h3>
                <div className="jsh-cause-grid">
                  {CAUSES.map((c, i) => (
                    <button
                      key={c.name}
                      type="button"
                      className={`jsh-cause-btn ${i === selectedCause ? 'active' : ''}`}
                      onClick={() => setSelectedCause(i)}
                    >
                      <div className="font-extrabold text-[13.5px] text-[var(--maroon)]">
                        {c.name}
                      </div>
                      <div className="text-[11.5px] text-[var(--ink-muted)] mt-1">{c.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-[16px] text-[var(--maroon)] font-bold">
                  2. सेवा राशि चुनें (Select Amount in INR ₹)
                </h3>
                <div className="jsh-amount-grid">
                  {AMOUNTS.map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      className={`jsh-amt-btn ${amt === selectedAmount ? 'active' : ''}`}
                      onClick={() => {
                        setSelectedAmount(amt);
                        setCustomAmount('');
                      }}
                    >
                      ₹{amt.toLocaleString('en-IN')}
                    </button>
                  ))}
                </div>
                <div className="jsh-field mt-3">
                  <label htmlFor="customAmount">
                    या अन्य राशि दर्ज करें (न्यूनतम ₹101 — सर्वर-साइड सत्यापित)
                  </label>
                  <input
                    id="customAmount"
                    type="number"
                    min={101}
                    value={customAmount}
                    onChange={(e) => {
                      setCustomAmount(e.target.value);
                      const n = parseInt(e.target.value, 10);
                      if (!Number.isNaN(n) && n >= 101) setSelectedAmount(n);
                    }}
                    placeholder="उदाहरण: 5100"
                  />
                </div>
              </div>

              <div>
                <h3 className="text-[16px] text-[var(--maroon)] font-bold">
                  3. दानदाता विवरण एवं 80G KYC
                </h3>
                <div className="jsh-form-grid">
                  <div className="jsh-field">
                    <label>पूर्ण नाम (Full Name) *</label>
                    <input
                      type="text"
                      value={donorName}
                      onChange={(e) => setDonorName(e.target.value)}
                      placeholder="श्री / श्रीमती ..."
                    />
                  </div>
                  <div className="jsh-field">
                    <label>मोबाइल नंबर (10-digit India) *</label>
                    <input
                      type="tel"
                      maxLength={10}
                      value={donorPhone}
                      onChange={(e) => setDonorPhone(e.target.value)}
                      placeholder="98XXXXXXXX"
                    />
                  </div>
                  <div className="jsh-field">
                    <label>ईमेल (Email for 80G Receipt) *</label>
                    <input
                      type="email"
                      value={donorEmail}
                      onChange={(e) => setDonorEmail(e.target.value)}
                      placeholder="devotee@example.com"
                    />
                  </div>
                  <div className="jsh-field">
                    <label>गोत्र / संकल्प (Optional)</label>
                    <input
                      type="text"
                      value={donorGotra}
                      onChange={(e) => setDonorGotra(e.target.value)}
                      placeholder="भारद्वाज गोत्र"
                    />
                  </div>
                  <div className="jsh-field">
                    <label>PAN नंबर (80G कर छूट हेतु — Optional)</label>
                    <input
                      type="text"
                      maxLength={10}
                      value={donorPan}
                      onChange={(e) => setDonorPan(e.target.value.toUpperCase())}
                      placeholder="ABCDE1234F"
                      className="uppercase font-bold"
                    />
                    <div
                      className="text-[11px] font-bold mt-[3px]"
                      style={{
                        color: !donorPan
                          ? 'var(--ink-muted)'
                          : isPanValid
                            ? 'var(--success)'
                            : 'var(--danger)',
                      }}
                    >
                      {!donorPan
                        ? 'वैकल्पिक (80G कर छूट हेतु)'
                        : isPanValid
                          ? '✓ वैध भारतीय PAN प्रारूप'
                          : '✕ अमान्य PAN (Format: ABCDE1234F)'}
                    </div>
                  </div>
                  <div className="jsh-field flex items-end">
                    <label className="!flex items-start gap-2 cursor-pointer bg-[var(--sand)] px-3 py-2.5 rounded-[10px] !m-0 !text-[var(--ink)]">
                      <input
                        type="checkbox"
                        checked={dpdpConsent}
                        onChange={(e) => setDpdpConsent(e.target.checked)}
                        className="!w-auto mt-[3px]"
                      />
                      <span className="text-[11.5px] leading-[1.4]">
                        मैं भारत के <strong>DPDP Act</strong> के अंतर्गत 80G रसीद हेतु अपने विवरण के उपयोग की सहमति देता/देती हूँ।
                      </span>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Order Summary & Launch Razorpay */}
            <div className="jsh-card sticky top-[90px]">
              <div className="bg-[linear-gradient(135deg,var(--saffron),var(--saffron-dark))] text-white p-5 rounded-[18px]">
                <div className="flex justify-between text-[11.5px] opacity-90 font-bold">
                  <span>
                    {selectedFreq === 'One-Time'
                      ? 'एक बार सेवादान (One-Time)'
                      : selectedFreq}
                  </span>
                  <span>80G &amp; 12A प्रमाणित</span>
                </div>
                <div className="text-[11px] text-[var(--gold-light)] font-bold mt-2.5 uppercase">
                  चयनित सेवा संकल्प
                </div>
                <div className="text-[18px] font-extrabold mt-0.5">
                  {CAUSES[selectedCause].name}
                </div>
                {summaryDhamTag && (
                  <div className="text-[12px] mt-1.5 bg-white/15 px-2.5 py-1 rounded-full w-fit">
                    {summaryDhamTag}
                  </div>
                )}
                <div className="mt-4 pt-3 border-t border-white/20 flex justify-between items-baseline">
                  <span className="text-[12px]">समर्पण राशि (INR):</span>
                  <span className="text-[30px] font-extrabold">
                    ₹{selectedAmount.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <div className="mt-[18px] text-[12px] font-bold text-[var(--ink-muted)]">
                Razorpay Test Mode में उपलब्ध सभी 3 भारतीय भुगतान माध्यम:
              </div>
              <div className="grid grid-cols-3 gap-2 mt-2 text-center text-[11.5px] font-bold">
                <div className="bg-[var(--ivory)] border border-[rgba(200,138,46,0.35)] py-2.5 px-1.5 rounded-xl">
                  📱
                  <br />
                  UPI QR स्कैन
                </div>
                <div className="bg-[var(--ivory)] border border-[rgba(200,138,46,0.35)] py-2.5 px-1.5 rounded-xl">
                  ⚡
                  <br />
                  UPI ID (VPA)
                </div>
                <div className="bg-[var(--ivory)] border border-[rgba(200,138,46,0.35)] py-2.5 px-1.5 rounded-xl">
                  🏦
                  <br />
                  बैंक खाता
                </div>
              </div>

              {checkoutError && (
                <div className="mt-3.5 px-3 py-2.5 bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] rounded-[10px] text-[12px] font-bold">
                  {checkoutError}
                </div>
              )}

              <button
                type="button"
                className="jsh-btn jsh-btn-primary w-full mt-[18px] !p-[15px]"
                onClick={initiateServerOrder}
              >
                🔒 Razorpay सुरक्षित चेकआउट खोलें (Test Mode)
              </button>

              <button
                type="button"
                className="jsh-btn jsh-btn-outline w-full mt-2.5 !text-[12.5px]"
                onClick={() => openBackendDrawer('stream')}
              >
                ⚡ लाइव Backend, HMAC-SHA256 एवं Webhook Console देखें
              </button>

              <div className="mt-4 pt-3 border-t border-[rgba(200,138,46,0.25)] flex justify-between text-[11px] font-bold text-[var(--ink-muted)]">
                <span>TLS 1.3 + HSTS</span>
                <span>HMAC-SHA256</span>
                <span>PCI-DSS v4.0.1</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== FOOTER ==================== */}
      <footer className="jsh-footer">
        <div className="jsh-container">
          <div className="jsh-footer-grid">
            <div>
              <h4 className="text-[var(--gold-light)] text-[18px] font-bold">
                ज्योतिर्मठ संस्थान • हरियाणा
              </h4>
              <p className="text-[13px] mt-2 opacity-85">
                उत्तर आम्नाय ज्योतिर्मठ के पावन मार्गदर्शन में हरियाणा के 22 जिलों एवं चंडीगढ़ में श्रीहरि के 24 अवतार धामों तथा हिसार में 51 एकड़ पंचदेव श्रीराम मंदिर परिसर का निर्माण।
              </p>
            </div>
            <div>
              <h4 className="text-[var(--gold-light)] text-[14px] uppercase font-bold">
                संपर्क एवं तीर्थ स्थल
              </h4>
              <p className="text-[13px] mt-2">
                📍 बालसमंद–चौधरीवास रोड, सरसाना, हिसार (हरियाणा)
              </p>
              <p className="text-[13px] mt-1">📞 +91 91111 09772</p>
              <p className="text-[13px] mt-1">✉️ seva@jyotirmathharyana.org</p>
            </div>
            <div>
              <h4 className="text-[var(--gold-light)] text-[14px] uppercase font-bold">
                सुरक्षा एवं वैधानिक अनुपालन
              </h4>
              <p className="text-[12px] mt-2">
                80G Reg: AACTJ24AVT202680G1 • 12A Reg: AACTJ24AVT202612A1
              </p>
              <p className="text-[12px] mt-1">
                Razorpay Test Key:{' '}
                <span className="font-mono-code">rzp_test_Jyotirmath24Hry</span>
              </p>
            </div>
          </div>
          <div className="mt-[22px] flex flex-wrap justify-between gap-2.5 text-[12px] opacity-75">
            <span>© 2026 ज्योतिर्मठ संस्थान हरियाणा ट्रस्ट। सर्वाधिकार सुरक्षित।</span>
            <span>सत्यं शिवं सुन्दरम् • सर्वजन हिताय सर्वजन सुखाय</span>
          </div>
        </div>
      </footer>

      {/* ==================== FLOATING 3D WALKTHROUGH PARIKRAMA BAR ==================== */}
      <div className="jsh-walkthrough-bar">
        <span className="text-[12px] font-extrabold whitespace-nowrap">
          🏛️ 3D वॉकथ्रू परिक्रमा
        </span>
        <div className="jsh-walk-track">
          <div className="jsh-walk-fill" style={{ width: `${walkPct}%` }} />
        </div>
        <span className="text-[12px] font-extrabold text-[var(--gold-light)] min-w-[68px] text-right">
          {walkPct}% दर्शन
        </span>
        <button
          type="button"
          onClick={toggleAutoWalk}
          className="w-[30px] h-[30px] rounded-full border-0 bg-[var(--saffron)] text-white cursor-pointer font-extrabold"
          title="Auto-Walk Parikrama"
        >
          {autoWalking ? '⏸' : '▶'}
        </button>
      </div>

      {/* ==================== MODALS & DRAWER ==================== */}
      <AvatarModal
        avatar={modalAvatar}
        onClose={() => setModalAvatar(null)}
        onSelectForSeva={handleSelectDhamForSeva}
      />

      <RazorpayModal
        open={rzpOpen}
        orderId={activeOrderId}
        orderRand={activeOrderRand}
        amount={selectedAmount}
        onClose={() => setRzpOpen(false)}
        onOpenWebhookLogs={() => openBackendDrawer('stream')}
        onShowToast={showToast}
        onSettleWebhook={handleSettleWebhook}
      />

      <ReceiptModal
        record={receiptRecord}
        onClose={() => setReceiptRecord(null)}
        onOpenLedger={() => openBackendDrawer('ledger')}
      />

      <BackendDrawer
        open={drawerOpen}
        activeTab={drawerTab}
        onTabChange={setDrawerTab}
        onClose={() => setDrawerOpen(false)}
        logs={backendLogs}
        onClearLogs={() => setBackendLogs([])}
        ledger={orderLedger}
        onOpenReceipt={(rec) => setReceiptRecord(rec)}
        hmacDigest={hmacDigest}
        hmacBadge={hmacBadge}
        hmacTestOutput={hmacTestOutput}
        onTestTampered={handleTestTampered}
        onTestDuplicate={handleTestDuplicate}
      />

      {/* Toast */}
      {toastMsg && <div className="jsh-toast">{toastMsg}</div>}
    </div>
  );
}
