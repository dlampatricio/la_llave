'use client';

import { AdminNav } from '@/components/admin/admin-nav';
import { ThemeToggle } from '@/components/theme-toggle';
import { LogoutButton } from '@/components/admin/logout-button';
import { Drawer } from '@/components/ui/drawer';
import { Menu } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

export function MobileNav({ signOutAction }: { signOutAction: () => Promise<void> }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;

    const query = window.matchMedia('(min-width: 1024px)');
    function handleChange(e: MediaQueryListEvent) {
      if (e.matches) setOpen(false);
    }
    query.addEventListener('change', handleChange);
    return () => query.removeEventListener('change', handleChange);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-label="Abrir menú de navegación"
        className="inline-flex h-9 w-9 shrink-0 items-center justify-center transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <Menu className="h-4 w-4" aria-hidden="true" />
      </button>

      <Drawer open={open} onClose={() => setOpen(false)} title="Navegación" footer={<LogoutButton signOutAction={signOutAction} />}>
        <AdminNav />
        <div className="mt-5 space-y-1">
          <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            Tema
          </p>
          <ThemeToggle withLabel />
        </div>
      </Drawer>
    </>
  );
}
