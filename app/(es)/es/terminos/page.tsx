import { InnerPage, innerMeta } from '@/components/InnerPage';
export const dynamic = 'force-static';
export const metadata = innerMeta('terms', 'es');
export default function Page() { return <InnerPage pageKey="terms" lang="es" />; }
