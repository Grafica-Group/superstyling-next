// POST /api/contact: the form's Route Handler. The logic is lib/contact.ts; this file joins it to the Worker's bindings.
// EmailMessage comes from cf-worker.mjs: `cloudflare:email` exists only in workerd, Next's build evaluates this module in Node, and
// the Next server bundle cannot load it at run time («Dynamic require of "cloudflare:email" is not supported», measured on workerd).
import { getCloudflareContext } from '@opennextjs/cloudflare';
import { handleContact } from '@/lib/contact';
import { EMAIL_MESSAGE } from '@/lib/email-message';

export const dynamic = 'force-dynamic';

type EmailMessageClass = new (from: string, to: string, raw: string) => unknown;

async function answer(request: Request) {
  const { env } = await getCloudflareContext({ async: true });
  return handleContact(request, env, (from, to, raw) => {
    const EmailMessage = (globalThis as Record<symbol, unknown>)[EMAIL_MESSAGE] as EmailMessageClass | undefined;
    if (!EmailMessage) throw new Error('EmailMessage was not provided by the Worker entry');
    return new EmailMessage(from, to, raw);
  });
}
export { answer as GET, answer as POST, answer as PUT, answer as PATCH, answer as DELETE, answer as HEAD, answer as OPTIONS };
