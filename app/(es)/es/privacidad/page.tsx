import { InnerPage, innerMeta } from '@/components/InnerPage';
export const dynamic = 'force-static';
export const metadata = innerMeta('privacy', 'es');
export default function Page() { return <InnerPage pageKey="privacy" lang="es" />; }
