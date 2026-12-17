import { InnerPage, innerMeta } from '@/components/InnerPage';
export const dynamic = 'force-static';
export const metadata = innerMeta('contact', 'es');
export default function Page() { return <InnerPage pageKey="contact" lang="es" />; }
