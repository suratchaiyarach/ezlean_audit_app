import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Layout } from '@/components/layout/Layout'
import { AuditForm } from '@/pages/AuditForm'
import { Dashboard } from '@/pages/Dashboard'
import { History } from '@/pages/History'
import { Reports } from '@/pages/Reports'
import { Management } from '@/pages/Management'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="audit" element={<AuditForm />} />
          <Route path="audit/:id" element={<AuditForm />} />
          <Route path="history" element={<History />} />
          <Route path="reports" element={<Reports />} />
          <Route path="management" element={<Management />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
