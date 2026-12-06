import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import Layouts from './components/Layouts.jsx'
import Home from './pages/Home.jsx'
import MyBets from './pages/MyBets.jsx'
import MyGroups from './pages/MyGroups.jsx'
import Settlements from './pages/Settlements.jsx'
import Login from './pages/Login.jsx'
import { AuthProvider, useAuth } from './context/AuthContext.jsx'
import './App.css'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="login" element={<Login />} />
          <Route element={<RequireAuth />}>
            <Route element={<Layouts />}>
              <Route index element={<Home />} />
              <Route path="mybets" element={<MyBets />} />
              <Route path="mygroups" element={<MyGroups />} />
              <Route path="settlements" element={<Settlements />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

function RequireAuth() {
  const { user, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return <main className="auth-page"><p role="status">Checking your session…</p></main>
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <Outlet />
}

export default App
