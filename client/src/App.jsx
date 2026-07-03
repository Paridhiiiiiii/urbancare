import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Navbar from './components/layout/Navbar'

// Pages
import Login from './pages/Login'
import Register from './pages/Register'
import ResidentDashboard from './pages/ResidentDashboard'
import RaiseComplaint from './pages/RaiseComplaint'
import MyComplaints from './pages/MyComplaints'
import Notices from './pages/Notices'
import AdminDashboard from './pages/AdminDashboard'
import AdminComplaints from './pages/AdminComplaints'
import AdminNotices from './pages/AdminNotices'
import AdminAudit from './pages/AdminAudit'
import Landing from './pages/Landing'
import AdminResidents from './pages/AdminResidents'

// Route guards
const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth()
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  )
  return user ? children : <Navigate to="/login" />
}

const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth()
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  )
  return user?.role === 'admin' ? children : <Navigate to="/dashboard" />
}

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth()
  if (loading) return null
  return !user ? children : <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} />
}

export default function App() {
  const { user } = useAuth()

  return (
    <div className="min-h-screen" style={{ background: '#0A0F1E' }}>
      {user && <Navbar />}
      <Routes>
        {/* Public */}
        <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />

        {/* Resident */}
        <Route path="/dashboard" element={<PrivateRoute><ResidentDashboard /></PrivateRoute>} />
        <Route path="/complaints" element={<PrivateRoute><MyComplaints /></PrivateRoute>} />
        <Route path="/raise" element={<PrivateRoute><RaiseComplaint /></PrivateRoute>} />
        <Route path="/notices" element={<PrivateRoute><Notices /></PrivateRoute>} />

        {/* Admin */}
        <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
        <Route path="/admin/complaints" element={<AdminRoute><AdminComplaints /></AdminRoute>} />
        <Route path="/admin/notices" element={<AdminRoute><AdminNotices /></AdminRoute>} />
        <Route path="/admin/audit" element={<AdminRoute><AdminAudit /></AdminRoute>} />
        <Route path="/admin/residents" element={<AdminRoute><AdminResidents /></AdminRoute>} />

        {/* Default */}
        <Route path="/" element={<Landing />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </div>
  )
}