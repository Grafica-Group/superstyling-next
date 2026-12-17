import { HomePage, homeMeta } from '@/components/HomePage';
export const dynamic = 'force-static';
export const metadata = homeMeta('es');
export default function Page() { return <HomePage lang="es" />; }
