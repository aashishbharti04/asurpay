import { Loader2 } from 'lucide-react';
import { Suspense, lazy } from 'react';
import { Route, Routes } from 'react-router-dom';

import { AppLayout } from '@/components/layout/AppLayout';
import { ProtectedRoute } from '@/components/ProtectedRoute';

// Route-level code splitting: each page ships in its own lazily-loaded chunk.
const Landing = lazy(() =>
  import('@/pages/Landing').then((m) => ({ default: m.Landing })),
);
const Login = lazy(() =>
  import('@/pages/Login').then((m) => ({ default: m.Login })),
);
const Register = lazy(() =>
  import('@/pages/Register').then((m) => ({ default: m.Register })),
);
const Dashboard = lazy(() =>
  import('@/pages/Dashboard').then((m) => ({ default: m.Dashboard })),
);
const Deposit = lazy(() =>
  import('@/pages/Deposit').then((m) => ({ default: m.Deposit })),
);
const Withdraw = lazy(() =>
  import('@/pages/Withdraw').then((m) => ({ default: m.Withdraw })),
);
const Transfer = lazy(() =>
  import('@/pages/Transfer').then((m) => ({ default: m.Transfer })),
);
const Settings = lazy(() =>
  import('@/pages/Settings').then((m) => ({ default: m.Settings })),
);
const NotFound = lazy(() =>
  import('@/pages/NotFound').then((m) => ({ default: m.NotFound })),
);

function PageLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-primary" aria-label="Loading" />
    </div>
  );
}

export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<Landing />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />

          <Route element={<ProtectedRoute />}>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="deposit" element={<Deposit />} />
            <Route path="withdraw" element={<Withdraw />} />
            <Route path="transfer" element={<Transfer />} />
            <Route path="settings" element={<Settings />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
