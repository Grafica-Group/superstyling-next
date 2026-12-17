// Root layout of the Spanish interior pages, the Spanish case studies and the Spanish 404.
import type { ReactNode } from 'react';
import { Document } from '@/components/Document';
export { viewport } from '@/components/Document';
export default function Layout({ children }: { children: ReactNode }) { return <Document lang="es" bodyClass="inner">{children}</Document>; }
