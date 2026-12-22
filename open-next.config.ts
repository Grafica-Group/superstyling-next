import { defineCloudflareConfig } from '@opennextjs/cloudflare';
import r2IncrementalCache from '@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache';
import d1NextTagCache from '@opennextjs/cloudflare/overrides/tag-cache/d1-next-tag-cache';
import memoryQueue from '@opennextjs/cloudflare/overrides/queue/memory-queue';

/**
 * The ISR cache on the Workers runtime itself (the gap headless-wp's README names):
 * - rendered pages and unstable_cache entries live in R2 (binding NEXT_INC_CACHE_R2_BUCKET, a prefix per environment);
 * - tag revalidations live in D1 (binding NEXT_TAG_CACHE_D1, table `revalidations`), so revalidateTag() is seen by every isolate;
 * - a stale page is re-rendered in the same isolate after its answer (memory queue). No Durable Object: the Worker keeps no
 *   migration, so `wrangler rollback` to a version from before this build stays possible.
 * - a page already in the cache is answered before the Next server is loaded (cache interception), which is what keeps it near the
 *   free plan's 10 ms of CPU; such an answer says x-opennext-cache, one rendered by Next says x-nextjs-cache.
 */
export default defineCloudflareConfig({
  incrementalCache: r2IncrementalCache,
  tagCache: d1NextTagCache,
  queue: memoryQueue,
  enableCacheInterception: true,
});
