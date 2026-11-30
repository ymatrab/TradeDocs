import { getServerEnv } from '@/lib/config/server';
import { isIndexable } from '@/lib/http/base-url';

// The key comes from the deployment environment, so it is read per request.
export const dynamic = 'force-dynamic';

/** IndexNow allows 8–128 letters, digits and dashes. */
const KEY_FORMAT = /^[A-Za-z0-9-]{8,128}$/;

/**
 * The IndexNow key file (https://www.indexnow.org/documentation).
 *
 * Submissions name this file as `keyLocation`, and search engines fetch it to confirm the
 * submitter controls the host. The key is public by design. It is served only on the
 * indexable production site, so a preview can never vouch for URL submissions.
 */
export function GET(): Response {
  const key = getServerEnv().INDEXNOW_KEY;
  if (!isIndexable() || !key || !KEY_FORMAT.test(key)) {
    return new Response('Not found', { status: 404 });
  }
  return new Response(key, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
