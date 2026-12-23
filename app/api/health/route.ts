import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    service: 'cici-gyde-hms-api',
    mode: 'demo',
    time: new Date().toISOString(),
  });
}
