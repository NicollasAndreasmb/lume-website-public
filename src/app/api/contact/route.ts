import type { ContactEnv } from '@/lib/contact/email';
import { handleContactRequest, handleContactStatus } from '@/lib/contact/handler';
import { createRateLimiter } from '@/lib/contact/rate-limit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const limiter = createRateLimiter({ limit: 5, windowMs: 10 * 60 * 1000 });

const readEnv = (): ContactEnv => ({
  RESEND_API_KEY: process.env.RESEND_API_KEY,
  CONTACT_FROM_EMAIL: process.env.CONTACT_FROM_EMAIL,
  CONTACT_TO_EMAIL: process.env.CONTACT_TO_EMAIL,
});

export function GET() {
  return handleContactStatus(readEnv());
}

export function POST(request: Request) {
  return handleContactRequest(request, { limiter, env: readEnv() });
}
