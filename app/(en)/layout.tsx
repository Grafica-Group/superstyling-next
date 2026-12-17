// Root layout of the English interior pages, the English case studies and the English 404.
import type { ReactNode } from 'react';
import { Document } from '@/components/Document';
export { viewport } from '@/components/Document';
export default function Layout({ children }: { children: ReactNode }) { return <Document lang="en" bodyClass="inner">{children}</Document>; }
