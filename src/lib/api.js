// Calls to the /api functions. Always resolves to { ok, ...data } or { ok: false, error }.

async function request(url, options) {
  try {
    const response = await fetch(url, options);
    let data = {};
    try {
      data = await response.json();
    } catch {
      /* non-JSON reply */
    }
    if (!response.ok || data.ok === false) {
      return {
        ok: false,
        status: response.status,
        error:
          data.error ||
          (response.status === 404
            ? 'The server functions are not running. Use "npm run dev:full" locally, or deploy to Vercel.'
            : `Something went wrong (HTTP ${response.status}).`),
      };
    }
    return { ok: true, ...data };
  } catch {
    return { ok: false, error: 'Could not reach the server. Check your connection and try again.' };
  }
}

export function postJSON(url, body, headers = {}) {
  return request(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });
}

export function getJSON(url, headers = {}) {
  return request(url, { headers });
}
