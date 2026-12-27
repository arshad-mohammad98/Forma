import { BrowserRouter, Route, Routes } from 'react-router';
import { WORKSPACE_ROUTES } from '@/app/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { HomePage } from '@/pages/HomePage';
import { ModulePlaceholderPage } from '@/pages/ModulePlaceholderPage';
import { NotFoundPage } from '@/pages/NotFoundPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<HomePage />} />
        {WORKSPACE_ROUTES.filter((route) => route.path !== '/').map((route) => (
          <Route
            key={route.id}
            path={route.path}
            element={<ModulePlaceholderPage route={route} />}
          />
        ))}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;
