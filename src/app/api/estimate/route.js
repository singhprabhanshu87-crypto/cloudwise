import { NextResponse } from 'next/server';
import { validateWorkloadInput, calculateEstimate } from '../../../lib/calculations';

// POST /api/estimate — validates workload input and returns the full breakdown.
// Does NOT require DATABASE_URL.
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const check = validateWorkloadInput(body);
  if (!check.valid) {
    return NextResponse.json({ error: check.error }, { status: 400 });
  }

  const result = calculateEstimate(check.value);
  return NextResponse.json(result);
}
