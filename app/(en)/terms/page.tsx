import { InnerPage, innerMeta } from '@/components/InnerPage';
export const dynamic = 'force-static';
export const metadata = innerMeta('terms', 'en');
export default function Page() { return <InnerPage pageKey="terms" lang="en" />; }
