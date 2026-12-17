// POST /api/contact: the form's Route Handler. The logic is lib/contact.ts; this file joins it to the Worker's bindings.
// `cloudflare:email` exists only in workerd, so it is imported when a request arrives: Next's build evaluates this module in Node.
import { getCloudflareContext } from '@opennextjs/cloudflare';
import { handleContact } from '@/lib/contact';

export const dynamic = 'force-dynamic';

async function answer(request: Request) {
  const { env } = await getCloudflareContext({ async: true });
  return handleContact(request, env, async (from, to, raw) => {
    const { EmailMessage } = await import('cloudflare:email');
    return new EmailMessage(from, to, raw);
  });
}
export { answer as GET, answer as POST, answer as PUT, answer as PATCH, answer as DELETE, answer as HEAD, answer as OPTIONS };
