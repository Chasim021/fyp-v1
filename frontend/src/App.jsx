import { Routes, Route, Navigate } from 'react-router-dom';
import AppShell from './components/ui/AppShell';
import LoginPage from './features/auth/LoginPage';
import SignupPage from './features/auth/SignupPage';
import { useAuthStore } from './store/authStore';
import AdminDashboard from './features/admin/AdminDashboard';
import ProviderHome from './features/provider/ProviderHome';
import CustomerHome from './features/customer/CustomerHome';
import CustomerJobs from './features/customer/CustomerJobs';
import ServiceProviders from './features/customer/ServiceProviders';
import BottomNav from './components/layout/BottomNav';
import ProfilePage from './features/profile/ProfilePage';
import { Toaster } from 'react-hot-toast';

function RoleGate({ allow, children }) {
  const user = useAuthStore((state) => state.user);
  if (!user) return <Navigate to="/login" />;
  if (!allow.includes(user.role)) {
    if (user.role === "provider") return <Navigate to="/provider" replace />;
    if (user.role === "admin") return <Navigate to="/admin" replace />;
    return <Navigate to="/" replace />;
  }
  return children;
}

function App() {
  const user = useAuthStore((state) => state.user); 

  const nav = user ? <BottomNav /> : null;

  return (
    <>
      <Toaster position="top-center" toastOptions={{ duration: 3000 }} />
      <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/admin/*" element={
        <RoleGate allow={["admin"]}>
          <AppShell nav={nav}>
            <AdminDashboard />
          </AppShell>
        </RoleGate>
      } />
      <Route path="/provider/*" element={
        <RoleGate allow={["provider"]}>
          <AppShell nav={nav}>
            <ProviderHome />
          </AppShell>
        </RoleGate>
      } />
      <Route path="/jobs" element={
        <RoleGate allow={["customer"]}>
          <AppShell nav={nav}>
            <CustomerJobs />
          </AppShell>
        </RoleGate>
      } />
      <Route path="/services/:serviceId" element={
        <RoleGate allow={["customer"]}>
          <AppShell nav={nav}>
            <ServiceProviders />
          </AppShell>
        </RoleGate>
      } />
      <Route path="/profile" element={
        user ? (
          <AppShell nav={nav}>
            <ProfilePage />
          </AppShell>
        ) : <Navigate to="/login" />
      } />
      <Route path="/*" element={
        <RoleGate allow={["customer"]}>
          <AppShell nav={nav}>
            <CustomerHome />
          </AppShell>
        </RoleGate>
      } />
      </Routes>
    </>
  );
}

export default App;
