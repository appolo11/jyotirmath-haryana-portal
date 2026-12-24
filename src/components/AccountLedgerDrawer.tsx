import { useCallback, useEffect, useState } from 'react';
import { type User } from 'firebase/auth';
import { LogOut, RefreshCw, Shield, UserCheck, X, FileText } from 'lucide-react';
import { authFetch, logOut, signInWithGoogle } from '../lib/firebase';
import { type Lang, type ReceiptData } from '../data/templeData';

interface DonationRow {
  orderId: string;
  causeName: string;
  amountPaise: number;
  donorName: string;
  donorPan: string;
  paymentMethodLabel: string;
  paymentId: string | null;
  receiptNo: string | null;
  status: string;
  createdAt: string;
}

interface WebhookRow {
  id: number;
  eventId: string;
  eventType: string;
  orderId: string;
  signatureVerified: boolean;
  outcome: string;
  receivedAt: string;
}

interface AccountLedgerDrawerProps {
  open: boolean;
  lang: Lang;
  user: User | null;
  onClose: () => void;
  onViewReceipt: (receipt: ReceiptData) => void;
  onNotify: (msg: string) => void;
}

export function AccountLedgerDrawer({
  open,
  lang,
  user,
  onClose,
  onViewReceipt,
  onNotify,
}: AccountLedgerDrawerProps) {
  const [tab, setTab] = useState<'my' | 'admin'>('my');
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [myDonations, setMyDonations] = useState<DonationRow[]>([]);
  const [adminOrders, setAdminOrders] = useState<DonationRow[]>([]);
  const [webhooks, setWebhooks] = useState<WebhookRow[]>([]);

  const loadData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const meRes = await authFetch('/api/v1/me');
      if (!meRes.ok) throw new Error('Unable to verify account profile.');
      const me = (await meRes.json()) as { isAdmin: boolean };
      setIsAdmin(Boolean(me.isAdmin));

      const donRes = await authFetch('/api/v1/my-donations');
      if (!donRes.ok) throw new Error('Unable to load donation history.');
      const donJson = (await donRes.json()) as { donations: DonationRow[] };
      setMyDonations(donJson.donations || []);

      if (me.isAdmin) {
        const ledgerRes = await authFetch('/api/v1/admin/ledger');
        if (ledgerRes.ok) {
          const ledgerJson = (await ledgerRes.json()) as {
            orders: DonationRow[];
            webhookEvents: WebhookRow[];
          };
          setAdminOrders(ledgerJson.orders || []);
          setWebhooks(ledgerJson.webhookEvents || []);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load records.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    if (user) {
      loadData();
    } else {
      setIsAdmin(false);
      setMyDonations([]);
      setAdminOrders([]);
      setWebhooks([]);
      setTab('my');
    }
    return () => window.removeEventListener('keydown', onKey);
  }, [open, user, loadData, onClose]);

  if (!open) return null;

  const handleSignIn = async () => {
    try {
      await signInWithGoogle();
      onNotify(lang === 'hi' ? 'सफलतापूर्वक लॉग इन हुआ।' : 'Signed in successfully.');
    } catch {
      onNotify(lang === 'hi' ? 'लॉग इन रद्द या विफल हुआ।' : 'Sign-in was cancelled or failed.');
    }
  };

  const handleSignOut = async () => {
    await logOut();
    setIsAdmin(false);
    setMyDonations([]);
    setTab('my');
    onNotify(lang === 'hi' ? 'लॉग आउट हो गया।' : 'Signed out.');
  };

  const openReceiptRow = (row: DonationRow) => {
    onClose();
    onViewReceipt({
      receiptNo: row.receiptNo || `JSH-80G-${row.orderId.slice(-6)}`,
      date: new Date(row.createdAt).toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      name: row.donorName,
      pan: row.donorPan || 'Not Provided',
      cause: row.causeName,
      method: row.paymentMethodLabel || 'Razorpay INR',
      orderId: row.orderId,
      payId: row.paymentId || 'Verified',
      amount: row.amountPaise / 100,
      status: row.status,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex justify-end"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Donor Account & Ledger"
        className="w-full max-w-lg bg-[#FBF9F5] border-l border-[#D6CEBE] h-full flex flex-col shadow-2xl"
      >
        <div className="px-6 py-5 border-b border-[#E5DEC9] bg-white flex items-center justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.14em] text-[#78350F] font-medium">
              {lang === 'hi' ? 'सुरक्षित खाता एवं अभिलेख' : 'Authenticated Account & Ledger'}
            </p>
            <h3 className="text-lg font-semibold text-[#1C1917] mt-0.5">
              {user ? user.displayName || user.email : lang === 'hi' ? 'मेरा सेवादान खाता' : 'My Donation Account'}
            </h3>
          </div>
          <button
            type="button"
            aria-label="Close drawer"
            onClick={onClose}
            className="p-1.5 rounded text-[#57534E] hover:bg-[#F3EFE7] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!user ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <UserCheck className="w-10 h-10 text-[#9A3412] mb-4" />
            <h4 className="text-xl font-semibold text-[#1C1917]">
              {lang === 'hi' ? 'Google से सुरक्षित लॉग इन करें' : 'Sign in with Google'}
            </h4>
            <p className="text-sm text-[#57534E] mt-2 max-w-sm leading-relaxed">
              {lang === 'hi'
                ? 'अपने सभी सत्यापित सेवादानों, 80G रसीदों और (अधिकृत व्यवस्थापकों हेतु) ट्रस्ट लेजर को देखने के लिए साइन इन करें।'
                : 'Sign in to access your verified donation history, 80G tax receipts, and (for authorized trustees) the audit ledger.'}
            </p>
            <button
              type="button"
              onClick={handleSignIn}
              className="mt-6 px-5 py-2.5 rounded-md bg-[#1C1917] text-white text-sm font-medium hover:bg-[#292524] cursor-pointer"
            >
              {lang === 'hi' ? 'Google के साथ जारी रखें' : 'Continue with Google'}
            </button>
          </div>
        ) : (
          <>
            <div className="px-6 py-3 border-b border-[#E5DEC9] bg-white flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTab('my')}
                  className={`px-3 py-1.5 text-xs font-medium rounded cursor-pointer ${
                    tab === 'my'
                      ? 'bg-[#1C1917] text-white'
                      : 'text-[#57534E] hover:bg-[#F3EFE7]'
                  }`}
                >
                  {lang === 'hi' ? `मेरे दान (${myDonations.length})` : `My Donations (${myDonations.length})`}
                </button>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => setTab('admin')}
                    className={`px-3 py-1.5 text-xs font-medium rounded inline-flex items-center gap-1 cursor-pointer ${
                      tab === 'admin'
                        ? 'bg-[#9A3412] text-white'
                        : 'text-[#57534E] hover:bg-[#F3EFE7]'
                    }`}
                  >
                    <Shield className="w-3 h-3" />
                    {lang === 'hi' ? 'ट्रस्ट लेजर' : 'Admin Ledger'}
                  </button>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Refresh"
                  onClick={loadData}
                  className="p-1.5 rounded text-[#57534E] hover:bg-[#F3EFE7] cursor-pointer"
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                </button>
                <button
                  type="button"
                  aria-label="Sign out"
                  onClick={handleSignOut}
                  className="p-1.5 rounded text-[#57534E] hover:bg-[#F3EFE7] cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {error && (
                <div className="p-3 rounded-md bg-red-50 border border-red-200 text-xs text-red-900">
                  {error}
                </div>
              )}

              {tab === 'my' ? (
                myDonations.length === 0 ? (
                  <div className="bg-white border border-[#E5DEC9] rounded-md p-6 text-center text-sm text-[#57534E]">
                    {loading
                      ? lang === 'hi' ? 'लोड हो रहा है…' : 'Loading…'
                      : lang === 'hi' ? 'इस खाते से अभी कोई दान दर्ज नहीं है।' : 'No donations linked to this account yet.'}
                  </div>
                ) : (
                  myDonations.map((row) => (
                    <div key={row.orderId} className="bg-white border border-[#E5DEC9] rounded-md p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-medium text-[#1C1917]">{row.causeName}</p>
                          <p className="text-xs font-mono-tabular text-[#78716C] mt-0.5">
                            {row.orderId} · {row.status}
                          </p>
                        </div>
                        <p className="text-base font-mono-tabular font-semibold text-[#9A3412]">
                          ₹{(row.amountPaise / 100).toLocaleString('en-IN')}
                        </p>
                      </div>
                      <div className="mt-3 pt-2.5 border-t border-[#E5DEC9] flex items-center justify-between text-xs text-[#57534E]">
                        <span>{row.paymentMethodLabel || 'Razorpay INR'}</span>
                        {row.status === 'CAPTURED' && (
                          <button
                            type="button"
                            onClick={() => openReceiptRow(row)}
                            className="inline-flex items-center gap-1 font-medium text-[#1C1917] hover:text-[#9A3412] cursor-pointer"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            {lang === 'hi' ? '80G रसीद' : '80G Receipt'}
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )
              ) : (
                <div className="space-y-6">
                  <div>
                    <h4 className="text-xs uppercase tracking-[0.12em] text-[#78350F] font-medium mb-3">
                      Recent Orders ({adminOrders.length})
                    </h4>
                    <div className="space-y-2.5">
                      {adminOrders.map((row) => (
                        <div key={row.orderId} className="bg-white border border-[#E5DEC9] rounded-md p-3.5 text-xs">
                          <div className="flex justify-between gap-2">
                            <span className="font-medium text-[#1C1917]">{row.donorName}</span>
                            <span className="font-mono-tabular font-semibold text-[#9A3412]">
                              ₹{(row.amountPaise / 100).toLocaleString('en-IN')}
                            </span>
                          </div>
                          <div className="flex justify-between gap-2 text-[#57534E] mt-1 font-mono-tabular">
                            <span>{row.orderId}</span>
                            <span>{row.status}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs uppercase tracking-[0.12em] text-[#78350F] font-medium mb-3">
                      Webhook Audit ({webhooks.length})
                    </h4>
                    <div className="space-y-2">
                      {webhooks.map((evt) => (
                        <div key={evt.id} className="bg-white border border-[#E5DEC9] rounded-md p-3 text-xs font-mono-tabular">
                          <div className="flex justify-between gap-2 text-[#1C1917]">
                            <span>{evt.eventType}</span>
                            <span className={evt.signatureVerified ? 'text-emerald-700' : 'text-red-700'}>
                              {evt.signatureVerified ? 'HMAC OK' : 'INVALID'}
                            </span>
                          </div>
                          <div className="text-[#78716C] mt-1 truncate">
                            {evt.eventId} · {evt.orderId} · {evt.outcome}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
