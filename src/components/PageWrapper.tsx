'use client';

import { usePathname } from 'next/navigation';
import { ReactNode } from 'react';

interface PageWrapperProps {
  children: ReactNode;
}

export default function PageWrapper({ children }: PageWrapperProps) {
  const pathname = usePathname();
  const isHomePage = pathname === '/';
  
  // Apply padding-top to all pages except the home page to account for the fixed header
  // The header height + top bar is approximately 118px, so 120px provides good clearance
  const paddingTop = isHomePage ? '0' : '120px';

  return (
    <main style={{ paddingTop, minHeight: '100vh', position: 'relative' }}>
      {children}
    </main>
  );
}
