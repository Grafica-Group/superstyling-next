// The 404 page, prerendered. cf-worker.mjs serves it, with status 404, for every address Next answers 404 in this language: Next 16
// renders a dynamic notFound() in the browser, and this site sends no React to the browser.
import { Lost, lostMeta } from '@/components/Lost';
export const dynamic = 'force-static';
export const metadata = lostMeta('en');
export default function Page() { return <Lost lang="en" />; }
