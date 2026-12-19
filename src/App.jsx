import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Caja from './pages/Caja';
import Ventas from './pages/Ventas';
import CargaExcel from './pages/CargaExcel';
import Reportes from './pages/Reportes';
import Luxcar from './pages/Luxcar';
import CodigosBarras from './pages/CodigosBarras';
import Configuracion from './pages/Configuracion';
import CierresCaja from './pages/CierresCaja';
import Auditoria from './pages/Auditoria';
import './App.css';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (!user) return <Navigate to="/login" />;
  return children;
}

function RoleRoute({ roles, children }) {
  const { user } = useAuth();
  if (roles && !roles.includes(user?.rol)) return <Navigate to={user?.rol === 'luxcar' ? '/luxcar' : '/'} replace />;
  return children;
}

function HomeRedirect() {
  const { user } = useAuth();
  return <Navigate to={user?.rol === 'luxcar' ? '/luxcar' : '/dashboard'} replace />;
}

function AppRoutes() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to={user?.rol === 'luxcar' ? '/luxcar' : '/'} replace /> : <Login />} />
      <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route index element={<HomeRedirect />} />
        <Route path="dashboard" element={<RoleRoute roles={['admin', 'operador', 'user']}><Dashboard /></RoleRoute>} />
        <Route path="caja" element={<RoleRoute roles={['admin', 'operador', 'user']}><Caja /></RoleRoute>} />
        <Route path="ventas" element={<RoleRoute roles={['admin', 'operador', 'user']}><Ventas /></RoleRoute>} />
        <Route path="carga" element={<RoleRoute roles={['admin', 'operador', 'user']}><CargaExcel /></RoleRoute>} />
        <Route path="reportes" element={<RoleRoute roles={['admin', 'operador', 'user']}><Reportes /></RoleRoute>} />
        <Route path="luxcar" element={<Luxcar />} />
        <Route path="codigos" element={<RoleRoute roles={['admin', 'operador', 'user']}><CodigosBarras /></RoleRoute>} />
        <Route path="configuracion" element={<RoleRoute roles={['admin', 'operador', 'user']}><Configuracion /></RoleRoute>} />
        <Route path="cierres" element={<RoleRoute roles={['admin', 'operador', 'user']}><CierresCaja /></RoleRoute>} />
        <Route path="auditoria" element={<RoleRoute roles={['admin', 'operador', 'user']}><Auditoria /></RoleRoute>} />
      </Route>
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: { background: '#1e1b4b', color: '#fff', borderRadius: '8px' },
            success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
            error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          }}
        />
      </BrowserRouter>
    </AuthProvider>
  );
}
