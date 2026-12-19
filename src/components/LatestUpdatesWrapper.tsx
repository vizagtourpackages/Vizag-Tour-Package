'use client';

import { useSelectedLayoutSegment } from 'next/navigation';
import { ReactNode } from 'react';

/**
 * The home page has its own updates section, so the shared one is hidden there.
 * The layout segment (null on home) is the same on the server and in the browser.
 */
export default function LatestUpdatesWrapper({ children }: { children: ReactNode }) {
  const segment = useSelectedLayoutSegment();
  if (segment === null) return null;
  return <>{children}</>;
}
