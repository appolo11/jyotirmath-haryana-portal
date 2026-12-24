import type { OrderRecord } from '../data/templeData';
import { QrCodeSvg } from './QrCodeSvg';

interface ReceiptModalProps {
  record: OrderRecord | null;
  onClose: () => void;
  onOpenLedger: () => void;
}

export function ReceiptModal({ record, onClose, onOpenLedger }: ReceiptModalProps) {
  if (!record) return null;

  return (
    <div className="jsh-modal-backdrop">
      <div id="printableReceipt" className="jsh-modal-box p-7">
        <div className="flex justify-between items-start border-b-2 border-[var(--gold)] pb-3.5 gap-3">
          <div>
            <span className="bg-[#DCFCE7] text-[#166534] px-2.5 py-1 rounded-full text-[11px] font-extrabold">
              ✓ VERIFIED 80G TAX EXEMPTION RECEIPT
            </span>
            <h3 className="text-[20px] text-[var(--maroon)] mt-2 font-bold">
              ज्योतिर्मठ संस्थान • हरियाणा ट्रस्ट
            </h3>
            <div className="text-[11.5px] text-[var(--ink-muted)]">
              80G Reg: AACTJ24AVT202680G1 • 12A Reg: AACTJ24AVT202612A1
            </div>
          </div>
          <div className="p-1 border border-[var(--gold)] rounded-lg bg-[var(--ivory)] shrink-0">
            <QrCodeSvg
              text={`80G:${record.receiptNo}:${record.payId}:${record.amount}`}
              size={56}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mt-4 text-[13px]">
          <div>
            <div className="text-[11px] text-[var(--ink-muted)]">रसीद संख्या</div>
            <strong className="font-mono-code">{record.receiptNo}</strong>
          </div>
          <div className="text-right">
            <div className="text-[11px] text-[var(--ink-muted)]">दिनांक एवं समय</div>
            <strong>{record.date}</strong>
          </div>
          <div>
            <div className="text-[11px] text-[var(--ink-muted)]">दानदाता नाम</div>
            <strong>{record.name}</strong>
          </div>
          <div className="text-right">
            <div className="text-[11px] text-[var(--ink-muted)]">PAN (80G)</div>
            <strong className="font-mono-code">{record.pan}</strong>
          </div>
          <div>
            <div className="text-[11px] text-[var(--ink-muted)]">सेवा प्रकल्प</div>
            <strong className="text-[var(--saffron)]">{record.cause}</strong>
          </div>
          <div className="text-right">
            <div className="text-[11px] text-[var(--ink-muted)]">भुगतान माध्यम</div>
            <strong>{record.method}</strong>
          </div>
          <div>
            <div className="text-[11px] text-[var(--ink-muted)]">Razorpay Order ID</div>
            <strong className="font-mono-code text-[11.5px]">{record.orderId}</strong>
          </div>
          <div className="text-right">
            <div className="text-[11px] text-[var(--ink-muted)]">Payment ID / UTR</div>
            <strong className="font-mono-code text-[11.5px] text-[var(--success)]">
              {record.payId}
            </strong>
          </div>
        </div>

        <div className="mt-4 px-4 py-3.5 bg-[var(--sand)] rounded-[14px] border border-[rgba(200,138,46,0.4)]">
          <div className="flex justify-between items-center">
            <strong>कुल प्राप्त सेवादान राशि (INR)</strong>
            <strong className="text-[24px] text-[var(--saffron)]">
              ₹{record.amount.toLocaleString('en-IN')}
            </strong>
          </div>
          <div className="text-[11.5px] text-[var(--ink-muted)] mt-1 font-semibold">
            Rupees {record.amount.toLocaleString('en-IN')} Only (Eligible under Section 80G of Income Tax Act)
          </div>
        </div>

        <div className="no-print mt-5 flex flex-wrap gap-2.5">
          <button
            type="button"
            className="jsh-btn jsh-btn-primary flex-1"
            onClick={() => window.print()}
          >
            🖨️ Print / Save PDF Receipt
          </button>
          <button
            type="button"
            className="jsh-btn jsh-btn-outline"
            onClick={() => {
              onClose();
              onOpenLedger();
            }}
          >
            📊 Ledger देखें
          </button>
          <button type="button" className="jsh-btn jsh-btn-outline" onClick={onClose}>
            बंद करें
          </button>
        </div>
      </div>
    </div>
  );
}
