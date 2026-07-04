import { Routes, Route, Link, useLocation } from "react-router-dom";
import AnalyticsOverview from "./AnalyticsOverview";
import ManageServices from "./ManageServices";
import ManageUsers from "./ManageUsers";

export default function AdminDashboard() {
  const location = useLocation();

  const tabs = [
    { name: "Overview", path: "/admin" },
    { name: "Services", path: "/admin/services" },
    { name: "Users", path: "/admin/users" },
  ];

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <div className="border-b border-gray-200 bg-white">
        <div className="px-4 md:px-8 pt-4">
          <nav className="-mb-px flex space-x-8">
            {tabs.map((tab) => {
              const isActive = location.pathname === tab.path || (tab.path === "/admin" && location.pathname === "/admin/");
              return (
                <Link
                  key={tab.name}
                  to={tab.path}
                  className={`
                    whitespace-nowrap border-b-2 px-1 pb-4 text-sm font-medium
                    ${isActive
                      ? "border-brand-500 text-brand-600"
                      : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700"
                    }
                  `}
                >
                  {tab.name}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <Routes>
          <Route path="/" element={<AnalyticsOverview />} />
          <Route path="/services" element={<ManageServices />} />
          <Route path="/users" element={<ManageUsers />} />
        </Routes>
      </div>
    </div>
  );
}
