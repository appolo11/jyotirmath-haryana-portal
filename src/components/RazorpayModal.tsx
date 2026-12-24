import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  ExternalLink,
  Landmark,
  Loader2,
  QrCode,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react';
import { QrCodeSvg } from './QrCodeSvg';
import { type Lang, type ReceiptData } from '../data/templeData';

export type PaymentTab = 'qr' | 'upi' | 'bank';

export interface ActiveOrderData {
  orderId: string;
  amountInr: number;
  amountPaise: number;
  currency: string;
  causeName: string;
  virtualAccountNo: string;
  virtualIfsc: string;
  upiUri: string;
  razorpayKeyId: string | null;
  razorpayMode: string;
  donorName: string;
  donorEmail: string;
  donorPhone: string;
  donorPan: string;
  initialTab: PaymentTab;
}

interface RazorpayModalProps {
  order: ActiveOrderData | null;
  lang: Lang;
  onClose: () => void;
  onSettled: (receipt: ReceiptData, duplicateIgnored: boolean, signaturePreview: string) => void;
  onNotify: (msg: string) => void;
}

interface RazorpaySdkResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpaySdkInstance {
  open: () => void;
}

interface RazorpayWindow extends Window {
  Razorpay?: new (options: Record<string, unknown>) => RazorpaySdkInstance;
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if ((window as RazorpayWindow).Razorpay) {
      resolve(true);
      return;
    }
    const existing = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(true));
      existing.addEventListener('error', () => resolve(false));
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

const TEST_VPAS = [
  { vpa: 'success@razorpay', label: 'Success' },
  { vpa: 'failure@razorpay', label: 'Failure' },
];

export function RazorpayModal({ order, lang, onClose, onSettled, onNotify }: RazorpayModalProps) {
  const [tab, setTab] = useState<PaymentTab>('qr');
  const [upiId, setUpiId] = useState('success@razorpay');
  const [countdownSec, setCountdownSec] = useState(300);
  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    if (!order) return;
    setTab(order.initialTab);
    setCountdownSec(300);
    setProcessing(false);
    setErrorMsg(null);
    setCopiedKey(null);
    document.body.style.overflow = 'hidden';

    const timer = window.setInterval(() => {
      setCountdownSec((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !processing) onClose();
    };
    window.addEventListener('keydown', onKey);

    return () => {
      document.body.style.overflow = '';
      window.clearInterval(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, [order, onClose, processing]);

  if (!order) return null;

  const mins = String(Math.floor(countdownSec / 60)).padStart(2, '0');
  const secs = String(countdownSec % 60).padStart(2, '0');
  const isLiveMode = order.razorpayMode.toLowerCase().includes('live');
  const hasRazorpayKey = Boolean(order.razorpayKeyId);

  const launchOfficialRazorpayCheckout = async () => {
    if (!order.razorpayKeyId) return;
    setProcessing(true);
    setErrorMsg(null);
    const loaded = await loadRazorpayScript();
    const RzpCtor = (window as RazorpayWindow).Razorpay;
    if (!loaded || !RzpCtor) {
      setProcessing(false);
      setErrorMsg(
        lang === 'hi'
          ? 'Razorpay Checkout SDK लोड नहीं हो सका।'
          : 'Unable to load Razorpay Checkout SDK.'
      );
      return;
    }

    const rzp = new RzpCtor({
      key: order.razorpayKeyId,
      amount: order.amountPaise,
      currency: 'INR',
      name: 'ज्योतिर्मठ संस्थान • हरियाणा',
      description: order.causeName,
      order_id: order.orderId,
      prefill: {
        name: order.donorName,
        email: order.donorEmail,
        contact: order.donorPhone,
      },
      theme: { color: '#9A3412' },
      handler: async (response: RazorpaySdkResponse) => {
        try {
          const resp = await fetch('/api/v1/payments/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(response),
          });
          const json = (await resp.json()) as {
            ok?: boolean;
            error?: string;
            duplicateIgnored?: boolean;
            signaturePreview?: string;
            receipt?: ReceiptData;
          };
          if (!resp.ok || !json.ok || !json.receipt) {
            setErrorMsg(json.error || 'Razorpay signature verification failed.');
            return;
          }
          onSettled(json.receipt, Boolean(json.duplicateIgnored), json.signaturePreview || '');
        } catch {
          setErrorMsg('Unable to verify Razorpay signature with server.');
        } finally {
          setProcessing(false);
        }
      },
      modal: {
        ondismiss: () => setProcessing(false),
      },
    });
    rzp.open();
  };

  const copyValue = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      onNotify(lang === 'hi' ? 'कॉपी किया गया।' : 'Copied to clipboard.');
      window.setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      onNotify(lang === 'hi' ? 'कॉपी नहीं हो सका।' : 'Unable to copy.');
    }
  };

  const settleOnServer = async (
    outcome: 'success' | 'failure',
    methodLabel: string,
    webhookEventName: 'payment.captured' | 'payment.failed' | 'virtual_account.credited',
    paymentRef: string
  ) => {
    setProcessing(true);
    setErrorMsg(null);
    try {
      const resp = await fetch('/api/v1/test-checkout/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: order.orderId,
          outcome,
          methodLabel,
          webhookEventName,
          paymentRef,
        }),
      });
      const json = (await resp.json()) as {
        ok?: boolean;
        error?: string;
        duplicateIgnored?: boolean;
        signaturePreview?: string;
        receipt?: ReceiptData | null;
      };
      if (!resp.ok || !json.ok || !json.receipt) {
        setErrorMsg(json.error || 'Payment verification failed.');
        return;
      }

      if (outcome === 'failure') {
        setErrorMsg(
          lang === 'hi'
            ? `भुगतान असफल (${webhookEventName}) — सर्वर ने HMAC-SHA256 हस्ताक्षर सत्यापित कर स्थिति सुरक्षित की।`
            : `Payment failed (${webhookEventName}) — server verified signature and recorded the attempt.`
        );
        return;
      }

      onSettled(json.receipt, Boolean(json.duplicateIgnored), json.signaturePreview || 'verified');
    } catch {
      setErrorMsg(
        lang === 'hi'
          ? 'सर्वर से संपर्क नहीं हो सका। कृपया पुनः प्रयास करें।'
          : 'Could not reach server for payment verification. Please retry.'
      );
    } finally {
      setProcessing(false);
    }
  };

  const handleUpiPay = () => {
    const clean = upiId.trim().toLowerCase();
    if (!/^[\w.-]+@[\w.-]+$/.test(clean)) {
      setErrorMsg(
        lang === 'hi'
          ? 'कृपया वैध UPI ID दर्ज करें (जैसे name@okaxis या name@ybl)।'
          : 'Please enter a valid UPI ID (e.g. name@okaxis or name@ybl).'
      );
      return;
    }
    const outcome = clean.startsWith('failure') ? 'failure' : 'success';
    settleOnServer(
      outcome,
      `UPI Collect (${clean})`,
      outcome === 'success' ? 'payment.captured' : 'payment.failed',
      `pay_UPI${Math.floor(100000 + Math.random() * 900000)}`
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !processing) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="rzp-modal-title"
        className="bg-white border border-[#D6CEBE] rounded-xl max-w-lg w-full max-h-[92vh] overflow-y-auto shadow-2xl"
      >
        {/* Clean Header */}
        <div className="bg-[#1C1917] text-white px-6 py-5 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-[0.12em] text-stone-300">
              {order.razorpayMode} · {lang === 'hi' ? 'चरण 3 / 3' : 'Step 3 of 3'}
            </p>
            <h3 id="rzp-modal-title" className="text-lg font-semibold truncate mt-0.5">
              ₹{order.amountInr.toLocaleString('en-IN')} · {order.causeName}
            </h3>
            <p className="text-xs text-stone-300 truncate mt-0.5">
              {order.donorName} · {order.donorEmail}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close checkout"
            disabled={processing}
            onClick={onClose}
            className="p-2 rounded-md text-stone-300 hover:bg-white/10 hover:text-white cursor-pointer shrink-0 disabled:opacity-40"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Official Razorpay Checkout.js Launcher (when rzp_test_ / rzp_live_ keys are set) */}
        {hasRazorpayKey && (
          <div className="px-6 py-4 bg-emerald-50 border-b border-emerald-200 flex items-center justify-between gap-3">
            <div className="text-xs text-emerald-950">
              <p className="font-semibold">Official Razorpay Checkout Ready</p>
              <p className="opacity-85">
                Returns real <span className="font-mono-tabular">razorpay_signature</span> verified on server.
              </p>
            </div>
            <button
              type="button"
              disabled={processing}
              onClick={launchOfficialRazorpayCheckout}
              className="px-3.5 py-2 rounded-md bg-emerald-800 text-white text-xs font-semibold hover:bg-emerald-900 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              {processing ? 'Opening…' : 'Open Razorpay'}
            </button>
          </div>
        )}

        {/* Intuitive Payment Method Selector */}
        <div className="p-4 bg-[#FBF9F5] border-b border-[#E5DEC9]">
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'qr' as PaymentTab, label: lang === 'hi' ? 'QR स्कैन' : 'Scan QR', icon: QrCode },
              { id: 'upi' as PaymentTab, label: 'UPI ID', icon: Smartphone },
              { id: 'bank' as PaymentTab, label: lang === 'hi' ? 'बैंक ट्रांसफर' : 'Bank NEFT', icon: Landmark },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setTab(id);
                  setErrorMsg(null);
                }}
                className={`py-2.5 px-2 rounded-lg text-xs font-semibold flex flex-col items-center gap-1 border transition-all cursor-pointer ${
                  tab === id
                    ? 'bg-white border-[#9A3412] text-[#9A3412] shadow-sm'
                    : 'bg-transparent border-transparent text-[#57534E] hover:bg-white/70'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="p-6">
          {errorMsg && (
            <div className="mb-4 p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-900 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-700" />
              <span>{errorMsg}</span>
            </div>
          )}

          {tab === 'qr' && (
            <div className="space-y-5 text-center">
              <div className="inline-flex flex-col items-center p-4 bg-[#FBF9F5] border border-[#D6CEBE] rounded-xl">
                <QrCodeSvg text={order.upiUri} size={180} />
                <p className="text-xs font-mono-tabular text-[#57534E] mt-2.5">
                  {lang === 'hi' ? 'वैधता समय' : 'Expires in'} <strong className="text-[#1C1917]">{mins}:{secs}</strong>
                </p>
              </div>

              <div className="text-xs text-[#57534E] space-y-1">
                <p className="font-medium text-[#1C1917]">
                  {lang === 'hi'
                    ? 'Google Pay, PhonePe, Paytm या BHIM से स्कैन करें'
                    : 'Scan using Google Pay, PhonePe, Paytm, or BHIM'}
                </p>
                <p>
                  {lang === 'hi'
                    ? `राशि ₹${order.amountInr.toLocaleString('en-IN')} स्वतः लॉक है — अलग से राशि भरने की आवश्यकता नहीं।`
                    : `Amount ₹${order.amountInr.toLocaleString('en-IN')} is pre-locked inside the QR code.`}
                </p>
              </div>

              {!isLiveMode && (
                <div className="pt-2 space-y-2.5">
                  <button
                    type="button"
                    disabled={processing}
                    onClick={() =>
                      settleOnServer(
                        'success',
                        'UPI Dynamic QR Scan',
                        'payment.captured',
                        `pay_QR${Math.floor(100000 + Math.random() * 900000)}`
                      )
                    }
                    className="w-full py-3.5 rounded-lg bg-[#9A3412] text-white text-sm font-semibold hover:bg-[#7C2D12] disabled:opacity-60 inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {processing && <Loader2 className="w-4 h-4 animate-spin" />}
                    {lang === 'hi' ? 'मैंने भुगतान कर दिया — रसीद प्राप्त करें' : 'I Have Paid — Verify & Get Receipt'}
                  </button>
                  <button
                    type="button"
                    disabled={processing}
                    onClick={() =>
                      settleOnServer(
                        'failure',
                        'UPI Dynamic QR Scan',
                        'payment.failed',
                        `pay_QR${Math.floor(100000 + Math.random() * 900000)}`
                      )
                    }
                    className="w-full py-2 text-xs text-[#78716C] hover:text-[#9A3412] cursor-pointer"
                  >
                    {lang === 'hi' ? 'असफल भुगतान टेस्ट करें (Sandbox)' : 'Simulate failed payment (Sandbox)'}
                  </button>
                </div>
              )}
            </div>
          )}

          {tab === 'upi' && (
            <div className="space-y-5">
              <div className="bg-[#FBF9F5] border border-[#E5DEC9] rounded-lg p-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-[#1C1917]">
                    {lang === 'hi' ? 'सीधे मोबाइल UPI ऐप खोलें' : 'Open UPI App Directly'}
                  </p>
                  <p className="text-xs text-[#57534E] mt-0.5">
                    {lang === 'hi' ? 'वन-टैप UPI Intent भुगतान' : 'One-tap GPay / PhonePe / BHIM launch'}
                  </p>
                </div>
                <a
                  href={order.upiUri}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#1C1917] text-white text-xs font-medium hover:bg-[#292524] whitespace-nowrap shrink-0"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  {lang === 'hi' ? 'ऐप खोलें' : 'Launch'}
                </a>
              </div>

              <div>
                <label htmlFor="rzp-upi-input" className="block text-xs font-semibold text-[#1C1917] mb-1.5">
                  {lang === 'hi' ? 'या अपनी UPI ID लिखें' : 'Or pay using your UPI ID'}
                </label>
                <input
                  id="rzp-upi-input"
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="name@okicici"
                  className="w-full px-4 py-3 text-sm font-mono-tabular rounded-lg border border-[#D6CEBE] bg-white text-[#1C1917] focus:outline-none focus:border-[#9A3412]"
                />
                {!isLiveMode && (
                  <div className="flex flex-wrap items-center gap-3 mt-2 text-[11px] text-[#78716C]">
                    <span>Sandbox VPAs:</span>
                    {TEST_VPAS.map((t) => (
                      <button
                        key={t.vpa}
                        type="button"
                        onClick={() => setUpiId(t.vpa)}
                        className="font-mono-tabular text-[#9A3412] underline underline-offset-2 cursor-pointer"
                      >
                        {t.vpa}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {!isLiveMode && (
                <button
                  type="button"
                  disabled={processing}
                  onClick={handleUpiPay}
                  className="w-full py-3.5 rounded-lg bg-[#9A3412] text-white text-sm font-semibold hover:bg-[#7C2D12] disabled:opacity-60 inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  {processing && <Loader2 className="w-4 h-4 animate-spin" />}
                  {lang === 'hi'
                    ? `₹${order.amountInr.toLocaleString('en-IN')} सत्यापित करें`
                    : `Verify & Pay ₹${order.amountInr.toLocaleString('en-IN')}`}
                </button>
              )}
            </div>
          )}

          {tab === 'bank' && (
            <div className="space-y-4">
              <p className="text-xs text-[#57534E] leading-relaxed">
                {lang === 'hi'
                  ? 'अपने बैंक ऐप से नीचे दिए गए वर्चुअल खाते में NEFT / IMPS / RTGS द्वारा राशि भेजें। भुगतान स्वतः सत्यापित होकर रसीद जारी हो जाएगी।'
                  : 'Transfer the exact amount via NEFT, IMPS, or RTGS to this order-specific virtual bank account for automatic reconciliation.'}
              </p>

              <dl className="bg-[#FBF9F5] border border-[#E5DEC9] rounded-lg divide-y divide-[#E5DEC9] text-sm">
                <div className="flex items-center justify-between px-4 py-3">
                  <dt className="text-xs text-[#57534E]">{lang === 'hi' ? 'लाभार्थी नाम' : 'Beneficiary'}</dt>
                  <dd className="font-semibold text-[#1C1917] text-right">Jyotirmath Sansthan Haryana</dd>
                </div>
                <div className="flex items-center justify-between px-4 py-3">
                  <dt className="text-xs text-[#57534E]">{lang === 'hi' ? 'खाता संख्या' : 'Account No.'}</dt>
                  <dd className="inline-flex items-center gap-2 font-mono-tabular font-semibold text-[#1C1917]">
                    {order.virtualAccountNo}
                    <button
                      type="button"
                      aria-label="Copy account number"
                      onClick={() => copyValue('acct', order.virtualAccountNo)}
                      className="text-[#57534E] hover:text-[#9A3412] cursor-pointer"
                    >
                      {copiedKey === 'acct' ? <Check className="w-4 h-4 text-emerald-700" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </dd>
                </div>
                <div className="flex items-center justify-between px-4 py-3">
                  <dt className="text-xs text-[#57534E]">IFSC</dt>
                  <dd className="inline-flex items-center gap-2 font-mono-tabular font-semibold text-[#1C1917]">
                    {order.virtualIfsc}
                    <button
                      type="button"
                      aria-label="Copy IFSC"
                      onClick={() => copyValue('ifsc', order.virtualIfsc)}
                      className="text-[#57534E] hover:text-[#9A3412] cursor-pointer"
                    >
                      {copiedKey === 'ifsc' ? <Check className="w-4 h-4 text-emerald-700" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </dd>
                </div>
                <div className="flex items-center justify-between px-4 py-3">
                  <dt className="text-xs text-[#57534E]">{lang === 'hi' ? 'देय राशि' : 'Exact Amount'}</dt>
                  <dd className="font-mono-tabular font-bold text-[#9A3412]">
                    ₹{order.amountInr.toLocaleString('en-IN')}.00
                  </dd>
                </div>
              </dl>

              {!isLiveMode && (
                <button
                  type="button"
                  disabled={processing}
                  onClick={() =>
                    settleOnServer(
                      'success',
                      'Smart Collect NEFT/IMPS',
                      'virtual_account.credited',
                      `pay_VA${Math.floor(100000 + Math.random() * 900000)}`
                    )
                  }
                  className="w-full py-3.5 rounded-lg bg-[#9A3412] text-white text-sm font-semibold hover:bg-[#7C2D12] disabled:opacity-60 inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  {processing && <Loader2 className="w-4 h-4 animate-spin" />}
                  {lang === 'hi' ? 'ट्रांसफर पूर्ण — रसीद सत्यापित करें' : 'Confirm Transfer & Issue Receipt'}
                </button>
              )}
            </div>
          )}

          <div className="mt-5 pt-4 border-t border-[#E5DEC9] flex items-center justify-center gap-2 text-[11px] text-[#78716C]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#78350F] shrink-0" />
            <span>
              {lang === 'hi'
                ? 'सुरक्षित HMAC-SHA256 सत्यापन · Order ID:'
                : 'HMAC-SHA256 Verified · Order ID:'}{' '}
              <span className="font-mono-tabular">{order.orderId}</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
