import { NextResponse } from 'next/server';
import { ensureTable } from '../../../lib/db';
import { validateWorkloadInput, calculateEstimate } from '../../../lib/calculations';

// GET /api/scenarios — returns all saved scenarios (newest first).
export async function GET() {
  try {
    const sql = await ensureTable();
    const rows = await sql`
      SELECT id, name, created_at, input, result
      FROM scenarios
      ORDER BY created_at DESC
    `;

    const scenarios = rows.map((row) => ({
      id: row.id,
      name: row.name,
      createdAt: new Date(row.created_at).toISOString().slice(0, 10),
      input: row.input,
      result: row.result,
    }));

    return NextResponse.json(scenarios);
  } catch (err) {
    const status = err.code === 'NO_DATABASE_URL' ? 503 : 500;
    return NextResponse.json(
      { error: err.message || 'Failed to load scenarios.' },
      { status }
    );
  }
}

// POST /api/scenarios — validates input, calculates estimate, and saves to Postgres.
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const name = typeof body.name === 'string' && body.name.trim()
    ? body.name.trim().slice(0, 120)
    : 'Untitled Scenario';

  const check = validateWorkloadInput(body.input);
  if (!check.valid) {
    return NextResponse.json({ error: check.error }, { status: 400 });
  }

  try {
    const sql = await ensureTable();
    const result = calculateEstimate(check.value);
    const id = `scenario-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    const rows = await sql`
      INSERT INTO scenarios (id, name, input, result)
      VALUES (${id}, ${name}, ${JSON.stringify(check.value)}, ${JSON.stringify(result)})
      RETURNING id, name, created_at, input, result
    `;

    const row = rows[0];
    return NextResponse.json(
      {
        id: row.id,
        name: row.name,
        createdAt: new Date(row.created_at).toISOString().slice(0, 10),
        input: row.input,
        result: row.result,
      },
      { status: 201 }
    );
  } catch (err) {
    const status = err.code === 'NO_DATABASE_URL' ? 503 : 500;
    return NextResponse.json(
      { error: err.message || 'Failed to save scenario.' },
      { status }
    );
  }
}
