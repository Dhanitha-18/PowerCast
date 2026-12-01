import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { Footer } from './Footer';

type PageContainerProps = {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
};

export function PageContainer({ title, subtitle, children }: PageContainerProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          title={title}
          subtitle={subtitle}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />
        <main className="flex-1 p-4 lg:p-6">
          <div className="mx-auto max-w-[1440px] space-y-5">{children}</div>
        </main>
        <Footer />
      </div>
    </div>
  );
}
