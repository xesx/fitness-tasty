import { Navigate, Route, Routes } from 'react-router'

import { Clients } from './Clients'
import { Header } from './components/layout/Header'
import { Sidebar } from './components/layout/Sidebar'
import { Dashboard } from './Dashboard'

function App() {
  return (
    <div className="flex min-h-screen bg-background text-on-background antialiased">
      <Sidebar />
      <main className="flex w-full flex-1 flex-col md:ml-[280px]">
        <Header />
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/clients" element={<Clients />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
