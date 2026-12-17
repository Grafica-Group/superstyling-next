import { CasePage, caseMeta } from '@/components/CasePage';

export const revalidate = 3600;
export const dynamicParams = true;
export async function generateStaticParams() { return []; }
export function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { return caseMeta(params, 'en'); }
export default function Page({ params }: { params: Promise<{ slug: string }> }) { return <CasePage params={params} lang="en" />; }
