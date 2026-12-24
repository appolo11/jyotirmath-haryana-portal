import crypto from 'crypto';
import Razorpay from 'razorpay';

const ephemeralWebhookSecret = crypto.randomBytes(32).toString('hex');

export function getRazorpayConfig() {
  const keyId = process.env['RAZORPAY_KEY_ID']?.trim() || '';
  const keySecret = process.env['RAZORPAY_KEY_SECRET']?.trim() || '';
  const configuredWebhookSecret = process.env['RAZORPAY_WEBHOOK_SECRET']?.trim() || '';

  const hasLiveSdk = Boolean(keyId && keySecret);
  const isLiveMode = hasLiveSdk && keyId.startsWith('rzp_live_');

  return {
    keyId: hasLiveSdk ? keyId : '',
    keySecret: hasLiveSdk ? keySecret : '',
    webhookSecret: configuredWebhookSecret || ephemeralWebhookSecret,
    hasLiveSdk,
    isLiveMode,
    modeLabel: isLiveMode ? 'live' : hasLiveSdk ? 'razorpay-test' : 'sandbox-test',
  } as const;
}

export function getRazorpayClient(): Razorpay | null {
  const cfg = getRazorpayConfig();
  if (!cfg.hasLiveSdk) return null;
  return new Razorpay({
    key_id: cfg.keyId,
    key_secret: cfg.keySecret,
  });
}

export function signWebhookRawBody(rawBody: string | Buffer): string {
  const { webhookSecret } = getRazorpayConfig();
  return crypto.createHmac('sha256', webhookSecret).update(rawBody).digest('hex');
}

export function verifyWebhookSignature(rawBody: Buffer, signatureHeader?: string): boolean {
  if (!signatureHeader || typeof signatureHeader !== 'string') return false;
  const expected = signWebhookRawBody(rawBody);
  const expectedBuf = Buffer.from(expected, 'utf8');
  const receivedBuf = Buffer.from(signatureHeader.trim(), 'utf8');
  if (expectedBuf.length !== receivedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}

export const AUTHORITATIVE_CAUSES = [
  {
    id: 'shila-seva',
    name: 'मंदिर निर्माण शिला सेवा',
    nameEn: 'Mandir Construction Shila Seva',
    desc: 'गुलाबी बलुआ पत्थर की नक्काशीदार शिला पर परिवार नाम का अंकन।',
    descEn: 'Family name inscription on hand-carved pink sandstone.',
  },
  {
    id: 'gauseva',
    name: 'सुरभि गौ-ग्रास एवं सेवा',
    nameEn: 'Surabhi Gau-Seva & Fodder',
    desc: 'देशी गायों हेतु नित्य हरा चारा, गुड़ एवं आयुर्वेदिक चिकित्सा।',
    descEn: 'Daily green fodder, jaggery, and care for indigenous cows.',
  },
  {
    id: 'annakshetra',
    name: 'नित्य अन्नक्षेत्र महाप्रसाद सेवा',
    nameEn: 'Daily Annakshetra Mahaprasad',
    desc: 'तीर्थयात्रियों व साधु-संतों को अनवरत सात्विक भोजन प्रसादी।',
    descEn: 'Continuous sattvic meals for pilgrims and visiting saints.',
  },
  {
    id: 'gurukul',
    name: 'वैदिक गुरुकुल छात्र शिक्षा दान',
    nameEn: 'Vedic Gurukul Education Fund',
    desc: 'वेदपाठी ब्रह्मचारियों की निःशुल्क शिक्षा, आवास व भोजन।',
    descEn: 'Free residential education, lodging, and food for Vedic scholars.',
  },
  {
    id: 'aarti-yagya',
    name: 'दैनिक मंगला आरती व यज्ञ सेवा',
    nameEn: 'Daily Mangala Aarti & Yagya',
    desc: 'भगवान विष्णु के 24 अवतारों के सम्मुख परिवार नाम से आरती।',
    descEn: 'Daily aarti and agnihotra sankalp in your family’s name.',
  },
] as const;
