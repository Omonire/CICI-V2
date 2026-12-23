'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

interface Branding {
  appName: string;
  orgName: string;
  primaryColor: string;
}

const DEFAULTS: Branding = {
  appName: 'Cici-Gyde HMS',
  orgName: 'Cici-Gyde Medical Centre',
  primaryColor: '#5B2C6F',
};

const BrandingContext = createContext<Branding>(DEFAULTS);

export function BrandingProvider({ children }: { children: ReactNode }) {
  const [branding] = useState<Branding>(DEFAULTS);

  useEffect(() => {
    document.title = `${branding.appName} | ${branding.orgName}`;
  }, [branding]);

  return <BrandingContext.Provider value={branding}>{children}</BrandingContext.Provider>;
}

export function useBranding() {
  return useContext(BrandingContext);
}

