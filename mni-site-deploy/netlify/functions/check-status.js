/**
 * Netlify Function: check-status
 * POST /.netlify/functions/check-status
 * Body: { identifier: "email_or_phone" }
 *
 * Required env vars (set in Netlify → Site Settings → Environment Variables):
 *   AIRTABLE_API_KEY   — Airtable Personal Access Token
 *   AIRTABLE_BASE_ID   — Base ID (starts with "app…")
 *   AIRTABLE_TABLE     — Table name (default: "Applications")
 */

const Airtable = require('@airtable/airtable');

const CORS = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

exports.handler = async function (event) {
  // CORS preflight
  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers: CORS, body: '' };
  if (event.httpMethod !== 'POST') return { statusCode: 405, headers: CORS, body: JSON.stringify({ error: 'Method Not Allowed' }) };

  // Parse body
  let identifier;
  try {
    const body = JSON.parse(event.body || '{}');
    identifier = (body.identifier || '').trim();
  } catch {
    return { statusCode: 400, headers: CORS, body: JSON.stringify({ error: 'Invalid JSON body' }) };
  }

  if (!identifier || identifier.length > 200) {
    return { statusCode: 400, headers: CORS, body: JSON.stringify({ error: 'identifier is required' }) };
  }

  // Env var check
  const { AIRTABLE_API_KEY, AIRTABLE_BASE_ID, AIRTABLE_TABLE = 'Applications' } = process.env;
  if (!AIRTABLE_API_KEY || !AIRTABLE_BASE_ID) {
    console.error('[check-status] Missing Airtable env vars');
    return { statusCode: 500, headers: CORS, body: JSON.stringify({ error: 'Service unavailable' }) };
  }

  try {
    const base = new Airtable({ apiKey: AIRTABLE_API_KEY }).base(AIRTABLE_BASE_ID);

    // Sanitise input to prevent formula injection
    const safe = identifier.replace(/'/g, "\\'");
    const formula = `OR({Email}='${safe}', {Phone}='${safe}')`;

    const records = await base(AIRTABLE_TABLE)
      .select({
        filterByFormula: formula,
        maxRecords: 1,
        fields: ['Full Name', 'Status', 'Program Type', 'JAMB Reg No'],
      })
      .firstPage();

    if (!records || !records.length) {
      return { statusCode: 404, headers: CORS, body: JSON.stringify({ error: 'Not found' }) };
    }

    const f = records[0].fields;
    return {
      statusCode: 200,
      headers: CORS,
      body: JSON.stringify({
        fullName:    f['Full Name']    || null,
        status:      f['Status']       || 'Pending',
        programType: f['Program Type'] || null,
        jambRegNo:   f['JAMB Reg No']  || null,
      }),
    };
  } catch (err) {
    console.error('[check-status] Airtable error:', err.message || err);
    return { statusCode: 500, headers: CORS, body: JSON.stringify({ error: 'Service unavailable. Please try again later.' }) };
  }
};
