import { Resend } from 'resend';

const TEST_SENDER = 'CNY BBQ <onboarding@resend.dev>';

export function emailConfigured() {
  return Boolean(process.env.RESEND_API_KEY);
}

export function hostEmail() {
  return process.env.HOST_EMAIL || 'johanyongg@gmail.com';
}

// Guests can only be emailed once you send from your own verified domain (RESEND_FROM).
// Resend's test sender can only deliver to your own account's address.
export function canEmailGuests() {
  return Boolean(process.env.RESEND_FROM);
}

export async function sendEmail({ to, subject, text, replyTo }) {
  if (!emailConfigured()) throw new Error('Email is not set up (RESEND_API_KEY missing)');
  const resend = new Resend(process.env.RESEND_API_KEY);
  const { error } = await resend.emails.send({
    from: process.env.RESEND_FROM || TEST_SENDER,
    to,
    subject,
    text,
    ...(replyTo ? { replyTo } : {}),
  });
  // Resend returns { data, error } instead of throwing, so check it explicitly
  if (error) throw new Error(`Email failed: ${error.message || error.name || 'unknown error'}`);
}
