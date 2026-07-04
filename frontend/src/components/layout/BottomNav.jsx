import { NavLink } from "react-router-dom";
import { Home, ClipboardList, User } from "lucide-react";
import { useAuthStore } from "../../store/authStore";

export default function BottomNav() {
  const user = useAuthStore((state) => state.user);

  const getHomePath = () => {
    if (user?.role === "admin") return "/admin";
    if (user?.role === "provider") return "/provider";
    return "/";
  };

  const navItems = [];

  if (user?.role === "admin") {
    navItems.push(
      { icon: Home, label: "Home", to: "/admin" },
      { icon: ClipboardList, label: "Manage", to: "/admin/services" },
    );
  } else if (user?.role === "provider") {
    navItems.push(
      { icon: Home, label: "Home", to: "/provider" },
      { icon: ClipboardList, label: "Jobs", to: "/provider" },
    );
  } else {
    navItems.push(
      { icon: Home, label: "Home", to: "/" },
      { icon: ClipboardList, label: "Jobs", to: "/jobs" },
    );
  }

  navItems.push({ icon: User, label: "Profile", to: "/profile" });

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden md:flex flex-col w-64 bg-white border-r border-gray-200 h-screen sticky top-0">
        <div className="p-6">
          <h1 className="text-2xl font-bold text-brand-600 tracking-tight">HomeEase</h1>
          <p className="text-xs text-gray-400 mt-1 uppercase tracking-widest">{user?.role} Portal</p>
        </div>
        <nav className="flex-1 px-4 space-y-2 mt-4">
          {navItems.map((item, idx) => (
            <NavLink
              key={idx}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${
                  isActive ? "bg-brand-50 text-brand-700" : "text-gray-600 hover:bg-gray-50"
                }`
              }
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white/80 backdrop-blur-md border-t border-gray-200 z-50">
        <div className="flex justify-around items-center h-16">
          {navItems.map((item, idx) => (
            <NavLink
              key={idx}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors ${
                  isActive ? "text-brand-600" : "text-gray-400 hover:text-gray-600"
                }`
              }
            >
              <item.icon className="w-6 h-6" />
              <span className="text-[10px] font-medium">{item.label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </>
  );
}
