import { Github, Instagram, Linkedin, Mail, Youtube } from 'lucide-react';

import { Logo } from '@/components/layout/Logo';

const PROJECT_NAME = 'AsurPay';

const socials = [
  {
    label: 'LinkedIn',
    href: 'https://in.linkedin.com/in/aashana1012',
    icon: Linkedin,
  },
  {
    label: 'GitHub',
    href: 'https://github.com/aashishbharti04',
    icon: Github,
  },
  {
    label: 'YouTube',
    href: 'https://www.youtube.com/@CodeWithAsur',
    icon: Youtube,
  },
  {
    label: 'Instagram',
    href: 'https://www.instagram.com/asurwave1012?igsh=ZDBlY2NtczJ5cmMw',
    icon: Instagram,
  },
];

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-border bg-card/50">
      <div className="container py-12">
        <div className="grid gap-10 md:grid-cols-3">
          <div className="space-y-3">
            <Logo />
            <p className="max-w-xs text-sm text-muted-foreground">
              A secure, modern ATM banking simulator — built to feel like a real
              fintech product, and fully open source.
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Contact
            </h4>
            <a
              href="mailto:aashish@marketdoctorsonline.com"
              className="inline-flex items-center gap-2 text-sm text-foreground transition-colors hover:text-primary"
            >
              <Mail className="h-4 w-4" />
              aashish@marketdoctorsonline.com
            </a>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Connect
            </h4>
            <div className="flex gap-2">
              {socials.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  title={label}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  <Icon className="h-5 w-5" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-border pt-6 text-sm text-muted-foreground sm:flex-row">
          <p>
            © {year} {PROJECT_NAME}. All rights reserved.
          </p>
          <p className="text-center sm:text-right">
            Open source — available for educational, learning, and community
            contributions.
          </p>
        </div>
      </div>
    </footer>
  );
}
