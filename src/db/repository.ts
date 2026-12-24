import { desc, eq, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  devoteeEntries,
  diyaSankalps,
  orders,
  users,
  webhookEvents,
} from './schema.ts';

export const BASE_DIYA_COUNT = 1458;

export const SEED_DEVOTEES = [
  { name: 'श्री अनिल भारद्वाज', city: 'हिसार, हरियाणा', role: 'संस्थापक संरक्षक', sevaType: 'मंदिर निर्माण मुख्य शिला' },
  { name: 'श्रीमती किरण बाला', city: 'करनाल, हरियाणा', role: 'विशिष्ट सहयोगी', sevaType: 'वैदिक गुरुकुल छात्रावास' },
  { name: 'श्री राजेश कुमार शर्मा', city: 'कुरुक्षेत्र, हरियाणा', role: 'आजीवन सदस्य', sevaType: 'सुरभि गौशाला संरक्षक' },
  { name: 'श्री संजय गुप्ता', city: 'गुरुग्राम, हरियाणा', role: 'संस्थापक संरक्षक', sevaType: 'अन्नक्षेत्र महाप्रसाद' },
  { name: 'श्रीमती मीनाक्षी शर्मा', city: 'फरीदाबाद, हरियाणा', role: 'सहयोगी भक्त', sevaType: 'दैनिक आरती एवं हवन' },
  { name: 'श्री विकास कुमार', city: 'रोहतक, हरियाणा', role: 'सहयोगी भक्त', sevaType: 'मंदिर निर्माण शिला' },
  { name: 'श्री दीपक चौहान', city: 'अंबाला, हरियाणा', role: 'सहयोगी भक्त', sevaType: 'गौ ग्रास सेवा' },
  { name: 'श्रीमती संगीता शर्मा', city: 'पंचकुला, हरियाणा', role: 'विशिष्ट सहयोगी', sevaType: 'गुरुकुल छात्र शिक्षा' },
  { name: 'श्री राहुल मेहता', city: 'सिरसा, हरियाणा', role: 'सहयोगी भक्त', sevaType: 'अन्नदान सेवा' },
  { name: 'श्री मनोज कुमार', city: 'भिवानी, हरियाणा', role: 'सहयोगी भक्त', sevaType: 'यज्ञशाला सेवा' },
  { name: 'श्री सुमित खन्ना', city: 'चंडीगढ़', role: 'विशिष्ट सहयोगी', sevaType: 'तोरण द्वार निर्माण' },
  { name: 'श्रीमती मोनिका तनेजा', city: 'पानीपत, हरियाणा', role: 'सहयोगी भक्त', sevaType: 'गौ संवर्धन सेवा' },
];

export async function getOrCreateUser(uid: string, email: string, displayName = '') {
  try {
    const result = await db
      .insert(users)
      .values({ uid, email, displayName })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email, displayName },
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function createOrderRecord(input: {
  orderId: string;
  userUid: string | null;
  causeId: string;
  causeName: string;
  dhamRef: string;
  frequency: string;
  amountPaise: number;
  donorName: string;
  donorEmail: string;
  donorPhone: string;
  donorCity: string;
  donorGotra: string;
  donorPan: string;
  dpdpConsent: boolean;
  paymentChannel: string;
  virtualAccountNo: string;
  virtualIfsc: string;
  razorpayLiveMode: boolean;
}) {
  try {
    const [row] = await db
      .insert(orders)
      .values({
        orderId: input.orderId,
        userUid: input.userUid,
        causeId: input.causeId,
        causeName: input.causeName,
        dhamRef: input.dhamRef,
        frequency: input.frequency,
        amountPaise: input.amountPaise,
        currency: 'INR',
        donorName: input.donorName,
        donorEmail: input.donorEmail,
        donorPhone: input.donorPhone,
        donorCity: input.donorCity,
        donorGotra: input.donorGotra,
        donorPan: input.donorPan,
        dpdpConsent: input.dpdpConsent,
        paymentChannel: input.paymentChannel,
        virtualAccountNo: input.virtualAccountNo,
        virtualIfsc: input.virtualIfsc,
        status: 'CREATED',
        razorpayLiveMode: input.razorpayLiveMode,
      })
      .returning();
    return row;
  } catch (error) {
    console.error('Database createOrderRecord failed:', error);
    throw new Error('Unable to create donation order right now.', { cause: error });
  }
}

export async function getOrderByOrderId(orderId: string) {
  try {
    const [row] = await db.select().from(orders).where(eq(orders.orderId, orderId)).limit(1);
    return row ?? null;
  } catch (error) {
    console.error('Database getOrderByOrderId failed:', error);
    throw new Error('Unable to read order status.', { cause: error });
  }
}

export async function settleWebhookTransaction(params: {
  eventId: string;
  eventType: string;
  orderId: string;
  paymentId: string;
  methodLabel: string;
  outcome: 'CAPTURED' | 'FAILED' | 'PENDING';
  signatureVerified: boolean;
}) {
  try {
    return await db.transaction(async (tx) => {
      const insertedEvents = await tx
        .insert(webhookEvents)
        .values({
          eventId: params.eventId,
          eventType: params.eventType,
          orderId: params.orderId,
          signatureVerified: params.signatureVerified,
          outcome: params.outcome,
        })
        .onConflictDoNothing({ target: webhookEvents.eventId })
        .returning();

      if (insertedEvents.length === 0) {
        return { duplicateIgnored: true as const, order: null };
      }

      const [existingOrder] = await tx
        .select()
        .from(orders)
        .where(eq(orders.orderId, params.orderId))
        .limit(1);

      if (!existingOrder) {
        return { duplicateIgnored: false as const, order: null };
      }

      // Guard: never downgrade an already CAPTURED order
      if (existingOrder.status === 'CAPTURED') {
        return { duplicateIgnored: true as const, order: existingOrder };
      }

      const receiptNo =
        params.outcome === 'CAPTURED'
          ? `JSH-80G-${Math.floor(100000 + Math.random() * 900000)}`
          : null;

      const [updatedOrder] = await tx
        .update(orders)
        .set({
          status: params.outcome,
          paymentId: params.paymentId || existingOrder.paymentId,
          paymentMethodLabel: params.methodLabel || existingOrder.paymentMethodLabel,
          receiptNo: receiptNo ?? existingOrder.receiptNo,
          updatedAt: new Date(),
        })
        .where(eq(orders.id, existingOrder.id))
        .returning();

      if (params.outcome === 'CAPTURED' && updatedOrder) {
        await tx
          .insert(devoteeEntries)
          .values({
            name: updatedOrder.donorName,
            city: updatedOrder.donorCity || 'हरियाणा / भारत',
            role: updatedOrder.amountPaise >= 5100000 ? 'संस्थापक संरक्षक' : 'सहयोगी भक्त',
            sevaType: updatedOrder.causeName,
            sourceOrderId: updatedOrder.orderId,
          })
          .onConflictDoNothing({ target: devoteeEntries.sourceOrderId });
      }

      return { duplicateIgnored: false as const, order: updatedOrder };
    });
  } catch (error) {
    console.error('Database settleWebhookTransaction failed:', error);
    throw new Error('Failed to process payment settlement.', { cause: error });
  }
}

export async function getDonationsForUser(uid: string) {
  try {
    return await db
      .select({
        orderId: orders.orderId,
        causeName: orders.causeName,
        dhamRef: orders.dhamRef,
        frequency: orders.frequency,
        amountPaise: orders.amountPaise,
        currency: orders.currency,
        donorName: orders.donorName,
        donorPan: orders.donorPan,
        paymentChannel: orders.paymentChannel,
        paymentMethodLabel: orders.paymentMethodLabel,
        paymentId: orders.paymentId,
        receiptNo: orders.receiptNo,
        status: orders.status,
        createdAt: orders.createdAt,
      })
      .from(orders)
      .where(eq(orders.userUid, uid))
      .orderBy(desc(orders.createdAt));
  } catch (error) {
    console.error('Database getDonationsForUser failed:', error);
    throw new Error('Unable to load your donations.', { cause: error });
  }
}

export async function getAdminLedger() {
  try {
    const orderRows = await db
      .select()
      .from(orders)
      .orderBy(desc(orders.createdAt))
      .limit(100);
    const webhookRows = await db
      .select()
      .from(webhookEvents)
      .orderBy(desc(webhookEvents.receivedAt))
      .limit(50);
    return { orders: orderRows, webhookEvents: webhookRows };
  } catch (error) {
    console.error('Database getAdminLedger failed:', error);
    throw new Error('Unable to load admin ledger.', { cause: error });
  }
}

export async function getDiyaStats() {
  try {
    const [{ count }] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(diyaSankalps);
    const recent = await db
      .select({
        id: diyaSankalps.id,
        devoteeName: diyaSankalps.devoteeName,
        prayer: diyaSankalps.prayer,
        createdAt: diyaSankalps.createdAt,
      })
      .from(diyaSankalps)
      .orderBy(desc(diyaSankalps.createdAt))
      .limit(5);
    return { totalCount: BASE_DIYA_COUNT + (count || 0), recent };
  } catch (error) {
    console.error('Database getDiyaStats failed:', error);
    throw new Error('Unable to fetch diya count.', { cause: error });
  }
}

export async function recordDiyaSankalp(devoteeName: string, prayer: string) {
  try {
    const [row] = await db
      .insert(diyaSankalps)
      .values({ devoteeName, prayer })
      .returning();
    const stats = await getDiyaStats();
    return { entry: row, ...stats };
  } catch (error) {
    console.error('Database recordDiyaSankalp failed:', error);
    throw new Error('Unable to save your diya sankalp.', { cause: error });
  }
}

export async function getDevoteesList() {
  try {
    const existing = await db
      .select()
      .from(devoteeEntries)
      .orderBy(desc(devoteeEntries.id));

    if (existing.length === 0) {
      await db.insert(devoteeEntries).values(SEED_DEVOTEES);
      return await db.select().from(devoteeEntries).orderBy(desc(devoteeEntries.id));
    }
    return existing;
  } catch (error) {
    console.error('Database getDevoteesList failed:', error);
    throw new Error('Unable to load devotee directory.', { cause: error });
  }
}
