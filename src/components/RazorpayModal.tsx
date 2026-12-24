import { useEffect, useState } from 'react';
import { QrCodeSvg } from './QrCodeSvg';

export type PaymentOutcome = 'success' | 'failure' | 'pending';

interface RazorpayModalProps {
  open: boolean;
  orderId: string;
  orderRand: number;
  amount: number;
  onClose: () => void;
  onOpenWebhookLogs: () => void;
  onShowToast: (msg: string) => void;
  onSettleWebhook: (
    outcome: 'success' | 'failure',
    methodLabel: string,
    payRef: string,
    webhookEventName: string
  ) => Promise<void>;
}

export function RazorpayModal({
  open,
  orderId,
  orderRand,
  amount,
  onClose,
  onOpenWebhookLogs,
  onShowToast,
  onSettleWebhook,
}: RazorpayModalProps) {
  const [activeTab, setActiveTab] = useState<'qr' | 'vpa' | 'bank'>('qr');
  const [viewMode, setViewMode] = useState<'tabs' | 'processing' | 'error'>('tabs');
  const [processingMsg, setProcessingMsg] = useState('भुगतान सत्यापित किया जा रहा है...');
  const [errorTitle, setErrorTitle] = useState('भुगतान असफल रहा');
  const [errorDesc, setErrorDesc] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(300);
  const [qrOutcome, setQrOutcome] = useState<PaymentOutcome>('success');
  const [vpaInput, setVpaInput] = useState('success@razorpay');

  useEffect(() => {
    if (!open) return;
    setActiveTab('qr');
    setViewMode('tabs');
    setSecondsLeft(300);
    const handle = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(handle);
  }, [open, orderId]);

  if (!open) return null;

  const upiUri = `upi://pay?pa=jyotirmath.haryana@rzp&pn=Jyotirmath+Sansthan&am=${amount}&cu=INR&tr=${orderId}`;
  const virtualAccountNo = `22233300${orderRand}`;
  const formattedTimer = `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(
    secondsLeft % 60
  ).padStart(2, '0')}`;

  const copyValue = (text: string, msg: string) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(() => onShowToast(`📋 ${msg}`))
        .catch(() => onShowToast('Copy failed'));
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        onShowToast(`📋 ${msg}`);
      } catch {
        onShowToast('Copy failed');
      }
      document.body.removeChild(ta);
    }
  };

  const runSettlement = (
    outcome: 'success' | 'failure',
    methodLabel: string,
    payRef: string,
    webhookEventName: string,
    delayMs: number,
    waitMsg: string
  ) => {
    setProcessingMsg(waitMsg);
    setViewMode('processing');
    window.setTimeout(async () => {
      await onSettleWebhook(outcome, methodLabel, payRef, webhookEventName);
      if (outcome === 'failure') {
        setErrorTitle('भुगतान असफल रहा (Test Failure)');
        setErrorDesc(
          `Order ${orderId} के लिए बैंक द्वारा लेनदेन अस्वीकार किया गया। Webhook (payment.failed) लॉग किया गया।`
        );
        setViewMode('error');
      }
    }, delayMs);
  };

  const executeQrSimulation = () => {
    const payId = `pay_QR${Math.floor(100000 + Math.random() * 900000)}`;
    if (qrOutcome === 'pending') {
      runSettlement(
        'success',
        'UPI QR Code Scan (Delayed Webhook)',
        payId,
        'payment.captured',
        2400,
        'लंबित (Pending) — देरी से आने वाले Razorpay Webhook की प्रतीक्षा...'
      );
    } else {
      runSettlement(
        qrOutcome,
        'UPI QR Code Scan',
        payId,
        qrOutcome === 'success' ? 'payment.captured' : 'payment.failed',
        1100,
        'UPI QR भुगतान सत्यापित किया जा रहा है...'
      );
    }
  };

  const executeVpaSimulation = () => {
    const vpa = vpaInput.trim();
    if (!/^[a-zA-Z0-9.\-_]{2,}@[a-zA-Z]{2,}$/.test(vpa)) {
      onShowToast('कृपया वैध UPI ID दर्ज करें');
      return;
    }
    const payId = `pay_UPI${Math.floor(100000 + Math.random() * 900000)}`;
    if (vpa.toLowerCase().startsWith('failure')) {
      runSettlement(
        'failure',
        `UPI ID (${vpa})`,
        payId,
        'payment.failed',
        1100,
        `${vpa} पर UPI कलेक्ट भेजा गया...`
      );
    } else if (vpa.toLowerCase().startsWith('pending')) {
      runSettlement(
        'success',
        `UPI ID (${vpa})`,
        payId,
        'payment.captured',
        2400,
        `${vpa} — लंबित स्थिति से Webhook पुष्टि प्रतीक्षित...`
      );
    } else {
      runSettlement(
        'success',
        `UPI ID (${vpa})`,
        payId,
        'payment.captured',
        1100,
        `${vpa} द्वारा UPI भुगतान सत्यापित हो रहा है...`
      );
    }
  };

  const executeBankSimulation = () => {
    const utr = `HDFCR520261224${Math.floor(100000 + Math.random() * 900000)}`;
    runSettlement(
      'success',
      'Smart Collect Bank (NEFT/IMPS)',
      utr,
      'virtual_account.credited',
      1300,
      'Razorpay Smart Collect 2.0 द्वारा NEFT/IMPS UTR स्वतः मिलान हो रहा है...'
    );
  };

  return (
    <div className="jsh-modal-backdrop">
      <div className="jsh-modal-box">
        <div className="jsh-rzp-header">
          <div>
            <span className="bg-[#FACC15] text-[#1E293B] px-2 py-0.5 rounded-md text-[10px] font-extrabold tracking-[0.05em]">
              RAZORPAY TEST MODE • rzp_test_Jyotirmath24Hry
            </span>
            <h3 className="text-[17px] mt-1.5 text-white font-bold">
              ज्योतिर्मठ संस्थान हरियाणा ट्रस्ट
            </h3>
            <div className="font-mono-code text-[11.5px] text-[#93C5FD] mt-0.5">
              Order: {orderId}
            </div>
          </div>
          <div className="text-right">
            <div className="text-[24px] font-extrabold text-[#FDE047]">
              ₹{amount.toLocaleString('en-IN')}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="bg-transparent border-0 text-[#CBD5E1] text-[12px] cursor-pointer underline mt-1"
            >
              बंद करें ✕
            </button>
          </div>
        </div>

        <div className="jsh-rzp-tabs">
          <button
            type="button"
            className={`jsh-rzp-tab ${activeTab === 'qr' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('qr');
              setViewMode('tabs');
            }}
          >
            📱 UPI QR स्कैन
          </button>
          <button
            type="button"
            className={`jsh-rzp-tab ${activeTab === 'vpa' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('vpa');
              setViewMode('tabs');
            }}
          >
            ⚡ UPI ID (VPA)
          </button>
          <button
            type="button"
            className={`jsh-rzp-tab ${activeTab === 'bank' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('bank');
              setViewMode('tabs');
            }}
          >
            🏦 बैंक खाता (NEFT)
          </button>
        </div>

        <div className="p-5">
          {viewMode === 'tabs' && activeTab === 'qr' && (
            <div>
              <div className="flex justify-between items-center bg-[#FFFBEB] border border-[#FDE68A] px-3 py-2 rounded-[10px] text-[12px] mb-3.5">
                <span className="font-bold text-[#92400E]">डायनामिक अमाउंट-लॉक्ड UPI QR</span>
                <span className="font-mono-code font-extrabold text-[var(--saffron)]">
                  ⏱️ {formattedTimer}
                </span>
              </div>
              <div className="text-center p-4 bg-[var(--ivory)] border border-[rgba(200,138,46,0.35)] rounded-2xl">
                <div className="inline-block p-2.5 bg-white rounded-xl border border-[#E2E8F0]">
                  <QrCodeSvg text={upiUri} size={156} />
                </div>
                <div className="font-mono-code text-[10px] text-[#64748B] mt-2 break-all">
                  {upiUri}
                </div>
                <div className="flex justify-center gap-2 mt-2.5 text-[11px] font-extrabold">
                  <span className="bg-white px-2.5 py-1 rounded-md border border-[#E2E8F0]">GPay</span>
                  <span className="bg-white px-2.5 py-1 rounded-md border border-[#E2E8F0]">PhonePe</span>
                  <span className="bg-white px-2.5 py-1 rounded-md border border-[#E2E8F0]">Paytm</span>
                  <span className="bg-white px-2.5 py-1 rounded-md border border-[#E2E8F0]">BHIM</span>
                </div>
              </div>
              <div className="mt-3.5 flex justify-between items-center gap-2.5 bg-[#F8FAFC] px-3 py-2.5 rounded-[10px] border border-[#E2E8F0] text-[12px]">
                <strong>टेस्ट परिणाम चुनें:</strong>
                <select
                  value={qrOutcome}
                  onChange={(e) => setQrOutcome(e.target.value as PaymentOutcome)}
                  className="px-2.5 py-1.5 rounded-lg border border-[#CBD5E1] font-bold bg-white"
                >
                  <option value="success">सफल (Success)</option>
                  <option value="failure">असफल (Failure)</option>
                  <option value="pending">लंबित → देरी से Webhook पुष्टि</option>
                </select>
              </div>
              <button
                type="button"
                className="jsh-btn jsh-btn-primary w-full mt-3.5"
                onClick={executeQrSimulation}
              >
                सिमुलेट QR स्कैन एवं भुगतान (Test Mode)
              </button>
            </div>
          )}

          {viewMode === 'tabs' && activeTab === 'vpa' && (
            <div>
              <div className="jsh-field">
                <label>अपना UPI ID (VPA) दर्ज करें</label>
                <input
                  type="text"
                  value={vpaInput}
                  onChange={(e) => setVpaInput(e.target.value)}
                  placeholder="name@okaxis"
                />
              </div>
              <div className="mt-3">
                <div className="text-[11.5px] font-bold text-[#475569] mb-2">
                  Razorpay आधिकारिक टेस्ट हैंडल्स (1-Click):
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="jsh-filter-pill !bg-[#ECFDF5] !text-[#065F46] !border-[#A7F3D0]"
                    onClick={() => setVpaInput('success@razorpay')}
                  >
                    ✓ success@razorpay
                  </button>
                  <button
                    type="button"
                    className="jsh-filter-pill !bg-[#FEF2F2] !text-[#991B1B] !border-[#FECACA]"
                    onClick={() => setVpaInput('failure@razorpay')}
                  >
                    ✕ failure@razorpay
                  </button>
                  <button
                    type="button"
                    className="jsh-filter-pill !bg-[#FFFBEB] !text-[#92400E] !border-[#FDE68A]"
                    onClick={() => setVpaInput('pending@razorpay')}
                  >
                    ⏳ pending@razorpay
                  </button>
                </div>
              </div>
              <button
                type="button"
                className="jsh-btn jsh-btn-primary w-full mt-[18px]"
                onClick={executeVpaSimulation}
              >
                वेरिफाई एवं UPI कलेक्ट भेजें
              </button>
            </div>
          )}

          {viewMode === 'tabs' && activeTab === 'bank' && (
            <div>
              <div className="bg-[#EFF6FF] border border-[#BFDBFE] text-[#1E3A8A] px-3 py-2.5 rounded-[10px] text-[12px] mb-3.5">
                <strong>Razorpay Smart Collect 2.0:</strong> नीचे दिए गए यूनिक वर्चुअल बैंक खाते में NEFT / IMPS / RTGS द्वारा राशि भेजें। भुगतान स्वतः वेरिफाई होकर रसीद बन जाएगी।
              </div>
              <div className="bg-[var(--ivory)] border border-[rgba(200,138,46,0.35)] rounded-[14px] p-3.5 flex flex-col gap-2.5 text-[13px]">
                <div className="flex justify-between items-center border-b border-[rgba(200,138,46,0.2)] pb-2">
                  <span className="text-[var(--ink-muted)]">लाभार्थी (Beneficiary)</span>
                  <strong className="text-right">Jyotirmath Sansthan Haryana 80G Trust</strong>
                </div>
                <div className="flex justify-between items-center border-b border-[rgba(200,138,46,0.2)] pb-2">
                  <span className="text-[var(--ink-muted)]">वर्चुअल खाता संख्या</span>
                  <div className="flex items-center gap-1.5">
                    <strong className="font-mono-code text-[var(--saffron)]">
                      {virtualAccountNo}
                    </strong>
                    <button
                      type="button"
                      className="jsh-lang-btn !px-2 !py-0.5 !text-[11px]"
                      onClick={() => copyValue(virtualAccountNo, 'खाता संख्या कॉपी हुई')}
                    >
                      Copy
                    </button>
                  </div>
                </div>
                <div className="flex justify-between items-center border-b border-[rgba(200,138,46,0.2)] pb-2">
                  <span className="text-[var(--ink-muted)]">IFSC कोड</span>
                  <div className="flex items-center gap-1.5">
                    <strong className="font-mono-code">RAZR0000001</strong>
                    <button
                      type="button"
                      className="jsh-lang-btn !px-2 !py-0.5 !text-[11px]"
                      onClick={() => copyValue('RAZR0000001', 'IFSC कोड कॉपी हुआ')}
                    >
                      Copy
                    </button>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[var(--ink-muted)]">बैंक एवं सटीक राशि</span>
                  <strong>
                    RBL / Razorpay Virtual •{' '}
                    <span className="text-[var(--saffron)]">
                      ₹{amount.toLocaleString('en-IN')}
                    </span>
                  </strong>
                </div>
              </div>
              <button
                type="button"
                className="jsh-btn jsh-btn-primary w-full mt-4"
                onClick={executeBankSimulation}
              >
                🏦 Simulate NEFT/IMPS Transfer &amp; Auto-Reconcile
              </button>
            </div>
          )}

          {viewMode === 'processing' && (
            <div className="text-center py-[34px] px-3">
              <div className="text-[36px] mb-2.5">⏳</div>
              <div className="font-extrabold text-[var(--maroon)] text-[15px]">
                {processingMsg}
              </div>
              <div className="text-[12px] text-[var(--ink-muted)] mt-1.5">
                HMAC-SHA256 वेबहुक सिग्नेचर एवं बैंक पुष्टि प्रतीक्षित
              </div>
            </div>
          )}

          {viewMode === 'error' && (
            <div className="text-center py-6 px-3">
              <div className="text-[38px]">❌</div>
              <h4 className="text-[var(--danger)] mt-2 font-bold">{errorTitle}</h4>
              <p className="text-[13px] text-[var(--ink-muted)] mt-1.5">{errorDesc}</p>
              <div className="mt-4 flex justify-center gap-2.5">
                <button
                  type="button"
                  className="jsh-btn jsh-btn-primary"
                  onClick={() => setViewMode('tabs')}
                >
                  पुनः प्रयास करें
                </button>
                <button
                  type="button"
                  className="jsh-btn jsh-btn-outline"
                  onClick={onOpenWebhookLogs}
                >
                  Webhook लॉग देखें
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
