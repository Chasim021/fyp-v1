import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../../api/client";
import { motion } from "framer-motion";
import { Plus, Settings2, Trash2, Power, PowerOff } from "lucide-react";
import toast from "react-hot-toast";

export default function ManageServices() {
  const queryClient = useQueryClient();
  const [newServiceName, setNewServiceName] = useState("");

  const { data: services, isLoading } = useQuery({
    queryKey: ["services"],
    queryFn: () => api.get("/services").then((res) => res.data).catch(() => []),
  });

  const createService = useMutation({
    mutationFn: (name) => api.post("/admin/services", { name, icon_url: "" }),
    onSuccess: () => {
      queryClient.invalidateQueries(["services"]);
      setNewServiceName("");
      toast.success("Service added successfully");
    },
    onError: () => toast.error("Failed to add service"),
  });

  const toggleActive = useMutation({
    mutationFn: ({ id, is_active }) => api.patch(`/admin/services/${id}`, { is_active }),
    onSuccess: () => {
      queryClient.invalidateQueries(["services"]);
      toast.success("Service status updated");
    },
    onError: () => toast.error("Failed to update service"),
  });

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8 space-y-8 pb-24">
      <div className="flex items-center gap-4">
        <div className="p-3 bg-brand-100 rounded-2xl">
          <Settings2 className="w-6 h-6 text-brand-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Manage Services</h2>
          <p className="text-sm text-gray-500">Add or deactivate service categories for customers.</p>
        </div>
      </div>

      <div className="bg-white p-2 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-2">
        <input
          type="text"
          value={newServiceName}
          onChange={(e) => setNewServiceName(e.target.value)}
          placeholder="e.g. Appliance Repair"
          className="flex-1 px-4 py-3 bg-transparent focus:outline-none text-gray-800"
          onKeyDown={(e) => { if (e.key === "Enter" && newServiceName) createService.mutate(newServiceName); }}
        />
        <button
          onClick={() => createService.mutate(newServiceName)}
          disabled={!newServiceName || createService.isPending}
          className="rounded-xl bg-brand-600 px-6 py-3 font-semibold text-white shadow-sm hover:bg-brand-700 disabled:opacity-50 flex items-center gap-2 transition"
        >
          <Plus className="w-4 h-4" /> Add
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading ? (
          Array(3).fill(0).map((_, i) => <div key={i} className="h-24 bg-gray-200 animate-pulse rounded-2xl"></div>)
        ) : services?.length === 0 ? (
          <div className="col-span-full py-12 text-center text-gray-500 bg-white rounded-3xl border border-dashed border-gray-200">
            No services configured yet.
          </div>
        ) : (
          services?.map((service) => (
            <motion.div
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              key={service.id}
              className={`flex items-center justify-between p-5 rounded-2xl border transition shadow-sm ${
                service.is_active ? "bg-white border-gray-100" : "bg-gray-50 border-gray-200 opacity-75"
              }`}
            >
              <span className={`font-semibold text-lg ${!service.is_active ? 'text-gray-400 line-through' : 'text-gray-900'}`}>
                {service.name}
              </span>
              <button
                onClick={() => toggleActive.mutate({ id: service.id, is_active: !service.is_active })}
                className={`p-2 rounded-xl transition ${
                  service.is_active ? "text-red-500 hover:bg-red-50" : "text-green-500 hover:bg-green-50"
                }`}
                title={service.is_active ? "Deactivate" : "Activate"}
              >
                {service.is_active ? <PowerOff className="w-5 h-5" /> : <Power className="w-5 h-5" />}
              </button>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
