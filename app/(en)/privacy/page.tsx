import { InnerPage, innerMeta } from '@/components/InnerPage';
export const dynamic = 'force-static';
export const metadata = innerMeta('privacy', 'en');
export default function Page() { return <InnerPage pageKey="privacy" lang="en" />; }
