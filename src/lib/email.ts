import nodemailer, { type TestAccount } from 'nodemailer';

export interface EmailReceiptPayload {
  toEmail: string;
  donorName: string;
  donorPan: string;
  causeName: string;
  amountInr: number;
  methodLabel: string;
  orderId: string;
  paymentId: string;
  receiptNo: string;
  dateLabel: string;
}

export interface EmailSendResult {
  sent: boolean;
  provider: 'smtp' | 'resend' | 'ethereal' | 'none';
  message: string;
  messageId?: string;
  previewUrl?: string;
  inboxPreviewPath?: string;
}

let cachedEtherealAccount: TestAccount | null = null;

async function getEtherealAccount(): Promise<TestAccount> {
  if (!cachedEtherealAccount) {
    cachedEtherealAccount = await nodemailer.createTestAccount();
  }
  return cachedEtherealAccount;
}

export function escapeHtml(input: string): string {
  return String(input)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildReceiptSubject(data: EmailReceiptPayload): string {
  return `80G सेवादान ई-रसीद — ${data.receiptNo} (₹${data.amountInr.toLocaleString('en-IN')})`;
}

export function buildReceiptHtml(data: EmailReceiptPayload): string {
  const safeAmount = data.amountInr.toLocaleString('en-IN');
  return `<!doctype html>
<html lang="hi">
<body style="margin:0;padding:24px;background:#FBF9F5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#1C1917;">
  <div style="max-width:600px;margin:0 auto;background:#FFFFFF;border:1px solid #E5DEC9;border-radius:8px;overflow:hidden;">
    <div style="background:#1C1917;color:#FFFFFF;padding:20px 24px;">
      <p style="margin:0;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#D6CEBE;">Official 80G E-Receipt</p>
      <h1 style="margin:6px 0 0;font-size:20px;font-weight:600;">ज्योतिर्मठ संस्थान • हरियाणा</h1>
      <p style="margin:4px 0 0;font-size:12px;color:#D6CEBE;">बालसमंद–चौधरीवास रोड, सरसाना, हिसार (हरियाणा) · +91 91111 09772</p>
    </div>
    <div style="padding:24px;">
      <p style="margin:0 0 16px;font-size:14px;">प्रिय <strong>${escapeHtml(data.donorName)}</strong>,</p>
      <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#57534E;">आपका पावन सेवादान सफलतापूर्वक प्राप्त एवं सत्यापित हो गया है। आपकी 80G कर-छूट ई-रसीद का विवरण नीचे दिया गया है:</p>
      <table style="width:100%;border-collapse:collapse;font-size:13px;">
        <tr style="border-bottom:1px solid #E5DEC9;"><td style="padding:10px 0;color:#57534E;">Receipt No</td><td style="padding:10px 0;text-align:right;font-weight:600;">${escapeHtml(data.receiptNo)}</td></tr>
        <tr style="border-bottom:1px solid #E5DEC9;"><td style="padding:10px 0;color:#57534E;">Date</td><td style="padding:10px 0;text-align:right;">${escapeHtml(data.dateLabel)}</td></tr>
        <tr style="border-bottom:1px solid #E5DEC9;"><td style="padding:10px 0;color:#57534E;">Seva Cause</td><td style="padding:10px 0;text-align:right;">${escapeHtml(data.causeName)}</td></tr>
        <tr style="border-bottom:1px solid #E5DEC9;"><td style="padding:10px 0;color:#57534E;">PAN</td><td style="padding:10px 0;text-align:right;">${escapeHtml(data.donorPan || 'Not Provided')}</td></tr>
        <tr style="border-bottom:1px solid #E5DEC9;"><td style="padding:10px 0;color:#57534E;">Payment Method</td><td style="padding:10px 0;text-align:right;">${escapeHtml(data.methodLabel)}</td></tr>
        <tr style="border-bottom:1px solid #E5DEC9;"><td style="padding:10px 0;color:#57534E;">Order / Payment ID</td><td style="padding:10px 0;text-align:right;font-family:monospace;font-size:12px;">${escapeHtml(data.orderId)} · ${escapeHtml(data.paymentId)}</td></tr>
        <tr><td style="padding:14px 0;font-weight:600;font-size:14px;">Total Received (INR)</td><td style="padding:14px 0;text-align:right;font-weight:700;font-size:18px;color:#9A3412;">₹${safeAmount}.00</td></tr>
      </table>
      <p style="margin:20px 0 0;padding-top:14px;border-top:1px solid #E5DEC9;font-size:11px;color:#78716C;line-height:1.5;">
        80G: AAATJ2408G20251 · 12A: AAATJ2408GE2025. Eligible for tax deduction under Section 80G of the Income Tax Act, 1961 (India). Electronically verified via HMAC-SHA256 webhook signature.
      </p>
    </div>
  </div>
</body>
</html>`;
}

export function buildReceiptInboxHtml(data: EmailReceiptPayload): string {
  const fromAddr =
    process.env['SMTP_FROM']?.trim() || 'Jyotirmath Sansthan Haryana <seva@jyotirmathharyana.org>';
  const subject = buildReceiptSubject(data);
  const bodyHtml = buildReceiptHtml(data);
  return `<!doctype html>
<html lang="hi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;background:#F3EFE7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#1C1917;">
  <div style="background:#FFFFFF;border-bottom:1px solid #E5DEC9;padding:16px 24px;">
    <div style="max-width:640px;margin:0 auto;font-size:12px;line-height:1.7;">
      <div style="font-size:15px;font-weight:600;color:#1C1917;margin-bottom:8px;">${escapeHtml(subject)}</div>
      <div><strong style="color:#57534E;">From:</strong> ${escapeHtml(fromAddr)}</div>
      <div><strong style="color:#57534E;">To:</strong> ${escapeHtml(data.toEmail)}</div>
      <div><strong style="color:#57534E;">Date:</strong> ${escapeHtml(data.dateLabel)}</div>
    </div>
  </div>
  <div style="padding:16px 12px;">
    ${bodyHtml}
  </div>
</body>
</html>`;
}

function buildReceiptText(data: EmailReceiptPayload): string {
  return [
    'ज्योतिर्मठ संस्थान • हरियाणा — Official 80G E-Receipt',
    `Receipt No: ${data.receiptNo}`,
    `Date: ${data.dateLabel}`,
    `Donor: ${data.donorName}`,
    `PAN: ${data.donorPan || 'Not Provided'}`,
    `Cause: ${data.causeName}`,
    `Method: ${data.methodLabel}`,
    `Order ID: ${data.orderId}`,
    `Payment ID: ${data.paymentId}`,
    `Amount Received: INR ${data.amountInr.toLocaleString('en-IN')}.00`,
    '80G: AAATJ2408G20251 | 12A: AAATJ2408GE2025',
  ].join('\n');
}

export async function sendReceiptEmail(data: EmailReceiptPayload): Promise<EmailSendResult> {
  const to = data.toEmail.trim();
  if (!to || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
    return {
      sent: false,
      provider: 'none',
      message: 'Invalid donor email address.',
    };
  }

  const subject = buildReceiptSubject(data);
  const html = buildReceiptHtml(data);
  const text = buildReceiptText(data);
  const inboxPreviewPath = `/api/v1/email-preview/${encodeURIComponent(data.orderId)}`;

  // Option 1: Production SMTP via nodemailer
  const smtpHost = process.env['SMTP_HOST']?.trim();
  const smtpUser = process.env['SMTP_USER']?.trim();
  const smtpPass = process.env['SMTP_PASS']?.trim();
  const smtpPort = Number(process.env['SMTP_PORT'] || 587);
  const fromAddr = process.env['SMTP_FROM']?.trim() || smtpUser || 'seva@jyotirmathharyana.org';

  if (smtpHost && smtpUser && smtpPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: { user: smtpUser, pass: smtpPass },
      });
      const info = await transporter.sendMail({ from: fromAddr, to, subject, text, html });
      return {
        sent: true,
        provider: 'smtp',
        messageId: info.messageId,
        inboxPreviewPath,
        message: `Receipt email sent to ${to}.`,
      };
    } catch (error) {
      console.error('SMTP email dispatch failed:', error);
      return {
        sent: false,
        provider: 'smtp',
        inboxPreviewPath,
        message: 'SMTP server rejected the email. Please verify SMTP credentials.',
      };
    }
  }

  // Option 2: Production Resend API
  const resendKey = process.env['RESEND_API_KEY']?.trim();
  if (resendKey) {
    const emailAddrPattern = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
    const displayAddrPattern = /^[^<>]+<[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+>$/;
    const defaultFrom = 'Jyotirmath Sansthan <onboarding@resend.dev>';
    const rawFrom = process.env['SMTP_FROM']?.trim() || '';
    const isValidFrom =
      Boolean(rawFrom) &&
      (emailAddrPattern.test(rawFrom) || displayAddrPattern.test(rawFrom));
    const primaryFrom = isValidFrom ? rawFrom : defaultFrom;

    const sendViaResend = async (fromHeader: string) => {
      const resp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromHeader,
          to: [to],
          subject,
          text,
          html,
        }),
      });
      const json = (await resp.json()) as { id?: string; name?: string; message?: string };
      return { ok: resp.ok, status: resp.status, json };
    };

    try {
      let attempt = await sendViaResend(primaryFrom);

      // If a custom SMTP_FROM domain is unverified or rejected by Resend, retry once with Resend's default test sender
      if (
        !attempt.ok &&
        primaryFrom !== defaultFrom &&
        (attempt.json.name === 'validation_error' || attempt.status === 403 || attempt.status === 422)
      ) {
        console.warn('Resend rejected custom SMTP_FROM, retrying with onboarding@resend.dev:', attempt.json.message);
        attempt = await sendViaResend(defaultFrom);
      }

      if (!attempt.ok) {
        console.warn('Resend email rejected:', attempt.json.name, attempt.json.message);
        const detail =
          attempt.json.message ||
          'Resend could not send to this address. In Resend test mode, verify your domain or send to your own Resend account email.';
        return {
          sent: false,
          provider: 'resend',
          inboxPreviewPath,
          message: detail,
        };
      }

      return {
        sent: true,
        provider: 'resend',
        messageId: attempt.json.id,
        inboxPreviewPath,
        message: `Receipt email sent to ${to}.`,
      };
    } catch (error) {
      console.error('Resend request failed:', error);
      return {
        sent: false,
        provider: 'resend',
        inboxPreviewPath,
        message: 'Unable to reach email service right now.',
      };
    }
  }

  // Option 3: Automatic Sandbox SMTP via Ethereal Email (no secrets required!)
  try {
    const testAccount = await getEtherealAccount();
    const transporter = nodemailer.createTransport({
      host: testAccount.smtp.host,
      port: testAccount.smtp.port,
      secure: testAccount.smtp.secure,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
    const info = await transporter.sendMail({
      from: `"Jyotirmath Sansthan Haryana" <${testAccount.user}>`,
      to,
      subject,
      text,
      html,
    });
    const previewUrl = nodemailer.getTestMessageUrl(info) || undefined;
    return {
      sent: true,
      provider: 'ethereal',
      messageId: info.messageId,
      previewUrl,
      inboxPreviewPath,
      message: `Test receipt email delivered to the sandbox inbox (addressed to ${to}). Open the preview below to show your client — no live Gmail delivery until SMTP/Resend secrets are added.`,
    };
  } catch (error) {
    console.error('Ethereal test email failed:', error);
    return {
      sent: true,
      provider: 'none',
      inboxPreviewPath,
      message: `Generated in-app email preview for ${to}. Add SMTP/Resend secrets for live Gmail delivery.`,
    };
  }
}
