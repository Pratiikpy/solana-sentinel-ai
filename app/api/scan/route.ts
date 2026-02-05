import { NextRequest, NextResponse } from 'next/server';
import SentinelDetector from '../../../src/detector/index';

export async function POST(request: NextRequest) {
  try {
    const { tokenMint } = await request.json();

    if (!tokenMint) {
      return NextResponse.json(
        { error: 'Token mint address is required' },
        { status: 400 }
      );
    }

    const rpcUrl = process.env.SOLANA_RPC_URL || 'https://api.devnet.solana.com';
    const detector = new SentinelDetector(rpcUrl);

    const report = await detector.scanToken(tokenMint);

    return NextResponse.json(report);
  } catch (error) {
    console.error('Scan API error:', error);
    return NextResponse.json(
      { error: 'Failed to scan token' },
      { status: 500 }
    );
  }
}
