import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/layout/AppShell.tsx'
import { ToastProvider } from './components/ui/Toast.tsx'
import { DashboardPage } from './pages/DashboardPage.tsx'
import { LanguagesPage } from './pages/LanguagesPage.tsx'
import { ApiPage } from './pages/ApiPage.tsx'
import { PrivacyPage } from './pages/PrivacyPage.tsx'
import { SettingsPage } from './pages/SettingsPage.tsx'
import { MonitoringPage } from './pages/MonitoringPage.tsx'
import { QueuePage } from './pages/QueuePage.tsx'
import { TranslationPage } from './pages/TranslationPage.tsx'
import { ModelsPage } from './pages/ModelsPage.tsx'
import { NewRequestPage } from './pages/NewRequestPage.tsx'
import { RequestHistoryPage } from './pages/RequestHistoryPage.tsx'
import { TranscriptionPage } from './pages/TranscriptionPage.tsx'
import { DemoProvider } from './state/DemoStore.tsx'

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <DemoProvider>
          <Routes>
            <Route element={<AppShell />}>
              <Route index element={<DashboardPage />} />
              <Route path="transcription" element={<TranscriptionPage />} />
              <Route path="requests/new" element={<NewRequestPage />} />
              <Route path="requests" element={<RequestHistoryPage />} />
              <Route path="models" element={<ModelsPage />} />
              <Route path="languages" element={<LanguagesPage />} />
              <Route path="translation" element={<TranslationPage />} />
              <Route path="queue" element={<QueuePage />} />
              <Route path="monitoring" element={<MonitoringPage />} />
              <Route path="api" element={<ApiPage />} />
              <Route path="privacy" element={<PrivacyPage />} />
              <Route path="settings" element={<SettingsPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </DemoProvider>
      </ToastProvider>
    </BrowserRouter>
  )
}
