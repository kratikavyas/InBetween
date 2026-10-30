import { NextRequest, NextResponse } from 'next/server';

/**
 * Server-side Identity Verification Session Creation
 * Integrates with Persona Identity (https://withpersona.com) for live selfie
 * and biometric liveness cross-comparison with the user's profile photo.
 *
 * All secret API keys remain strictly on the server (never exposed to browser client).
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { userId, photoUrl } = body;

    if (!userId) {
      return NextResponse.json(
        { ok: false, error: 'User ID is required to initiate verification.' },
        { status: 400 }
      );
    }

    const apiKey = process.env.PERSONA_API_KEY;
    const templateId = process.env.PERSONA_TEMPLATE_ID;

    // Check if external identity provider credentials are set up
    if (!apiKey || !templateId) {
      return NextResponse.json(
        {
          ok: false,
          status: 'pending_provider_setup',
          provider: 'Persona Identity (Inquiries API)',
          message:
            'Identity verification provider credentials are not yet configured on this server. To activate live selfie facial cross-matching, add PERSONA_API_KEY and PERSONA_TEMPLATE_ID to your environment variables.',
          requiredEnv: ['PERSONA_API_KEY', 'PERSONA_TEMPLATE_ID', 'PERSONA_WEBHOOK_SECRET'],
        },
        { status: 200 }
      );
    }

    // Call Persona Inquiries API server-to-server
    const personaResponse = await fetch('https://withpersona.com/api/v1/inquiries', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Persona-Version': '2023-01-05',
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        data: {
          attributes: {
            'inquiry-template-id': templateId,
            'reference-id': userId,
            fields: {
              ...(photoUrl ? { 'profile-photo-url': photoUrl } : {}),
            },
          },
        },
      }),
    });

    if (!personaResponse.ok) {
      const errorText = await personaResponse.text();
      console.error('[Persona API Error]:', personaResponse.status, errorText);
      return NextResponse.json(
        {
          ok: false,
          status: 'provider_error',
          error: 'Verification provider returned an error while initializing the inquiry.',
        },
        { status: 502 }
      );
    }

    const data = await personaResponse.json();
    const inquiry = data?.data;

    return NextResponse.json({
      ok: true,
      status: 'pending',
      inquiryId: inquiry?.id,
      sessionToken: inquiry?.attributes?.['session-token'],
    });
  } catch (error: any) {
    console.error('[Verification Session Error]:', error);
    return NextResponse.json(
      { ok: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
