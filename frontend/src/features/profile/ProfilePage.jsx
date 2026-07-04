import { useAuthStore } from "../../store/authStore";
import { useNavigate } from "react-router-dom";
import { LogOut, Mail, Shield, User as UserIcon } from "lucide-react";
import { motion } from "framer-motion";

export default function ProfilePage() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="max-w-lg mx-auto p-4 md:p-8 space-y-8 pb-24">
      {/* Avatar & Name */}
      <motion.div
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center text-center space-y-4"
      >
        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-lg shadow-brand-500/30">
          <span className="text-3xl font-bold text-white uppercase">
            {user?.email?.charAt(0) || "U"}
          </span>
        </div>
        <div>
          <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">{user?.full_name || user?.email || "User"}</h2>
          <p className="text-sm text-gray-500 mt-1">{user?.email}</p>
        </div>
      </motion.div>

      {/* Info Cards */}
      <motion.div
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="space-y-3"
      >
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm divide-y divide-gray-100">
          <div className="flex items-center gap-4 p-4">
            <div className="p-3 bg-brand-50 rounded-xl">
              <Mail className="w-5 h-5 text-brand-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">Email</p>
              <p className="text-sm font-semibold text-gray-900 truncate">{user?.email || "—"}</p>
            </div>
          </div>
          <div className="flex items-center gap-4 p-4">
            <div className="p-3 bg-green-50 rounded-xl">
              <Shield className="w-5 h-5 text-green-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">Role</p>
              <p className="text-sm font-semibold text-gray-900 capitalize">{user?.role || "—"}</p>
            </div>
          </div>
          <div className="flex items-center gap-4 p-4">
            <div className="p-3 bg-yellow-50 rounded-xl">
              <UserIcon className="w-5 h-5 text-yellow-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">User ID</p>
              <p className="text-sm font-semibold text-gray-900 truncate font-mono">{user?.id || "—"}</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Logout Button */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-3 px-6 py-4 rounded-2xl bg-red-50 text-red-600 font-semibold hover:bg-red-100 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          Sign Out
        </button>
      </motion.div>
    </div>
  );
}
