import { useQuery } from "@tanstack/react-query";
import api from "../../api/client";

function StatCard({ label, value }) {
  return (
    <div className="rounded-xl bg-white p-4 shadow-sm border border-gray-100 flex flex-col justify-center items-center">
      <div className="text-sm font-medium text-gray-500">{label}</div>
      <div className="mt-2 text-3xl font-bold text-gray-900">{value !== undefined ? value : "..."}</div>
    </div>
  );
}

export default function AnalyticsOverview() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: () => api.get("/admin/stats/today").then((res) => res.data),
  });

  return (
    <div className="p-4 md:p-8 space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Analytics Overview</h2>
        <p className="text-sm text-gray-500">Key metrics for today</p>
      </div>
      
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        <StatCard label="Jobs Today" value={stats?.jobs_today} />
        <StatCard label="Completed Today" value={stats?.completed_today} />
        <StatCard label="Active Providers" value={stats?.active_providers} />
        <StatCard label="Total Revenue" value={stats?.revenue} />
      </div>
    </div>
  );
}
