import { InnerPage, innerMeta } from '@/components/InnerPage';
export const dynamic = 'force-static';
export const metadata = innerMeta('services', 'es');
export default function Page() { return <InnerPage pageKey="services" lang="es" />; }
