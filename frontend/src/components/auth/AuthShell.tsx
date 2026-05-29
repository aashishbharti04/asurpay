import { motion } from 'framer-motion';
import { ShieldCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

import { Logo } from '@/components/layout/Logo';

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}

export function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  return (
    <div className="container grid min-h-[calc(100vh-4rem)] items-center gap-10 py-10 lg:grid-cols-2">
      {/* Decorative side panel (desktop only) */}
      <div className="gradient-mesh hidden h-full flex-col justify-between rounded-3xl border border-border p-10 lg:flex">
        <Link to="/">
          <Logo className="text-xl" />
        </Link>
        <div>
          <ShieldCheck className="h-10 w-10 text-primary" />
          <h2 className="mt-4 text-3xl font-bold tracking-tight">
            Your money, beautifully managed.
          </h2>
          <p className="mt-3 max-w-sm text-muted-foreground">
            Deposit, withdraw and transfer in seconds — with the security of a
            real bank and the polish of a modern app.
          </p>
        </div>
        <p className="text-sm text-muted-foreground">
          Open source · MIT licensed
        </p>
      </div>

      {/* Form panel */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mx-auto w-full max-w-md"
      >
        <div className="lg:hidden">
          <Link to="/">
            <Logo className="text-xl" />
          </Link>
        </div>
        <h1 className="mt-6 text-2xl font-bold tracking-tight">{title}</h1>
        <p className="mt-1 text-muted-foreground">{subtitle}</p>
        <div className="mt-6">{children}</div>
        <div className="mt-6 text-center text-sm text-muted-foreground">
          {footer}
        </div>
      </motion.div>
    </div>
  );
}
