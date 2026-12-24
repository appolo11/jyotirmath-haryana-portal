import {
  SECURITY_PROTOCOLS,
  type BackendLogEntry,
  type OrderRecord,
} from '../data/templeData';
import { WEBHOOK_SECRET } from '../utils/cryptoAndQr';

export type DrawerTab = 'stream' | 'hmac' | 'ledger' | 'security';

interface BackendDrawerProps {
  open: boolean;
  activeTab: DrawerTab;
  onTabChange: (tab: DrawerTab) => void;
  onClose: () => void;
  logs: BackendLogEntry[];
  onClearLogs: () => void;
  ledger: OrderRecord[];
  onOpenReceipt: (record: OrderRecord) => void;
  hmacDigest: string;
  hmacBadge: { text: string; color: string };
  hmacTestOutput:
    | { type: 'tampered'; fakeSig: string; expected: string }
    | { type: 'duplicate'; eventId: string }
    | null;
  onTestTampered: () => void;
  onTestDuplicate: () => void;
}

export function BackendDrawer({
  open,
  activeTab,
  onTabChange,
  onClose,
  logs,
  onClearLogs,
  ledger,
  onOpenReceipt,
  hmacDigest,
  hmacBadge,
  hmacTestOutput,
  onTestTampered,
  onTestDuplicate,
}: BackendDrawerProps) {
  if (!open) return null;

  return (
    <div
      className="jsh-drawer-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="jsh-drawer-panel">
        <div className="jsh-drawer-header">
          <div>
            <div className="text-[11px] font-extrabold text-[#38BDF8] tracking-[0.06em]">
              NODE.JS + POSTGRESQL + RAZORPAY ENGINE (IN-BROWSER)
            </div>
            <h3 className="text-[17px] text-white mt-0.5 font-bold">
              ⚡ Backend, Webhook &amp; Security Inspector
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="bg-[#334155] text-white border-0 w-8 h-8 rounded-lg cursor-pointer font-extrabold"
          >
            ✕
          </button>
        </div>

        <div className="jsh-drawer-tabs">
          {(
            [
              ['stream', 'Live API & Webhooks'],
              ['hmac', 'HMAC-SHA256 Verifier'],
              ['ledger', 'PostgreSQL Ledger'],
              ['security', 'Security Protocols'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`jsh-drawer-tab ${activeTab === key ? 'active' : ''}`}
              onClick={() => onTabChange(key)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="jsh-drawer-body">
          {/* Tab 1: Live API & Webhook Stream */}
          {activeTab === 'stream' && (
            <div>
              <div className="flex justify-between items-center mb-3">
                <span className="text-[#94A3B8] text-[12px]">
                  Real-time server-side API &amp; Razorpay Webhook events
                </span>
                <button
                  type="button"
                  onClick={onClearLogs}
                  className="bg-[#334155] text-[#E2E8F0] border-0 px-2.5 py-1 rounded-md text-[11px] cursor-pointer"
                >
                  Clear
                </button>
              </div>
              {logs.map((l, idx) => (
                <div key={`${l.time}-${idx}`} className="jsh-log-entry">
                  <div className="flex justify-between items-center gap-2 flex-wrap">
                    <div>
                      <span className="bg-[#1D4ED8] text-white px-2 py-0.5 rounded-[5px] text-[11px] font-extrabold">
                        {l.method}
                      </span>
                      <span className="font-mono-code ml-1.5 text-[#F8FAFC] font-bold">
                        {l.endpoint}
                      </span>
                    </div>
                    <span
                      className={`text-[11px] font-extrabold ${
                        l.status < 300 ? 'text-[#4ADE80]' : 'text-[#F87171]'
                      }`}
                    >
                      {l.status} • {l.time}
                    </span>
                  </div>
                  {l.extra && (
                    <div className="mt-1.5 text-[11.5px] text-[#FDE047]">{l.extra}</div>
                  )}
                  <pre className="jsh-log-pre font-mono-code">
                    {JSON.stringify(l.payload, null, 2)}
                  </pre>
                </div>
              ))}
            </div>
          )}

          {/* Tab 2: Real Web Crypto HMAC-SHA256 Verification */}
          {activeTab === 'hmac' && (
            <div className="jsh-log-entry">
              <div className="flex justify-between items-center gap-2">
                <strong className="text-[#F8FAFC]">
                  Cryptographic HMAC-SHA256 Raw-Body Verifier
                </strong>
                <span
                  className="text-[#DCFCE7] px-2.5 py-0.5 rounded-full text-[11px] font-extrabold"
                  style={{ backgroundColor: hmacBadge.color }}
                >
                  {hmacBadge.text}
                </span>
              </div>
              <p className="text-[#94A3B8] text-[12px] mt-1.5">
                Uses browser <code className="font-mono-code">window.crypto.subtle</code> HMAC-SHA256 against raw webhook bytes before JSON parsing.
              </p>
              <div className="mt-3 text-[11.5px] text-[#CBD5E1]">
                <div>
                  <strong>Webhook Secret:</strong>{' '}
                  <span className="font-mono-code text-[#FDE047]">{WEBHOOK_SECRET}</span>
                </div>
                <div className="mt-1.5">
                  <strong>Computed X-Razorpay-Signature (Hex):</strong>
                </div>
                <div className="jsh-log-pre font-mono-code !text-[#4ADE80] break-all">
                  {hmacDigest ||
                    'Run a payment or test below to compute live HMAC-SHA256 digest...'}
                </div>
              </div>
              <div className="flex flex-wrap gap-2 mt-3.5">
                <button
                  type="button"
                  onClick={onTestTampered}
                  className="bg-[#991B1B] text-white border-0 px-3 py-2 rounded-lg text-[12px] font-bold cursor-pointer"
                >
                  🛡️ Test Tampered Signature (401)
                </button>
                <button
                  type="button"
                  onClick={onTestDuplicate}
                  className="bg-[#1D4ED8] text-white border-0 px-3 py-2 rounded-lg text-[12px] font-bold cursor-pointer"
                >
                  🔁 Replay Duplicate Webhook (Idempotency)
                </button>
              </div>
              {hmacTestOutput && (
                <div className="mt-3 text-[12px]">
                  {hmacTestOutput.type === 'tampered' ? (
                    <div className="text-[#FCA5A5] bg-[#450A0A] p-2.5 rounded-lg">
                      <strong>401 Unauthorized — Signature Mismatch!</strong>
                      <br />
                      Received:{' '}
                      <span className="font-mono-code">
                        {hmacTestOutput.fakeSig.slice(0, 24)}...
                      </span>
                      <br />
                      Expected:{' '}
                      <span className="font-mono-code">
                        {hmacTestOutput.expected.slice(0, 24)}...
                      </span>
                    </div>
                  ) : (
                    <div className="text-[#BFDBFE] bg-[#172554] p-2.5 rounded-lg">
                      <strong>200 OK — Duplicate Event Ignored!</strong>
                      <br />
                      Event <span className="font-mono-code">{hmacTestOutput.eventId}</span>{' '}
                      already exists in PostgreSQL unique index. Zero duplicate receipts issued.
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Tab 3: PostgreSQL Order & Donation Ledger */}
          {activeTab === 'ledger' && (
            <div className="overflow-x-auto">
              <table className="jsh-ledger-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Method</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Receipt</th>
                  </tr>
                </thead>
                <tbody>
                  {ledger.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center text-[#94A3B8] py-6">
                        No orders yet. Complete a test payment to populate PostgreSQL ledger.
                      </td>
                    </tr>
                  ) : (
                    ledger.map((o, idx) => (
                      <tr key={`${o.orderId}-${idx}`}>
                        <td className="font-mono-code text-[#7DD3FC]">{o.orderId}</td>
                        <td>{o.method}</td>
                        <td className="font-extrabold">₹{o.amount.toLocaleString('en-IN')}</td>
                        <td>
                          <span
                            className={`font-extrabold ${
                              o.status === 'CAPTURED'
                                ? 'text-[#4ADE80]'
                                : o.status === 'PENDING'
                                  ? 'text-[#FACC15]'
                                  : 'text-[#F87171]'
                            }`}
                          >
                            {o.status}
                          </span>
                        </td>
                        <td>
                          {o.status === 'CAPTURED' ? (
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onOpenReceipt(o);
                              }}
                              className="bg-[#2563EB] text-white border-0 px-2 py-1 rounded-md text-[11px] cursor-pointer"
                            >
                              80G PDF
                            </button>
                          ) : (
                            '—'
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Tab 4: Production Security Protocol Checklist */}
          {activeTab === 'security' && (
            <div>
              {SECURITY_PROTOCOLS.map((sec) => (
                <div key={sec.title} className="jsh-sec-card">
                  <div>
                    <strong>{sec.title}</strong>
                    <div className="text-[#94A3B8] text-[12px] mt-0.5">{sec.desc}</div>
                  </div>
                  <span className="text-[#4ADE80] font-extrabold shrink-0">ACTIVE ✓</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
