// Single data access layer for CloudWise pages.
// All functions are async and call the real Next.js API routes.

async function parseResponse(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status}).`);
  }
  return data;
}

// POST /api/estimate
export async function estimate(workloadInput) {
  const res = await fetch('/api/estimate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(workloadInput),
  });
  return parseResponse(res);
}

// POST /api/scenarios
export async function saveScenario(name, workloadInput) {
  const res = await fetch('/api/scenarios', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, input: workloadInput }),
  });
  return parseResponse(res);
}

// GET /api/scenarios/[id]
export async function getScenario(id) {
  const res = await fetch(`/api/scenarios/${encodeURIComponent(id)}`);
  if (res.status === 404) return null;
  return parseResponse(res);
}

// GET /api/scenarios
export async function listScenarios() {
  const res = await fetch('/api/scenarios');
  return parseResponse(res);
}
