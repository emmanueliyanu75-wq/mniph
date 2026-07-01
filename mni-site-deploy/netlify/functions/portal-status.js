/**
 * Netlify Function: portal-status
 * GET /.netlify/functions/portal-status
 * Returns { open: true|false } based on PORTAL_OPEN env var.
 * Set PORTAL_OPEN=true in Netlify environment variables to open the portal.
 */
exports.handler = async function (event) {
  if (event.httpMethod !== 'GET') {
    return { statusCode: 405, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ error: 'Method Not Allowed' }) };
  }

  const open = process.env.PORTAL_OPEN === 'true';

  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'public, max-age=60, stale-while-revalidate=300',
      'Access-Control-Allow-Origin': '*',
    },
    body: JSON.stringify({ open }),
  };
};
