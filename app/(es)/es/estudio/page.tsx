import { InnerPage, innerMeta } from '@/components/InnerPage';
export const dynamic = 'force-static';
export const metadata = innerMeta('studio', 'es');
export default function Page() { return <InnerPage pageKey="studio" lang="es" />; }
