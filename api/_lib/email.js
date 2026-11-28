// Sends email from your own Gmail (Gmail App Password), so guests can get a copy of their order.
// Falls back to Resend's test sender (host-only) if the Gmail settings aren't added yet.
//
// Vercel environment variables:
//   GMAIL_USER          your Gmail address, e.g. johanyongg@gmail.com
//   GMAIL_APP_PASSWORD  the 16-letter App Password (spaces are fine)
//   HOST_EMAIL          where order emails go (defaults to GMAIL_USER)
import nodemailer from 'nodemailer';
import { Resend } from 'resend';

const TEST_SENDER = 'CNY BBQ <onboarding@resend.dev>';

function gmailConfigured() {
  return Boolean(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD);
}

export function emailConfigured() {
  return gmailConfigured() || Boolean(process.env.RESEND_API_KEY);
}

export function hostEmail() {
  return process.env.HOST_EMAIL || process.env.GMAIL_USER || 'johanyongg@gmail.com';
}

// Gmail can email anyone. Resend's test sender can only reach your own account,
// so guests are only emailed with Gmail (or Resend with your own domain in RESEND_FROM).
export function canEmailGuests() {
  return gmailConfigured() || Boolean(process.env.RESEND_FROM);
}

let transport;
function gmail() {
  if (!transport) {
    transport = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.GMAIL_USER.trim(),
        pass: process.env.GMAIL_APP_PASSWORD.replace(/\s+/g, ''),
      },
    });
  }
  return transport;
}

export async function sendEmail({ to, subject, text, html, replyTo }) {
  if (gmailConfigured()) {
    try {
      await gmail().sendMail({
        from: `"CNY BBQ" <${process.env.GMAIL_USER.trim()}>`,
        to,
        subject,
        text,
        ...(html ? { html } : {}),
        ...(replyTo ? { replyTo } : {}),
      });
    } catch (err) {
      const hint = /535|Invalid login|Username and Password/i.test(err.message)
        ? ' (check GMAIL_USER and GMAIL_APP_PASSWORD; use an App Password, not your normal password)'
        : '';
      throw new Error(`Email failed: ${err.message}${hint}`);
    }
    return;
  }

  if (!process.env.RESEND_API_KEY) throw new Error('Email is not set up (add GMAIL_USER and GMAIL_APP_PASSWORD)');
  const resend = new Resend(process.env.RESEND_API_KEY);
  const { error } = await resend.emails.send({
    from: process.env.RESEND_FROM || TEST_SENDER,
    to,
    subject,
    text,
    ...(html ? { html } : {}),
    ...(replyTo ? { replyTo } : {}),
  });
  // Resend returns { data, error } instead of throwing, so check it explicitly
  if (error) throw new Error(`Email failed: ${error.message || error.name || 'unknown error'}`);
}
