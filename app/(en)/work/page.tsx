import { InnerPage, innerMeta } from '@/components/InnerPage';
export const dynamic = 'force-static';
export const metadata = innerMeta('work', 'en');
export default function Page() { return <InnerPage pageKey="work" lang="en" />; }
