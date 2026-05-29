import { motion } from 'framer-motion';
import {
  ArrowLeftRight,
  ArrowRight,
  Github,
  LineChart,
  Lock,
  Moon,
  ShieldCheck,
  Smartphone,
  Zap,
} from 'lucide-react';
import { Link } from 'react-router-dom';

import { Seo } from '@/components/Seo';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

const features = [
  {
    icon: ShieldCheck,
    title: 'Bank-grade security',
    description:
      'PIN codes are hashed with PBKDF2, every request is JWT-authenticated, and all input is validated server-side.',
  },
  {
    icon: ArrowLeftRight,
    title: 'Atomic transfers',
    description:
      'Money never goes missing — transfers debit and credit both accounts in a single, all-or-nothing transaction.',
  },
  {
    icon: LineChart,
    title: 'Live dashboard',
    description:
      'Track balance, deposits, withdrawals and a full transaction history in a clean, real-time dashboard.',
  },
  {
    icon: Moon,
    title: 'Light & dark mode',
    description:
      'A premium interface that respects your system theme and remembers your preference.',
  },
  {
    icon: Smartphone,
    title: 'Responsive everywhere',
    description:
      'Designed mobile-first and polished for tablet and desktop — it works beautifully on any screen.',
  },
  {
    icon: Zap,
    title: 'Fast & accessible',
    description:
      'Code-split routes, skeleton loaders and keyboard-friendly, screen-reader-ready components.',
  },
];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};
const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0 },
};

export function Landing() {
  return (
    <>
      <Seo title="Modern ATM Banking System" />

      {/* Hero */}
      <section className="gradient-mesh relative overflow-hidden">
        <div className="container py-20 sm:py-28">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mx-auto max-w-3xl text-center"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-sm text-muted-foreground">
              <Lock className="h-3.5 w-3.5 text-primary" />
              Secure · Open source · Production-ready
            </span>
            <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-6xl">
              Banking that feels{' '}
              <span className="bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">
                effortless
              </span>
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-lg text-muted-foreground">
              AsurPay is a modern ATM banking simulator. Open an account,
              deposit, withdraw and transfer money — all from a polished,
              lightning-fast dashboard.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link to="/register">
                <Button size="lg" className="group">
                  Get started free
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Button>
              </Link>
              <Link to="/login">
                <Button size="lg" variant="outline">
                  Sign in
                </Button>
              </Link>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              Try the demo account · <span className="font-semibold">1012</span>{' '}
              / PIN <span className="font-semibold">4321</span>
            </p>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="container py-16 sm:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight">
            Everything you'd expect from a real bank
          </h2>
          <p className="mt-3 text-muted-foreground">
            Built with the same care as a production fintech product.
          </p>
        </div>

        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-80px' }}
          className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {features.map(({ icon: Icon, title, description }) => (
            <motion.div key={title} variants={item}>
              <Card className="h-full p-6 transition-shadow hover:shadow-glow">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="mt-4 text-lg font-semibold">{title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  {description}
                </p>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* CTA */}
      <section className="container pb-20">
        <Card className="gradient-mesh flex flex-col items-center gap-4 p-10 text-center">
          <h2 className="text-2xl font-bold sm:text-3xl">
            Open your account in seconds
          </h2>
          <p className="max-w-md text-muted-foreground">
            No setup, no cost. AsurPay is free and open source — explore the code
            or deploy your own instance.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link to="/register">
              <Button size="lg">Create account</Button>
            </Link>
            <a
              href="https://github.com/aashishbharti04/asurpay"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button size="lg" variant="outline" leftIcon={<Github className="h-4 w-4" />}>
                View on GitHub
              </Button>
            </a>
          </div>
        </Card>
      </section>
    </>
  );
}
