import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import api from "../../api/client";
import { Wrench, Zap, Droplet, Paintbrush, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";

const iconMap = {
  "plumbing": Droplet,
  "electrical": Zap,
  "cleaning": Paintbrush,
  "default": Wrench
};

export default function CustomerHome() {
  const navigate = useNavigate();

  const { data: services, isLoading } = useQuery({
    queryKey: ["services"],
    queryFn: () => api.get("/services").then((res) => res.data),
  });

  const getIcon = (name) => {
    const key = name.toLowerCase();
    const IconComponent = iconMap[Object.keys(iconMap).find(k => key.includes(k))] || iconMap.default;
    return <IconComponent className="w-8 h-8 text-brand-500" />;
  };

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-8 space-y-10 pb-24">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight">What do you need help with?</h1>
        <p className="text-gray-500 text-lg">Select a service to browse available providers.</p>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {isLoading ? (
          Array(4).fill(0).map((_, i) => <div key={i} className="h-32 bg-gray-200 animate-pulse rounded-2xl"></div>)
        ) : services?.length === 0 ? (
          <div className="col-span-full py-16 text-center bg-gray-50 rounded-3xl border border-dashed border-gray-200">
            <p className="text-gray-500">No services available right now. Check back later!</p>
          </div>
        ) : (
          services?.map((service) => (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              key={service.id}
              onClick={() => navigate(`/services/${service.id}`)}
              className="flex flex-col items-center justify-center p-6 bg-white rounded-2xl shadow-sm border border-gray-100 hover:border-brand-200 hover:shadow-md transition group relative"
            >
              <div className="p-3 bg-brand-50 rounded-full group-hover:bg-brand-100 transition mb-3">
                {getIcon(service.name)}
              </div>
              <span className="font-semibold text-gray-800 text-center text-sm">{service.name}</span>
              <ChevronRight className="w-4 h-4 text-gray-300 absolute top-3 right-3 group-hover:text-brand-500 transition" />
            </motion.button>
          ))
        )}
      </div>
    </div>
  );
}
