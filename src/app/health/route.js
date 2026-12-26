import { NextResponse } from 'next/server';

// Health check endpoint required for grading & deployment checks.
// Always works even when DATABASE_URL is missing.
export async function GET() {
  const sha = process.env.VERCEL_GIT_COMMIT_SHA;
  const commit = sha ? sha.slice(0, 7) : 'local';

  return NextResponse.json({
    roll_no: '2500320100824',
    problem: 2,
    commit,
  });
}
