import { InnerPage, innerMeta } from '@/components/InnerPage';
export const dynamic = 'force-static';
export const metadata = innerMeta('services', 'en');
export default function Page() { return <InnerPage pageKey="services" lang="en" />; }
