import { InnerPage, innerMeta } from '@/components/InnerPage';
export const dynamic = 'force-static';
export const metadata = innerMeta('how', 'es');
export default function Page() { return <InnerPage pageKey="how" lang="es" />; }
