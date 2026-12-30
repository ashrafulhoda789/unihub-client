import { NextResponse } from 'next/server';
import { getHomeStats } from '@/lib/api/homeStats';

export const revalidate = 60;

export async function GET() {
    const stats = await getHomeStats();
    return NextResponse.json(stats);
}