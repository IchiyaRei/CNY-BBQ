// POST /api/contact  -> a guest sends a question by email
import { allowMethods, getBody, cleanText, isEmail } from './_lib/http.js';
import { sendEmail, emailConfigured, hostEmail } from './_lib/email.js';

export default async function handler(req, res) {
  if (!allowMethods(req, res, ['POST'])) return;

  const body = getBody(req);
  if (body.website) return res.status(200).json({ ok: true }); // bot trap

  const name = cleanText(body.name, 80);
  const email = cleanText(body.email, 120);
  const message = cleanText(body.message, 4000);

  if (!isEmail(email)) return res.status(400).json({ ok: false, error: 'Please enter a valid email.' });
  if (message.length < 2) return res.status(400).json({ ok: false, error: 'Please write a message.' });
  if (!emailConfigured()) {
    return res.status(500).json({ ok: false, error: 'Email is not set up yet. Please use the email link instead.' });
  }

  try {
    await sendEmail({
      to: hostEmail(),
      subject: `CNY BBQ question from ${name || email}`,
      text: `From: ${name || '-'} <${email}>\n\n${message}`,
      replyTo: email,
    });
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Contact email failed:', err);
    return res.status(500).json({ ok: false, error: 'Failed to send. Please try again later or use the email link.' });
  }
}
