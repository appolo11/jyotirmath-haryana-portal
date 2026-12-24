import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Loader2,
  Mail,
  MailWarning,
  Printer,
  X,
} from 'lucide-react';
import { QrCodeSvg } from './QrCodeSvg';
import { type Lang, type ReceiptData, type ReceiptEmailResult } from '../data/templeData';

interface ReceiptModalProps {
  receipt: ReceiptData | null;
  lang: Lang;
  onClose: () => void;
  onOpenAccount: () => void;
  onNotify: (msg: string) => void;
}

export function ReceiptModal({
  receipt,
  lang,
  onClose,
  onOpenAccount,
  onNotify,
}: ReceiptModalProps) {
  const [emailStatus, setEmailStatus] = useState<ReceiptEmailResult | undefined>(
    receipt?.emailStatus
  );
  const [sendingEmail, setSendingEmail] = useState(false);
  const [showEmailPreview, setShowEmailPreview] = useState(false);

  useEffect(() => {
    setEmailStatus(receipt?.emailStatus);
    setShowEmailPreview(false);
  }, [receipt]);

  useEffect(() => {
    if (!receipt) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showEmailPreview) setShowEmailPreview(false);
        else onClose();
      }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [receipt, onClose, showEmailPreview]);

  if (!receipt) return null;

  const handleResendEmail = async () => {
    setSendingEmail(true);
    try {
      const resp = await fetch(`/api/v1/orders/${encodeURIComponent(receipt.orderId)}/send-receipt`, {
        method: 'POST',
      });
      const json = (await resp.json()) as {
        ok?: boolean;
        emailStatus?: ReceiptEmailResult;
        error?: string;
      };
      if (!resp.ok || !json.emailStatus) {
        onNotify(json.error || (lang === 'hi' ? 'ईमेल भेजा नहीं जा सका।' : 'Unable to send email.'));
        return;
      }
      setEmailStatus(json.emailStatus);
      onNotify(
        json.emailStatus.sent
          ? json.emailStatus.provider === 'ethereal'
            ? lang === 'hi'
              ? 'टेस्ट ईमेल सैंडबॉक्स इनबॉक्स में भेजा गया!'
              : 'Test email delivered to sandbox inbox!'
            : lang === 'hi'
            ? '80G ई-रसीद ईमेल पर भेज दी गई।'
            : '80G receipt emailed successfully.'
          : json.emailStatus.message
      );
    } catch {
      onNotify(lang === 'hi' ? 'सर्वर से संपर्क नहीं हो सका।' : 'Unable to reach server.');
    } finally {
      setSendingEmail(false);
    }
  };

  const handleDownloadTxt = () => {
    const content = [
      'ज्योतिर्मठ संस्थान • हरियाणा — Official 80G E-Receipt',
      '======================================================',
      `Receipt No    : ${receipt.receiptNo}`,
      `Date          : ${receipt.date}`,
      `Donor Name    : ${receipt.name}`,
      `Email         : ${receipt.email || '-'}`,
      `PAN           : ${receipt.pan}`,
      `Seva Cause    : ${receipt.cause}`,
      `Payment Method: ${receipt.method}`,
      `Order ID      : ${receipt.orderId}`,
      `Payment ID    : ${receipt.payId}`,
      `Amount (INR)  : ₹${receipt.amount.toLocaleString('en-IN')}.00`,
      '------------------------------------------------------',
      '80G: AAATJ2408G20251 | 12A: AAATJ2408GE2025',
      'Sarsana, Hisar (Haryana) | +91 91111 09772',
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${receipt.receiptNo}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const previewPath = emailStatus?.inboxPreviewPath || `/api/v1/email-preview/${encodeURIComponent(receipt.orderId)}`;
  const isSandboxEmail = emailStatus?.provider === 'ethereal' || emailStatus?.provider === 'none';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          if (showEmailPreview) setShowEmailPreview(false);
          else onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="receipt-modal-title"
        className="bg-[#FBF9F5] border border-[#D6CEBE] rounded-lg max-w-xl w-full max-h-[92vh] overflow-y-auto shadow-2xl p-5 md:p-7"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="inline-flex items-center gap-2 text-sm font-medium text-emerald-800">
            <CheckCircle2 className="w-4 h-4" />
            <span>{lang === 'hi' ? 'सेवादान सत्यापित एवं सुरक्षित' : 'Donation Verified & Recorded'}</span>
          </div>
          <button
            type="button"
            aria-label="Close receipt"
            onClick={onClose}
            className="p-1.5 rounded text-[#57534E] hover:bg-[#F3EFE7] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Email Dispatch Status Banner (with Sandbox Preview Buttons) */}
        {emailStatus && (
          <div
            className={`mb-4 rounded-md border p-3.5 text-xs ${
              emailStatus.sent && !isSandboxEmail
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-amber-50 border-amber-200 text-amber-950'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {emailStatus.sent ? (
                <Mail className={`w-4 h-4 shrink-0 mt-0.5 ${isSandboxEmail ? 'text-amber-700' : 'text-emerald-700'}`} />
              ) : (
                <MailWarning className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
              )}
              <div className="flex-1">
                <p className="font-semibold">
                  {emailStatus.provider === 'ethereal'
                    ? lang === 'hi'
                      ? 'टेस्ट ईमेल सैंडबॉक्स इनबॉक्स में भेजा गया'
                      : 'Test Email Delivered to Sandbox Inbox'
                    : emailStatus.sent
                    ? lang === 'hi'
                      ? `ई-रसीद ${receipt.email || ''} पर भेजी गई`
                      : `Receipt emailed to ${receipt.email || 'your email'}`
                    : lang === 'hi'
                    ? 'ईमेल डिस्पैच सूचना'
                    : 'Email Delivery Notice'}
                </p>
                <p className="mt-1 opacity-90 leading-relaxed">{emailStatus.message}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setShowEmailPreview((v) => !v)}
                    className="px-3 py-1.5 rounded bg-[#1C1917] text-white text-[11px] font-medium hover:bg-[#292524] cursor-pointer"
                  >
                    {showEmailPreview
                      ? lang === 'hi'
                        ? 'ईमेल प्रीव्यू छुपाएँ'
                        : 'Hide Email Preview'
                      : lang === 'hi'
                      ? 'भेजा गया ईमेल देखें'
                      : 'View Sent Email'}
                  </button>
                  {emailStatus.previewUrl && (
                    <a
                      href={emailStatus.previewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded border border-amber-400 bg-white text-amber-950 text-[11px] font-medium hover:bg-amber-100"
                    >
                      Open Ethereal Inbox ↗
                    </a>
                  )}
                </div>
              </div>
            </div>

            {showEmailPreview && (
              <div className="mt-3 rounded-md overflow-hidden border border-[#D6CEBE] bg-white">
                <iframe
                  title="Sent Email Receipt Preview"
                  src={previewPath}
                  sandbox=""
                  className="w-full h-[380px] border-0"
                />
              </div>
            )}
          </div>
        )}

        <div id="printableReceipt" className="bg-white border border-[#D6CEBE] rounded-md p-6">
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E5DEC9]">
            <div>
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#78350F] font-medium">
                Official 80G E-Receipt
              </p>
              <h3 id="receipt-modal-title" className="text-xl font-semibold text-[#1C1917] mt-1">
                ज्योतिर्मठ संस्थान • हरियाणा
              </h3>
              <p className="text-xs text-[#57534E] mt-1">
                बालसमंद–चौधरीवास रोड, सरसाना, हिसार (हरियाणा) · +91 91111 09772
              </p>
              <p className="text-[11px] font-mono-tabular text-[#78716C] mt-1">
                80G: AAATJ2408G20251 · 12A: AAATJ2408GE2025
              </p>
            </div>
            <div className="shrink-0 p-1.5 border border-[#E5DEC9] rounded">
              <QrCodeSvg text={`${receipt.receiptNo}|${receipt.orderId}|INR:${receipt.amount}`} size={68} />
            </div>
          </div>

          <dl className="mt-4 divide-y divide-[#E5DEC9] text-sm">
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-xs text-[#57534E]">Receipt No</dt>
              <dd className="font-mono-tabular font-semibold text-[#1C1917]">{receipt.receiptNo}</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-xs text-[#57534E]">Date</dt>
              <dd className="text-[#1C1917]">{receipt.date}</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-xs text-[#57534E]">Donor Name</dt>
              <dd className="font-medium text-[#1C1917]">{receipt.name}</dd>
            </div>
            {receipt.email && (
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-xs text-[#57534E]">Email</dt>
                <dd className="text-[#1C1917] text-right break-all">{receipt.email}</dd>
              </div>
            )}
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-xs text-[#57534E]">PAN</dt>
              <dd className="font-mono-tabular text-[#1C1917]">{receipt.pan}</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-xs text-[#57534E]">Seva Cause</dt>
              <dd className="text-[#1C1917] text-right">{receipt.cause}</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-xs text-[#57534E]">Payment Method</dt>
              <dd className="text-[#1C1917] text-right">{receipt.method}</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-xs text-[#57534E]">Order / Payment ID</dt>
              <dd className="font-mono-tabular text-xs text-[#57534E] text-right">
                {receipt.orderId} · {receipt.payId}
              </dd>
            </div>
            {receipt.signaturePreview && (
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-xs text-[#57534E]">HMAC-SHA256 Signature</dt>
                <dd className="font-mono-tabular text-[11px] text-emerald-800 text-right">
                  {receipt.signaturePreview} (Verified)
                </dd>
              </div>
            )}
            {receipt.webhookEventId && (
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-xs text-[#57534E]">Webhook / Event ID</dt>
                <dd className="font-mono-tabular text-[11px] text-[#57534E] text-right">
                  {receipt.webhookEventId}
                </dd>
              </div>
            )}
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-sm font-medium text-[#1C1917]">Total Received (INR)</dt>
              <dd className="text-xl font-mono-tabular font-semibold text-[#9A3412]">
                ₹{receipt.amount.toLocaleString('en-IN')}.00
              </dd>
            </div>
          </dl>

          <p className="mt-4 pt-3 border-t border-[#E5DEC9] text-[11px] text-[#78716C] leading-relaxed">
            Eligible for tax deduction under Section 80G of the Income Tax Act, 1961 (India).
            Electronically verified via HMAC-SHA256 webhook signature.
          </p>
        </div>

        <div className="mt-5 flex flex-wrap gap-2.5 justify-end">
          <button
            type="button"
            disabled={sendingEmail}
            onClick={handleResendEmail}
            className="px-3.5 py-2.5 text-xs font-medium rounded-md border border-[#D6CEBE] bg-white text-[#1C1917] hover:bg-[#F3EFE7] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            {sendingEmail ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Mail className="w-3.5 h-3.5 text-[#9A3412]" />}
            {lang === 'hi' ? 'ईमेल पर पुनः भेजें' : 'Email Receipt'}
          </button>
          <button
            type="button"
            onClick={handleDownloadTxt}
            className="px-3.5 py-2.5 text-xs font-medium rounded-md border border-[#D6CEBE] bg-white text-[#1C1917] hover:bg-[#F3EFE7] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#9A3412]" />
            {lang === 'hi' ? 'स्लिप डाउनलोड' : 'Download Slip'}
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenAccount();
            }}
            className="px-3.5 py-2.5 text-xs font-medium rounded-md border border-[#D6CEBE] bg-white text-[#1C1917] hover:bg-[#F3EFE7] cursor-pointer"
          >
            {lang === 'hi' ? 'दान इतिहास' : 'History'}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2.5 text-xs font-medium rounded-md bg-[#1C1917] text-white hover:bg-[#292524] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            {lang === 'hi' ? 'प्रिंट / PDF' : 'Print / PDF'}
          </button>
        </div>
      </div>
    </div>
  );
}
