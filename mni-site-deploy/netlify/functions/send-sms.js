/**
 * Netlify Function: send-sms
 * POST /.netlify/functions/send-sms
 * Body: { phone: "08012345678", message: "Your application…" }
 *
 * Uses Termii (Nigerian SMS gateway). Swap for Twilio if preferred.
 * Required env vars:
 *   TERMII_API_KEY    — Termii API key
 *   TERMII_SENDER_ID  — Approved sender ID (e.g. "MNIPH")
 */

const CORS = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

exports.handler = async function (event) {
  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers: CORS, body: '' };
  if (event.httpMethod !== 'POST') return { statusCode: 405, headers: CORS, body: JSON.stringify({ error: 'Method Not Allowed' }) };

  let phone, message;
  try {
    const body = JSON.parse(event.body || '{}');
    phone   = (body.phone   || '').replace(/\D/g, '');
    message = (body.message || '').slice(0, 160);
  } catch {
    return { statusCode: 400, headers: CORS, body: JSON.stringify({ error: 'Invalid body' }) };
  }

  if (!phone || !message) {
    return { statusCode: 400, headers: CORS, body: JSON.stringify({ error: 'phone and message required' }) };
  }

  // Normalise Nigerian number to international format
  if (phone.startsWith('0')) phone = '234' + phone.slice(1);

  const apiKey   = process.env.TERMII_API_KEY;
  const senderId = process.env.TERMII_SENDER_ID || 'MNIPH';

  if (!apiKey) {
    // Log in dev; don't fail silently in production
    console.warn('[send-sms] TERMII_API_KEY not set — SMS not sent to', phone);
    return { statusCode: 200, headers: CORS, body: JSON.stringify({ sent: false, reason: 'API key not configured' }) };
  }

  try {
    const res = await fetch('https://api.ng.termii.com/api/sms/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        to: phone,
        from: senderId,
        sms: message,
        type: 'plain',
        channel: 'dnd',
        api_key: apiKey,
      }),
    });

    const data = await res.json();
    return { statusCode: 200, headers: CORS, body: JSON.stringify({ sent: true, data }) };
  } catch (err) {
    console.error('[send-sms] Termii error:', err.message);
    return { statusCode: 500, headers: CORS, body: JSON.stringify({ error: 'SMS failed' }) };
  }
};
