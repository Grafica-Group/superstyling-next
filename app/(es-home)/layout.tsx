// Root layout of the Spanish home. Each language and kind of page has its own root layout, so <html lang> is right from the server.
import type { ReactNode } from 'react';
import { Document } from '@/components/Document';
export { viewport } from '@/components/Document';
export default function Layout({ children }: { children: ReactNode }) { return <Document lang="es">{children}</Document>; }
