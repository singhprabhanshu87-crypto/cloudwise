import { NextResponse } from 'next/server';
import { ensureTable } from '../../../../lib/db';

// GET /api/scenarios/[id] — returns one saved scenario by id.
export async function GET(_request, { params }) {
  const id = params?.id;
  if (!id || typeof id !== 'string') {
    return NextResponse.json({ error: 'Invalid scenario id.' }, { status: 400 });
  }

  try {
    const sql = await ensureTable();
    const rows = await sql`
      SELECT id, name, created_at, input, result
      FROM scenarios
      WHERE id = ${id}
      LIMIT 1
    `;

    if (rows.length === 0) {
      return NextResponse.json({ error: 'Scenario not found.' }, { status: 404 });
    }

    const row = rows[0];
    return NextResponse.json({
      id: row.id,
      name: row.name,
      createdAt: new Date(row.created_at).toISOString().slice(0, 10),
      input: row.input,
      result: row.result,
    });
  } catch (err) {
    const status = err.code === 'NO_DATABASE_URL' ? 503 : 500;
    return NextResponse.json(
      { error: err.message || 'Failed to load scenario.' },
      { status }
    );
  }
}
