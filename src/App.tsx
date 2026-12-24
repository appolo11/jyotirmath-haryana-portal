import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  Check,
  Landmark,
  Loader2,
  Menu,
  Pause,
  Play,
  QrCode,
  Search,
  ShieldCheck,
  Smartphone,
  User as UserIcon,
  X,
} from 'lucide-react';
import { auth, authFetch, signInWithGoogle } from './lib/firebase';
import {
  AMOUNTS,
  AVATARS,
  CAUSES,
  FEATURED_IDS,
  MEDIA,
  YUGA_FILTERS,
  type AvatarDham,
  type DevoteeEntry,
  type Lang,
  type MasterplanZone,
  type ReceiptData,
} from './data/templeData';
import { Temple3DStudio } from './components/Temple3DStudio';
import { MasterplanSection } from './components/MasterplanSection';
import { VirtualSanctumSection } from './components/VirtualSanctumSection';
import { CorridorAndGuruSection } from './components/CorridorAndGuruSection';
import { SpiritualArticlesSection } from './components/SpiritualArticlesSection';
import { DevoteeDirectorySection } from './components/DevoteeDirectorySection';
import { AvatarModal } from './components/AvatarModal';
import {
  RazorpayModal,
  type ActiveOrderData,
  type PaymentTab,
} from './components/RazorpayModal';
import { ReceiptModal } from './components/ReceiptModal';
import { AccountLedgerDrawer } from './components/AccountLedgerDrawer';

type Frequency = 'one-time' | 'monthly' | 'sponsor';

export default function App() {
  const [lang, setLang] = useState<Lang>('hi');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [accountOpen, setAccountOpen] = useState(false);

  // Hero video playback toggle
  const heroVideoRef = useRef<HTMLVideoElement | null>(null);
  const [heroPlaying, setHeroPlaying] = useState(true);

  // Catalog filter state
  const [yugaFilter, setYugaFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAllAvatars, setShowAllAvatars] = useState(true);
  const [selectedAvatar, setSelectedAvatar] = useState<AvatarDham | null>(null);

  // Backend-synced community state
  const [diyaCount, setDiyaCount] = useState(1458);
  const [devotees, setDevotees] = useState<DevoteeEntry[]>([]);
  const [devoteesLoading, setDevoteesLoading] = useState(true);
  const [devoteesError, setDevoteesError] = useState<string | null>(null);

  // Checkout state
  const [frequency, setFrequency] = useState<Frequency>('one-time');
  const [causeId, setCauseId] = useState(CAUSES[0].id);
  const [dhamRef, setDhamRef] = useState('');
  const [amountInr, setAmountInr] = useState(5100);
  const [customAmount, setCustomAmount] = useState('');
  const [paymentChannel, setPaymentChannel] = useState<PaymentTab>('qr');
  const [donorName, setDonorName] = useState('');
  const [donorPhone, setDonorPhone] = useState('');
  const [donorEmail, setDonorEmail] = useState('');
  const [donorCity, setDonorCity] = useState('');
  const [donorGotra, setDonorGotra] = useState('');
  const [donorPan, setDonorPan] = useState('');
  const [dpdpConsent, setDpdpConsent] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [creatingOrder, setCreatingOrder] = useState(false);

  // Active modals & toast
  const [activeOrder, setActiveOrder] = useState<ActiveOrderData | null>(null);
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 3600);
  }, []);

  const toggleHeroVideo = () => {
    const v = heroVideoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setHeroPlaying(true);
    } else {
      v.pause();
      setHeroPlaying(false);
    }
  };

  // Firebase Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        setDonorName((prev) => prev || nextUser.displayName || '');
        setDonorEmail((prev) => prev || nextUser.email || '');
      }
    });
    return () => unsub();
  }, []);

  // Fetch initial diya count & devotees from Cloud SQL backend
  const fetchDevotees = useCallback(async () => {
    setDevoteesLoading(true);
    setDevoteesError(null);
    try {
      const resp = await fetch('/api/v1/devotees');
      if (!resp.ok) throw new Error('Unable to load patron directory.');
      const json = (await resp.json()) as { devotees: DevoteeEntry[] };
      setDevotees(json.devotees || []);
    } catch {
      setDevoteesError(
        lang === 'hi'
          ? 'भक्त मंडल सूची लोड नहीं हो सकी। कृपया पुनः प्रयास करें।'
          : 'Unable to load the patron roll right now. Please try again.'
      );
    } finally {
      setDevoteesLoading(false);
    }
  }, [lang]);

  useEffect(() => {
    fetchDevotees();
    fetch('/api/v1/diyas')
      .then((r) => (r.ok ? r.json() : null))
      .then((json: { totalCount?: number } | null) => {
        if (json && typeof json.totalCount === 'number') setDiyaCount(json.totalCount);
      })
      .catch(() => {});
  }, [fetchDevotees]);

  const handleLightDiya = async (name: string, prayer: string) => {
    try {
      const resp = await fetch('/api/v1/diyas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ devoteeName: name, prayer }),
      });
      if (resp.ok) {
        const json = (await resp.json()) as { totalCount?: number };
        if (typeof json.totalCount === 'number') {
          setDiyaCount(json.totalCount);
        }
        showToast(lang === 'hi' ? 'पावन दीपक सुरक्षित किया गया।' : 'Sacred diya recorded.');
      } else {
        setDiyaCount((c) => c + 1);
      }
    } catch {
      setDiyaCount((c) => c + 1);
    }
  };

  // Filtered avatar cards
  const filteredAvatars = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = AVATARS.filter((a) => {
      const matchYuga = yugaFilter === 'ALL' || a.yuga === yugaFilter;
      const matchSearch =
        !q ||
        a.name.toLowerCase().includes(q) ||
        a.nameEn.toLowerCase().includes(q) ||
        a.district.toLowerCase().includes(q) ||
        a.yuga.toLowerCase().includes(q);
      return matchYuga && matchSearch;
    });
    if (yugaFilter === 'ALL' && !q && !showAllAvatars) {
      return list.filter((a) => FEATURED_IDS.includes(a.id));
    }
    return list;
  }, [yugaFilter, searchQuery, showAllAvatars]);

  const selectedCause = CAUSES.find((c) => c.id === causeId) ?? CAUSES[0];
  const effectiveAmount = useMemo(() => {
    const parsed = Number(customAmount);
    if (customAmount.trim() !== '' && Number.isFinite(parsed) && parsed > 0) {
      return Math.round(parsed);
    }
    return amountInr;
  }, [amountInr, customAmount]);

  const detailsComplete =
    donorName.trim().length >= 2 &&
    /^[6-9]\d{9}$/.test(donorPhone.trim()) &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(donorEmail.trim()) &&
    dpdpConsent;

  const scrollToCheckout = (nextCauseId?: string, nextDhamRef?: string) => {
    if (nextCauseId) setCauseId(nextCauseId);
    if (typeof nextDhamRef === 'string') setDhamRef(nextDhamRef);
    const el = document.getElementById('seva-checkout');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDonateForAvatar = (avatar: AvatarDham) => {
    setSelectedAvatar(null);
    scrollToCheckout('shila-seva', `${avatar.name} (${avatar.district})`);
    showToast(
      lang === 'hi'
        ? `${avatar.name} हेतु शिला सेवा चयनित।`
        : `Selected Shila Seva for ${avatar.nameEn}.`
    );
  };

  const handleSponsorZone = (zone: MasterplanZone) => {
    scrollToCheckout('shila-seva', `${zone.title} (${zone.area})`);
    showToast(
      lang === 'hi'
        ? `${zone.title} प्रायोजन चयनित।`
        : `Selected sponsorship for ${zone.titleEn}.`
    );
  };

  const handleCreateOrder = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (effectiveAmount < 101) {
      setFormError(lang === 'hi' ? 'न्यूनतम सेवादान राशि ₹101 है।' : 'Minimum seva contribution is ₹101.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(donorPhone.trim())) {
      setFormError(
        lang === 'hi'
          ? 'कृपया वैध 10-अंकीय भारतीय मोबाइल नंबर दर्ज करें।'
          : 'Please enter a valid 10-digit Indian mobile number.'
      );
      return;
    }
    if (donorPan.trim() !== '' && !/^[A-Z]{5}[0-9]{4}[A-Z]$/i.test(donorPan.trim())) {
      setFormError(
        lang === 'hi'
          ? 'कृपया वैध PAN प्रारूप दर्ज करें (जैसे ABCDE1234F)।'
          : 'Please enter a valid PAN format (e.g. ABCDE1234F).'
      );
      return;
    }
    if (!dpdpConsent) {
      setFormError(
        lang === 'hi'
          ? 'कृपया DPDP अधिनियम सहमति बॉक्स को स्वीकार करें।'
          : 'Please accept the DPDP Act privacy consent.'
      );
      return;
    }

    setCreatingOrder(true);
    try {
      const payload = {
        causeId,
        dhamRef,
        frequency,
        amountInr: effectiveAmount,
        paymentChannel,
        donorName: donorName.trim(),
        donorPhone: donorPhone.trim(),
        donorEmail: donorEmail.trim(),
        donorCity: donorCity.trim(),
        donorGotra: donorGotra.trim(),
        donorPan: donorPan.trim().toUpperCase(),
        dpdpConsent: true,
      };

      const resp = user
        ? await authFetch('/api/v1/orders', { method: 'POST', body: JSON.stringify(payload) })
        : await fetch('/api/v1/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });

      const json = (await resp.json()) as {
        error?: string;
        orderId?: string;
        amountPaise?: number;
        amountInr?: number;
        currency?: string;
        causeName?: string;
        virtualAccountNo?: string;
        virtualIfsc?: string;
        upiUri?: string;
        razorpayKeyId?: string | null;
        razorpayMode?: string;
      };

      if (!resp.ok || !json.orderId) {
        setFormError(json.error || 'Unable to initialize payment order.');
        return;
      }

      setActiveOrder({
        orderId: json.orderId,
        amountInr: json.amountInr ?? effectiveAmount,
        amountPaise: json.amountPaise ?? effectiveAmount * 100,
        currency: json.currency ?? 'INR',
        causeName: json.causeName ?? selectedCause.name,
        virtualAccountNo: json.virtualAccountNo ?? '',
        virtualIfsc: json.virtualIfsc ?? 'RAZR0000001',
        upiUri: json.upiUri ?? '',
        razorpayKeyId: json.razorpayKeyId ?? null,
        razorpayMode: json.razorpayMode ?? 'Test Mode (Sandbox)',
        donorName: donorName.trim(),
        donorEmail: donorEmail.trim(),
        donorPhone: donorPhone.trim(),
        donorPan: donorPan.trim().toUpperCase(),
        initialTab: paymentChannel,
      });
    } catch {
      setFormError(
        lang === 'hi'
          ? 'सर्वर से संपर्क नहीं हो सका। कृपया पुनः प्रयास करें।'
          : 'Unable to reach server. Please try again.'
      );
    } finally {
      setCreatingOrder(false);
    }
  };

  const handlePaymentSettled = (
    nextReceipt: ReceiptData,
    duplicateIgnored: boolean,
    signaturePreview?: string
  ) => {
    setActiveOrder(null);
    setReceipt({
      ...nextReceipt,
      signaturePreview: nextReceipt.signaturePreview || signaturePreview || undefined,
    });
    fetchDevotees();
    showToast(
      duplicateIgnored
        ? lang === 'hi'
          ? 'डुप्लिकेट वेबहुक अनदेखा किया गया — रसीद सुरक्षित।'
          : 'Duplicate webhook safely ignored — receipt preserved.'
        : nextReceipt.emailStatus?.sent
        ? lang === 'hi'
          ? `भुगतान सत्यापित व 80G रसीद ${nextReceipt.email || ''} पर भेजी गई।`
          : `Payment verified & receipt emailed to ${nextReceipt.email || ''}.`
        : lang === 'hi'
        ? 'भुगतान सत्यापित एवं 80G ई-रसीद तैयार।'
        : 'Payment verified and 80G receipt issued.'
    );
  };

  const handleQuickSignIn = async () => {
    if (user) {
      setAccountOpen(true);
      return;
    }
    try {
      await signInWithGoogle();
      setAccountOpen(true);
    } catch {
      setAccountOpen(true);
    }
  };

  const navLinks = [
    { href: '#avatars', label: lang === 'hi' ? '24 धाम' : '24 Dhams' },
    { href: '#temple-studio', label: lang === 'hi' ? '3D वीडियो' : '3D Video' },
    { href: '#masterplan', label: lang === 'hi' ? 'मास्टर प्लान' : 'Masterplan' },
    { href: '#spiritual-blogs', label: lang === 'hi' ? 'आलेख' : 'Essays' },
    { href: '#devotee-directory', label: lang === 'hi' ? 'भक्त मंडल' : 'Patrons' },
  ];

  return (
    <div className="relative min-h-screen bg-[#FBF9F5] text-[#1C1917] flex flex-col">
      {/* Subtle full-page Haryana map watermark (map only, original aspect ratio preserved) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 flex items-center justify-center p-6 md:p-10 overflow-hidden"
      >
        <img
          src={MEDIA.haryanaMapWatermark}
          alt=""
          className="w-auto h-auto max-w-[min(86vw,680px)] max-h-[82vh] object-contain opacity-[0.09] select-none"
        />
      </div>

      {/* 3-Zone Editorial Header with Original Logo */}
      <header className="sticky top-0 z-40 bg-[#FBF9F5]/95 backdrop-blur border-b border-[#E5DEC9]">
        <div className="max-w-6xl mx-auto px-5 md:px-8 h-16 flex items-center justify-between gap-8">
          <a href="#top" className="flex items-center gap-2.5 text-base font-semibold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0">
            <img src={MEDIA.logo} alt="श्रीहरि" className="w-8 h-8 rounded object-contain" />
            <span>ज्योतिर्मठ हरियाणा</span>
          </a>

          <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm text-[#57534E] hover:text-[#1C1917] transition-colors whitespace-nowrap shrink-0"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href="#seva-checkout"
              className="hidden sm:inline-flex items-center px-4 py-2 rounded-md bg-[#9A3412] text-white text-sm font-medium hover:bg-[#7C2D12] transition-colors whitespace-nowrap shrink-0"
            >
              {lang === 'hi' ? 'सेवादान दें' : 'Offer Seva'}
            </a>
            <button
              type="button"
              aria-label="Toggle menu"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden p-2 rounded-md text-[#1C1917] hover:bg-[#F3EFE7]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#E5DEC9] bg-[#FBF9F5] px-5 py-4 space-y-2">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 text-sm text-[#1C1917]"
              >
                {item.label}
              </a>
            ))}
            <a
              href="#seva-checkout"
              onClick={() => setMobileMenuOpen(false)}
              className="block mt-2 text-center py-2.5 rounded-md bg-[#9A3412] text-white text-sm font-medium"
            >
              {lang === 'hi' ? 'सेवादान दें' : 'Offer Seva'}
            </a>
          </div>
        )}
      </header>

      <main id="top" className="relative z-10 flex-1">
        {/* Hero with Original 3D Walkthrough Video */}
        <section className="relative bg-[#1C1917] overflow-hidden">
          <video
            ref={heroVideoRef}
            src={MEDIA.walkthroughVideo}
            poster={MEDIA.frontMain}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            className="w-full h-[540px] md:h-[620px] object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-black/25" />
          <div className="absolute inset-0 flex items-center">
            <div className="max-w-6xl mx-auto px-5 md:px-8 w-full">
              <div className="max-w-2xl text-white">
                <p className="text-xs tracking-[0.16em] uppercase text-stone-200 mb-3">
                  {lang === 'hi'
                    ? 'उत्तराम्नाय ज्योतिर्मठ · सरसाना, हिसार'
                    : 'Uttaramnaya Jyotirmath · Sarsana, Hisar'}
                </p>
                <h1 className="text-4xl sm:text-5xl md:text-[54px] font-semibold leading-[1.12] tracking-tight">
                  {lang === 'hi'
                    ? 'हरियाणा परिक्रमा सह 24 अवतार दर्शन'
                    : 'Haryana Parikrama & 24 Avatar Dhams'}
                </h1>
                <p className="mt-5 text-[15px] md:text-base text-stone-200 leading-relaxed max-w-xl">
                  {lang === 'hi'
                    ? 'जगद्गुरु शंकराचार्य स्वामी अविमुक्तेश्वरानन्द सरस्वती जी के पावन मार्गदर्शन में हरियाणा के 22 जिलों व चंडीगढ़ को जोड़ता 1,450 कि.मी. आध्यात्मिक परिपथ एवं 51 एकड़ पंचदेव श्रीराम मंदिर संकुल।'
                    : 'A 1,450 km sacred pilgrimage corridor uniting all 22 districts of Haryana and Chandigarh under the guidance of Jagadguru Shankaracharya, anchored by the 51-acre Panchdev Shriram Mandir complex in Hisar.'}
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <a
                    href="#seva-checkout"
                    className="px-6 py-3 rounded-md bg-[#9A3412] text-white text-sm font-medium hover:bg-[#7C2D12] transition-colors"
                  >
                    {lang === 'hi' ? 'शिला एवं सेवादान अर्पित करें' : 'Offer Shila Seva'}
                  </a>
                  <a
                    href="#temple-studio"
                    className="px-6 py-3 rounded-md border border-white/60 text-white text-sm font-medium hover:bg-white/10 transition-colors"
                  >
                    {lang === 'hi' ? '3D वॉकथ्रू वीडियो देखें' : 'Watch 3D Walkthrough'}
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Quiet Play/Pause button for 3D video */}
          <button
            type="button"
            onClick={toggleHeroVideo}
            aria-label={heroPlaying ? 'Pause background video' : 'Play background video'}
            className="absolute bottom-5 right-5 z-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-black/55 hover:bg-black/75 text-white text-xs border border-white/25 backdrop-blur-sm cursor-pointer"
          >
            {heroPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{heroPlaying ? 'Pause' : 'Play'}</span>
          </button>
        </section>

        {/* Quiet Utility & KPI Strip */}
        <section className="bg-white border-b border-[#E5DEC9]">
          <div className="max-w-6xl mx-auto px-5 md:px-8 py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-6 lg:gap-10 flex-1">
              <div>
                <dt className="text-xs text-[#57534E]">{lang === 'hi' ? 'पावन तीर्थ' : 'Avatar Dhams'}</dt>
                <dd className="text-xl font-semibold font-mono-tabular text-[#1C1917] mt-0.5">24 धाम</dd>
              </div>
              <div>
                <dt className="text-xs text-[#57534E]">{lang === 'hi' ? 'परिक्रमा मार्ग' : 'Sacred Circuit'}</dt>
                <dd className="text-xl font-semibold font-mono-tabular text-[#1C1917] mt-0.5">1,450 km</dd>
              </div>
              <div>
                <dt className="text-xs text-[#57534E]">{lang === 'hi' ? 'भौगोलिक विस्तार' : 'Coverage'}</dt>
                <dd className="text-xl font-semibold font-mono-tabular text-[#1C1917] mt-0.5">22 + 1 जिले</dd>
              </div>
              <div>
                <dt className="text-xs text-[#57534E]">{lang === 'hi' ? 'कर-छूट प्रमाणित' : 'Tax Exemption'}</dt>
                <dd className="text-xl font-semibold font-mono-tabular text-[#1C1917] mt-0.5">80G व 12A</dd>
              </div>
            </dl>

            <div className="flex items-center gap-3 pt-4 lg:pt-0 border-t lg:border-t-0 lg:border-l border-[#E5DEC9] lg:pl-6 shrink-0">
              <div className="inline-flex rounded-md border border-[#D6CEBE] p-0.5 bg-[#FBF9F5]">
                <button
                  type="button"
                  onClick={() => setLang('hi')}
                  className={`px-3 py-1.5 text-xs font-medium rounded cursor-pointer ${
                    lang === 'hi' ? 'bg-[#1C1917] text-white' : 'text-[#57534E]'
                  }`}
                >
                  हिन्दी
                </button>
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  className={`px-3 py-1.5 text-xs font-medium rounded cursor-pointer ${
                    lang === 'en' ? 'bg-[#1C1917] text-white' : 'text-[#57534E]'
                  }`}
                >
                  EN
                </button>
              </div>

              <button
                type="button"
                onClick={handleQuickSignIn}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md border border-[#D6CEBE] bg-[#FBF9F5] text-[#1C1917] hover:bg-[#F3EFE7] whitespace-nowrap cursor-pointer"
              >
                <UserIcon className="w-3.5 h-3.5 text-[#9A3412]" />
                {user
                  ? lang === 'hi' ? 'मेरा खाता' : 'Account'
                  : lang === 'hi' ? 'लॉग इन / लेजर' : 'Sign In / Ledger'}
              </button>
            </div>
          </div>
        </section>

        {/* 24 Avatar Dhams Catalog — ALL ORIGINAL IMAGES */}
        <section id="avatars" className="py-20 bg-[#FBF9F5]/65">
          <div className="max-w-6xl mx-auto px-5 md:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
              <div className="max-w-2xl">
                <p className="text-xs tracking-[0.14em] uppercase text-[#78350F] font-medium mb-2">
                  {lang === 'hi' ? 'भगवान विष्णु के 24 अवतार' : 'Statewide Sacred Index'}
                </p>
                <h2 className="text-3xl md:text-4xl font-semibold text-[#1C1917]">
                  {lang === 'hi' ? '24 अवतार धाम निर्देशिका' : '24 Avatar Dhams of Haryana'}
                </h2>
              </div>

              <div className="relative w-full md:w-72">
                <Search className="w-4 h-4 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={lang === 'hi' ? 'जिला या अवतार खोजें…' : 'Search district or avatar…'}
                  className="w-full pl-9 pr-3.5 py-2 text-sm rounded-md border border-[#D6CEBE] bg-white text-[#1C1917] focus:outline-none focus:border-[#9A3412]"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-[#E5DEC9]">
              <div className="flex flex-wrap gap-1.5">
                {YUGA_FILTERS.map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setYugaFilter(f.key)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      yugaFilter === f.key
                        ? 'bg-[#1C1917] text-white'
                        : 'text-[#57534E] hover:bg-[#F3EFE7] hover:text-[#1C1917]'
                    }`}
                  >
                    {lang === 'hi' ? f.label : f.labelEn}
                  </button>
                ))}
              </div>

              {yugaFilter === 'ALL' && !searchQuery.trim() && (
                <button
                  type="button"
                  onClick={() => setShowAllAvatars((v) => !v)}
                  className="text-xs font-medium text-[#9A3412] underline underline-offset-4 cursor-pointer"
                >
                  {showAllAvatars
                    ? lang === 'hi' ? 'केवल प्रमुख 6 दिखाएँ' : 'Show featured 6'
                    : lang === 'hi' ? 'सभी 24 धाम दिखाएँ' : 'View all 24 Dhams'}
                </button>
              )}
            </div>

            {filteredAvatars.length === 0 ? (
              <p className="text-sm text-[#57534E] py-12 text-center">
                {lang === 'hi' ? 'कोई मेल खाने वाला धाम नहीं मिला।' : 'No matching dhams found.'}
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredAvatars.map((avatar) => (
                  <article
                    key={avatar.id}
                    onClick={() => setSelectedAvatar(avatar)}
                    className="group bg-white border border-[#E5DEC9] rounded-lg p-5 flex flex-col justify-between cursor-pointer hover:border-[#9A3412] transition-colors"
                  >
                    <div>
                      <div className="flex items-center gap-4">
                        <div className="w-[76px] h-[76px] rounded-full border-2 border-[#D6CEBE] group-hover:border-[#9A3412] bg-[#FBF9F5] overflow-hidden shrink-0 transition-colors">
                          <img
                            src={avatar.image}
                            alt={avatar.name}
                            width={84}
                            height={84}
                            loading="lazy"
                            className="w-full h-full object-cover object-center scale-[1.06] group-hover:scale-[1.1] transition-transform duration-300"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs text-[#57534E]">
                            <span className="font-mono-tabular text-[#9A3412] font-medium">
                              {String(avatar.id).padStart(2, '0')}
                            </span>
                            <span className="mx-1.5 text-[#D6CEBE]">·</span>
                            <span>{avatar.district}</span>
                          </p>
                          <h3 className="text-lg font-semibold text-[#1C1917] mt-1 leading-snug group-hover:text-[#9A3412] transition-colors">
                            {avatar.name}
                          </h3>
                          <p className="text-xs text-[#78716C] mt-0.5 truncate">
                            {avatar.yuga} · {avatar.status}
                          </p>
                        </div>
                      </div>
                      <p className="text-xs text-[#57534E] mt-4 line-clamp-2 leading-relaxed">
                        {avatar.katha}
                      </p>
                    </div>

                    <div className="mt-4 pt-3.5 border-t border-[#E5DEC9]">
                      <div className="flex items-center justify-between text-xs text-[#57534E] mb-1.5">
                        <span>{lang === 'hi' ? 'संकल्प प्रगति' : 'Progress'}</span>
                        <span className="font-mono-tabular font-medium text-[#1C1917]">
                          {avatar.progress}%
                        </span>
                      </div>
                      <div className="h-1.5 bg-[#E5DEC9] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#9A3412]"
                          style={{ width: `${avatar.progress}%` }}
                        />
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        <Temple3DStudio />
        <MasterplanSection onSponsorZone={handleSponsorZone} />
        <VirtualSanctumSection diyaCount={diyaCount} onLightDiya={handleLightDiya} />
        <CorridorAndGuruSection />

        {/* Streamlined, Intuitive Seva Checkout Section (INR / Razorpay) */}
        <section id="seva-checkout" className="py-20 bg-[#F3EFE7]/72 border-t border-[#E5DEC9]">
          <div className="max-w-6xl mx-auto px-5 md:px-8">
            <div className="max-w-2xl mb-8">
              <p className="text-xs tracking-[0.14em] uppercase text-[#78350F] font-medium mb-2">
                {lang === 'hi' ? 'सुरक्षित ऑनलाइन सेवादान · INR / Razorpay' : 'Secure Offering · INR via Razorpay'}
              </p>
              <h2 className="text-3xl md:text-4xl font-semibold text-[#1C1917]">
                {lang === 'hi' ? 'शिला, गौसेवा एवं मंदिर निर्माण दान' : 'Offer Seva & Receive 80G Receipt'}
              </h2>
            </div>

            {/* Clear 3-Step Visual Progress Bar */}
            <ol className="grid grid-cols-3 gap-3 mb-8 text-xs">
              <li className="flex items-center gap-2.5 bg-white border border-[#9A3412]/40 rounded-lg px-4 py-3">
                <span className="w-6 h-6 rounded-full bg-[#9A3412] text-white font-mono-tabular font-semibold flex items-center justify-center shrink-0">
                  1
                </span>
                <span className="font-medium text-[#1C1917] truncate">
                  {lang === 'hi' ? 'सेवा व राशि चुनें' : 'Select Seva & Amount'}
                </span>
              </li>
              <li className="flex items-center gap-2.5 bg-white border border-[#E5DEC9] rounded-lg px-4 py-3">
                <span
                  className={`w-6 h-6 rounded-full font-mono-tabular font-semibold flex items-center justify-center shrink-0 ${
                    detailsComplete ? 'bg-emerald-700 text-white' : 'bg-[#1C1917] text-white'
                  }`}
                >
                  {detailsComplete ? <Check className="w-3.5 h-3.5" /> : '2'}
                </span>
                <span className="font-medium text-[#1C1917] truncate">
                  {lang === 'hi' ? 'दानदाता विवरण भरें' : 'Donor Details'}
                </span>
              </li>
              <li className="flex items-center gap-2.5 bg-white border border-[#E5DEC9] rounded-lg px-4 py-3">
                <span className="w-6 h-6 rounded-full bg-[#E5DEC9] text-[#57534E] font-mono-tabular font-semibold flex items-center justify-center shrink-0">
                  3
                </span>
                <span className="font-medium text-[#57534E] truncate">
                  {lang === 'hi' ? 'भुगतान व 80G ई-रसीद' : 'Pay & Get 80G Slip'}
                </span>
              </li>
            </ol>

            <form onSubmit={handleCreateOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7 bg-white border border-[#E5DEC9] rounded-xl p-6 md:p-8 space-y-7">
                {/* Step 1: Cause & Amount */}
                <div className="space-y-5">
                  <div className="flex items-center justify-between border-b border-[#E5DEC9] pb-3">
                    <h3 className="text-base font-semibold text-[#1C1917]">
                      1. {lang === 'hi' ? 'सेवा प्रकल्प एवं राशि' : 'Choose Seva Cause & Amount'}
                    </h3>
                    <div className="inline-flex rounded-md border border-[#D6CEBE] p-0.5 bg-[#FBF9F5]">
                      {(['one-time', 'monthly', 'sponsor'] as Frequency[]).map((f) => (
                        <button
                          key={f}
                          type="button"
                          onClick={() => setFrequency(f)}
                          className={`px-2.5 py-1 text-[11px] font-medium rounded cursor-pointer ${
                            frequency === f ? 'bg-[#1C1917] text-white' : 'text-[#57534E]'
                          }`}
                        >
                          {f === 'one-time'
                            ? lang === 'hi' ? 'एकमुश्त' : 'Once'
                            : f === 'monthly'
                            ? lang === 'hi' ? 'मासिक' : 'Monthly'
                            : lang === 'hi' ? 'प्रायोजक' : 'Sponsor'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="seva-cause" className="sr-only">
                      Seva Cause
                    </label>
                    <select
                      id="seva-cause"
                      value={causeId}
                      onChange={(e) => {
                        const nextId = e.target.value;
                        setCauseId(nextId);
                        const found = CAUSES.find((c) => c.id === nextId);
                        if (found) {
                          setAmountInr(found.defaultAmount);
                          setCustomAmount('');
                        }
                      }}
                      className="w-full px-4 py-3 text-sm font-medium rounded-lg border border-[#D6CEBE] bg-[#FBF9F5] text-[#1C1917] focus:outline-none focus:border-[#9A3412]"
                    >
                      {CAUSES.map((c) => (
                        <option key={c.id} value={c.id}>
                          {lang === 'hi' ? c.name : c.nameEn}
                        </option>
                      ))}
                    </select>
                    <p className="text-xs text-[#57534E] mt-2">
                      {lang === 'hi' ? selectedCause.desc : selectedCause.descEn}
                      {dhamRef ? ` — ${dhamRef}` : ''}
                    </p>
                  </div>

                  <div>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                      {AMOUNTS.map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => {
                            setAmountInr(amt);
                            setCustomAmount('');
                          }}
                          className={`py-2.5 text-xs font-mono-tabular font-semibold rounded-lg border cursor-pointer transition-colors ${
                            customAmount === '' && amountInr === amt
                              ? 'bg-[#9A3412] text-white border-[#9A3412]'
                              : 'bg-[#FBF9F5] text-[#1C1917] border-[#D6CEBE] hover:border-[#9A3412]'
                          }`}
                        >
                          ₹{amt.toLocaleString('en-IN')}
                        </button>
                      ))}
                    </div>
                    <input
                      type="number"
                      min={101}
                      max={10000000}
                      value={customAmount}
                      onChange={(e) => setCustomAmount(e.target.value)}
                      placeholder={lang === 'hi' ? 'अन्य राशि लिखें (न्यूनतम ₹101)' : 'Enter custom INR amount (min ₹101)'}
                      className="mt-3 w-full px-4 py-2.5 text-sm font-mono-tabular rounded-lg border border-[#D6CEBE] bg-[#FBF9F5] text-[#1C1917] focus:outline-none focus:border-[#9A3412]"
                    />
                  </div>
                </div>

                {/* Step 2: Donor Details */}
                <div className="space-y-4">
                  <h3 className="text-base font-semibold text-[#1C1917] border-b border-[#E5DEC9] pb-3">
                    2. {lang === 'hi' ? 'दानदाता विवरण (80G ई-रसीद हेतु)' : 'Donor Details (for 80G E-Receipt)'}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="donor-name" className="block text-xs font-medium text-[#1C1917] mb-1">
                        {lang === 'hi' ? 'पूरा नाम *' : 'Full Name *'}
                      </label>
                      <input
                        id="donor-name"
                        type="text"
                        required
                        value={donorName}
                        onChange={(e) => setDonorName(e.target.value)}
                        placeholder={lang === 'hi' ? 'आपका शुभ नाम' : 'Full legal name'}
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D6CEBE] bg-[#FBF9F5] text-[#1C1917] focus:outline-none focus:border-[#9A3412]"
                      />
                    </div>
                    <div>
                      <label htmlFor="donor-phone" className="block text-xs font-medium text-[#1C1917] mb-1">
                        {lang === 'hi' ? 'मोबाइल नंबर *' : 'Indian Mobile Number *'}
                      </label>
                      <input
                        id="donor-phone"
                        type="tel"
                        required
                        maxLength={10}
                        value={donorPhone}
                        onChange={(e) => setDonorPhone(e.target.value.replace(/\D/g, ''))}
                        placeholder="98XXXXXXXX"
                        className="w-full px-3.5 py-2.5 text-sm font-mono-tabular rounded-lg border border-[#D6CEBE] bg-[#FBF9F5] text-[#1C1917] focus:outline-none focus:border-[#9A3412]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="donor-email" className="block text-xs font-medium text-[#1C1917] mb-1">
                        {lang === 'hi' ? 'ईमेल आईडी (रसीद भेजने हेतु) *' : 'Email Address (for receipt delivery) *'}
                      </label>
                      <input
                        id="donor-email"
                        type="email"
                        required
                        value={donorEmail}
                        onChange={(e) => setDonorEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D6CEBE] bg-[#FBF9F5] text-[#1C1917] focus:outline-none focus:border-[#9A3412]"
                      />
                    </div>
                    <div>
                      <label htmlFor="donor-city" className="block text-xs font-medium text-[#1C1917] mb-1">
                        {lang === 'hi' ? 'शहर / जिला' : 'City / District'}
                      </label>
                      <input
                        id="donor-city"
                        type="text"
                        value={donorCity}
                        onChange={(e) => setDonorCity(e.target.value)}
                        placeholder="Hisar, Haryana"
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D6CEBE] bg-[#FBF9F5] text-[#1C1917] focus:outline-none focus:border-[#9A3412]"
                      />
                    </div>
                    <div>
                      <label htmlFor="donor-pan" className="block text-xs font-medium text-[#1C1917] mb-1">
                        {lang === 'hi' ? 'PAN (80G कर-छूट हेतु, वैकल्पिक)' : 'PAN (80G Tax Benefit, optional)'}
                      </label>
                      <input
                        id="donor-pan"
                        type="text"
                        maxLength={10}
                        value={donorPan}
                        onChange={(e) => setDonorPan(e.target.value.toUpperCase())}
                        placeholder="ABCDE1234F"
                        className="w-full px-3.5 py-2.5 text-sm font-mono-tabular uppercase rounded-lg border border-[#D6CEBE] bg-[#FBF9F5] text-[#1C1917] focus:outline-none focus:border-[#9A3412]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="donor-gotra" className="block text-xs font-medium text-[#1C1917] mb-1">
                        {lang === 'hi' ? 'गोत्र / संकल्प नाम (वैकल्पिक)' : 'Gotra / Sankalp Name (optional)'}
                      </label>
                      <input
                        id="donor-gotra"
                        type="text"
                        value={donorGotra}
                        onChange={(e) => setDonorGotra(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D6CEBE] bg-[#FBF9F5] text-[#1C1917] focus:outline-none focus:border-[#9A3412]"
                      />
                    </div>
                  </div>
                </div>

                {/* Payment Method Cards */}
                <div className="space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#78350F]">
                    {lang === 'hi' ? 'पसंदीदा भुगतान माध्यम चुनें' : 'Choose Payment Method'}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {[
                      {
                        id: 'qr' as PaymentTab,
                        title: lang === 'hi' ? 'UPI QR स्कैन' : 'UPI QR Scan',
                        sub: 'GPay · PhonePe · Paytm',
                        icon: QrCode,
                      },
                      {
                        id: 'upi' as PaymentTab,
                        title: lang === 'hi' ? 'UPI ID / Intent' : 'UPI ID / Intent',
                        sub: 'name@bank · 1-Tap App',
                        icon: Smartphone,
                      },
                      {
                        id: 'bank' as PaymentTab,
                        title: lang === 'hi' ? 'बैंक ट्रांसफर' : 'Bank Account',
                        sub: 'NEFT · IMPS · RTGS',
                        icon: Landmark,
                      },
                    ].map(({ id, title, sub, icon: Icon }) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setPaymentChannel(id)}
                        className={`p-3.5 text-left rounded-lg border transition-all cursor-pointer ${
                          paymentChannel === id
                            ? 'border-[#9A3412] bg-[#FAF0E8] ring-1 ring-[#9A3412]'
                            : 'border-[#D6CEBE] bg-[#FBF9F5] hover:border-[#78350F]'
                        }`}
                      >
                        <Icon className="w-4 h-4 text-[#9A3412] mb-2" />
                        <p className="text-xs font-semibold text-[#1C1917]">{title}</p>
                        <p className="text-[11px] text-[#57534E] mt-0.5">{sub}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* DPDP Consent */}
                <label className="flex items-start gap-2.5 text-xs text-[#57534E] leading-relaxed cursor-pointer">
                  <input
                    type="checkbox"
                    checked={dpdpConsent}
                    onChange={(e) => setDpdpConsent(e.target.checked)}
                    className="mt-0.5 accent-[#9A3412]"
                  />
                  <span>
                    {lang === 'hi'
                      ? 'मैं DPDP अधिनियम (2023) के अंतर्गत 80G रसीद जारी करने व अभिलेख हेतु अपने विवरण के सुरक्षित उपयोग की सहमति देता/देती हूँ।'
                      : 'I consent to the processing of my details solely for issuing my 80G receipt and patron record under India’s DPDP Act, 2023.'}
                  </span>
                </label>

                {formError && (
                  <p className="text-xs text-[#9A3412] bg-red-50 border border-red-200 rounded-lg px-4 py-3">
                    {formError}
                  </p>
                )}
              </div>

              {/* Sticky Summary Card */}
              <div className="lg:col-span-5 lg:sticky lg:top-24 bg-white border border-[#E5DEC9] rounded-xl p-6 md:p-7 shadow-sm">
                <p className="text-xs uppercase tracking-[0.12em] text-[#78350F] font-medium pb-3 border-b border-[#E5DEC9]">
                  {lang === 'hi' ? 'सेवादान सारांश' : 'Donation Summary'}
                </p>

                <dl className="mt-4 space-y-3 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#57534E]">{lang === 'hi' ? 'प्रकल्प' : 'Cause'}</dt>
                    <dd className="font-medium text-[#1C1917] text-right">
                      {lang === 'hi' ? selectedCause.name : selectedCause.nameEn}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#57534E]">{lang === 'hi' ? 'भुगतान विधि' : 'Method'}</dt>
                    <dd className="text-[#1C1917] font-medium">
                      {paymentChannel === 'qr'
                        ? 'UPI QR Scan'
                        : paymentChannel === 'upi'
                        ? 'UPI ID / Intent'
                        : 'NEFT / IMPS / RTGS'}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#57534E]">{lang === 'hi' ? 'ई-रसीद ईमेल' : 'Receipt Email'}</dt>
                    <dd className="text-[#1C1917] text-right text-xs break-all">
                      {donorEmail.trim() || (lang === 'hi' ? 'ईमेल दर्ज करें' : 'Enter email')}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 pt-4 border-t border-[#E5DEC9] items-baseline">
                    <dt className="font-semibold text-[#1C1917]">{lang === 'hi' ? 'कुल देय राशि' : 'Total INR'}</dt>
                    <dd className="text-3xl font-mono-tabular font-semibold text-[#9A3412]">
                      ₹{effectiveAmount.toLocaleString('en-IN')}
                    </dd>
                  </div>
                </dl>

                <button
                  type="submit"
                  disabled={creatingOrder}
                  className="mt-6 w-full py-3.5 px-4 rounded-lg bg-[#9A3412] text-white text-sm font-semibold hover:bg-[#7C2D12] transition-colors disabled:opacity-60 inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  {creatingOrder && <Loader2 className="w-4 h-4 animate-spin" />}
                  {lang === 'hi'
                    ? `₹${effectiveAmount.toLocaleString('en-IN')} सुरक्षित भुगतान करें`
                    : `Pay ₹${effectiveAmount.toLocaleString('en-IN')} Securely`}
                </button>

                <div className="mt-5 pt-4 border-t border-[#E5DEC9] space-y-2 text-[11px] text-[#57534E]">
                  <p className="flex items-start gap-2">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#78350F] shrink-0 mt-0.5" />
                    <span>
                      {lang === 'hi'
                        ? 'सर्वर-साइड ऑर्डर निर्माण (INR → पैसे), HMAC-SHA256 वेबहुक सत्यापन एवं 80G ई-रसीद।'
                        : 'Server-side INR order creation, HMAC-SHA256 webhook verification & instant 80G slip.'}
                    </span>
                  </p>
                  <p className="pl-5 text-[#78716C]">
                    TLS 1.3 · HSTS · CSP · Zero Card/UPI Storage
                  </p>
                </div>
              </div>
            </form>
          </div>
        </section>

        <SpiritualArticlesSection lang={lang} />
        <DevoteeDirectorySection
          lang={lang}
          devotees={devotees}
          loading={devoteesLoading}
          error={devoteesError}
          onRetry={fetchDevotees}
        />
      </main>

      {/* Quiet Editorial Footer with Original Logo */}
      <footer className="relative z-10 bg-[#1C1917] text-stone-300 border-t border-stone-800">
        <div className="max-w-6xl mx-auto px-5 md:px-8 py-14 grid grid-cols-1 md:grid-cols-3 gap-10">
          <div>
            <div className="flex items-center gap-2.5">
              <img src={MEDIA.logo} alt="श्रीहरि" className="w-9 h-9 rounded object-contain" />
              <p className="text-lg font-semibold text-white">ज्योतिर्मठ संस्थान • हरियाणा</p>
            </div>
            <p className="text-sm text-stone-400 mt-3 leading-relaxed">
              बालसमंद–चौधरीवास रोड, सरसाना, हिसार (हरियाणा) — हरियाणा परिक्रमा सह 24 अवतार दर्शन एवं पंचदेव श्रीराम मंदिर प्रकल्प।
            </p>
          </div>
          <div className="text-sm space-y-2">
            <p className="text-xs uppercase tracking-[0.12em] text-stone-400 mb-3">
              {lang === 'hi' ? 'संपर्क सूत्र' : 'Contact'}
            </p>
            <p className="font-mono-tabular">+91 91111 09772</p>
            <p>seva@jyotirmathharyana.org</p>
            <p className="text-xs text-stone-400 pt-2 font-mono-tabular">
              80G: AAATJ2408G20251 · 12A: AAATJ2408GE2025
            </p>
          </div>
          <div className="text-sm space-y-2">
            <p className="text-xs uppercase tracking-[0.12em] text-stone-400 mb-3">
              {lang === 'hi' ? 'प्रमुख अनुभाग' : 'Navigation'}
            </p>
            <div className="grid grid-cols-2 gap-2">
              {navLinks.map((item) => (
                <a key={item.href} href={item.href} className="hover:text-white transition-colors">
                  {item.label}
                </a>
              ))}
              <a href="#seva-checkout" className="hover:text-white transition-colors">
                {lang === 'hi' ? 'सेवादान' : 'Offer Seva'}
              </a>
            </div>
          </div>
        </div>
        <div className="border-t border-stone-800 py-5 px-5 md:px-8 text-center text-xs text-stone-500">
          © {new Date().getFullYear()} ज्योतिर्मठ संस्थान • हरियाणा। सर्वाधिकार सुरक्षित।
        </div>
      </footer>

      {/* Modals & Drawers */}
      <AvatarModal
        avatar={selectedAvatar}
        lang={lang}
        onClose={() => setSelectedAvatar(null)}
        onDonateForAvatar={handleDonateForAvatar}
      />

      <RazorpayModal
        order={activeOrder}
        lang={lang}
        onClose={() => setActiveOrder(null)}
        onSettled={handlePaymentSettled}
        onNotify={showToast}
      />

      <ReceiptModal
        receipt={receipt}
        lang={lang}
        onClose={() => setReceipt(null)}
        onOpenAccount={() => setAccountOpen(true)}
        onNotify={showToast}
      />

      <AccountLedgerDrawer
        open={accountOpen}
        lang={lang}
        user={user}
        onClose={() => setAccountOpen(false)}
        onViewReceipt={(r) => setReceipt(r)}
        onNotify={showToast}
      />

      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] px-5 py-2.5 rounded-md bg-[#1C1917] text-white text-xs font-medium shadow-lg"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
