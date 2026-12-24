import {
  boolean,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name').notNull().default(''),
  role: text('role').notNull().default('donor'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  orderId: text('order_id').notNull().unique(),
  userUid: text('user_uid'),
  causeId: text('cause_id').notNull(),
  causeName: text('cause_name').notNull(),
  dhamRef: text('dham_ref').notNull().default(''),
  frequency: text('frequency').notNull().default('one-time'),
  amountPaise: integer('amount_paise').notNull(),
  currency: text('currency').notNull().default('INR'),
  donorName: text('donor_name').notNull(),
  donorEmail: text('donor_email').notNull(),
  donorPhone: text('donor_phone').notNull(),
  donorCity: text('donor_city').notNull().default(''),
  donorGotra: text('donor_gotra').notNull().default(''),
  donorPan: text('donor_pan').notNull().default(''),
  dpdpConsent: boolean('dpdp_consent').notNull().default(false),
  paymentChannel: text('payment_channel').notNull().default('qr'),
  virtualAccountNo: text('virtual_account_no').notNull().default(''),
  virtualIfsc: text('virtual_ifsc').notNull().default('RAZR0000001'),
  status: text('status').notNull().default('CREATED'),
  paymentMethodLabel: text('payment_method_label').notNull().default(''),
  paymentId: text('payment_id').unique(),
  receiptNo: text('receipt_no').unique(),
  razorpayLiveMode: boolean('razorpay_live_mode').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const webhookEvents = pgTable('webhook_events', {
  id: serial('id').primaryKey(),
  eventId: text('event_id').notNull().unique(),
  eventType: text('event_type').notNull(),
  orderId: text('order_id').notNull().default(''),
  signatureVerified: boolean('signature_verified').notNull().default(false),
  outcome: text('outcome').notNull().default('processed'),
  receivedAt: timestamp('received_at').defaultNow().notNull(),
});

export const diyaSankalps = pgTable('diya_sankalps', {
  id: serial('id').primaryKey(),
  devoteeName: text('devotee_name').notNull(),
  prayer: text('prayer').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const devoteeEntries = pgTable('devotee_entries', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  city: text('city').notNull(),
  role: text('role').notNull(),
  sevaType: text('seva_type').notNull(),
  sourceOrderId: text('source_order_id').unique(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
