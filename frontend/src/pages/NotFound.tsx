import { Home } from 'lucide-react';
import { Link } from 'react-router-dom';

import { Seo } from '@/components/Seo';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/auth';

export function NotFound() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return (
    <div className="container flex min-h-[70vh] flex-col items-center justify-center text-center">
      <Seo title="Page not found" noIndex />
      <p className="text-7xl font-extrabold text-primary">404</p>
      <h1 className="mt-4 text-2xl font-bold">Page not found</h1>
      <p className="mt-2 max-w-sm text-muted-foreground">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link to={isAuthenticated ? '/dashboard' : '/'} className="mt-6">
        <Button leftIcon={<Home className="h-4 w-4" />}>
          Back to {isAuthenticated ? 'dashboard' : 'home'}
        </Button>
      </Link>
    </div>
  );
}
