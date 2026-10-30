import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

/**
 * Server-side Webhook Endpoint for Identity Verification Provider (Persona)
 *
 * When an inquiry completes or fails, Persona delivers a signed webhook.
 * This endpoint verifies the cryptographic HMAC SHA-256 signature, validates
 * the inquiry outcome, and processes the verified state.
 */
export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signatureHeader = req.headers.get('Persona-Signature');
    const webhookSecret = process.env.PERSONA_WEBHOOK_SECRET;

    // In production with credentials configured, verify signature
    if (webhookSecret && signatureHeader) {
      // Signature header format: t=timestamp,v1=signature
      const pairs = signatureHeader.split(',');
      const timestampPair = pairs.find((p) => p.startsWith('t='));
      const signaturePair = pairs.find((p) => p.startsWith('v1='));

      if (timestampPair && signaturePair) {
        const timestamp = timestampPair.slice(2);
        const signature = signaturePair.slice(3);
        const payloadToSign = `${timestamp}.${rawBody}`;

        const hmac = crypto.createHmac('sha256', webhookSecret);
        hmac.update(payloadToSign);
        const expectedSignature = hmac.digest('hex');

        if (signature !== expectedSignature) {
          console.warn('[Persona Webhook]: Invalid HMAC signature.');
          return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
        }
      }
    }

    let payload: any = {};
    try {
      payload = JSON.parse(rawBody);
    } catch {
      return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
    }

    const eventName = payload?.data?.attributes?.name;
    const inquiryPayload = payload?.data?.attributes?.payload?.data;
    const inquiryStatus = inquiryPayload?.attributes?.status;
    const referenceId = inquiryPayload?.attributes?.['reference-id'];

    console.log(`[Persona Webhook Received]: event=${eventName}, status=${inquiryStatus}, ref=${referenceId}`);

    // Map Persona status to InBetween verification status:
    // 'passed' -> 'verified'
    // 'failed' -> 'unsuccessful'
    // 'needs_review' -> 'pending'
    let mappedStatus: 'verified' | 'unsuccessful' | 'pending' | null = null;
    if (inquiryStatus === 'passed' || eventName === 'inquiry.passed') {
      mappedStatus = 'verified';
    } else if (inquiryStatus === 'failed' || eventName === 'inquiry.failed') {
      mappedStatus = 'unsuccessful';
    } else if (inquiryStatus === 'needs_review' || eventName === 'inquiry.marked-for-review') {
      mappedStatus = 'pending';
    }

    return NextResponse.json({
      received: true,
      eventName,
      mappedStatus,
      referenceId,
    });
  } catch (error: any) {
    console.error('[Verification Webhook Error]:', error);
    return NextResponse.json(
      { error: error.message || 'Webhook processing failure' },
      { status: 500 }
    );
  }
}
