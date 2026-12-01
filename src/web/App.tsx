import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell.js';
import { ProtectedRoute } from './components/ProtectedRoute.js';
import { AccountSettingsPage } from './pages/AccountSettingsPage.js';
import { CharacterSettingsPage } from './pages/CharacterSettingsPage.js';
import { LoginPage } from './pages/LoginPage.js';
import { SimulatorPage } from './pages/SimulatorPage.js';

export function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route path="/simulator" element={<SimulatorPage />} />
          <Route path="/settings/account" element={<AccountSettingsPage />} />
          <Route path="/settings/character" element={<CharacterSettingsPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/simulator" replace />} />
    </Routes>
  );
}
