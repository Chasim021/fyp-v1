import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import api from "../../api/client";
import BookingWizard from "./BookingWizard";
import ProviderProfileModal from "./ProviderProfileModal";
import { ArrowLeft, Star, MapPin, Phone, CheckCircle, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";

export default function ServiceProviders() {
  const { serviceId } = useParams();
  const navigate = useNavigate();
  const [selectedProvider, setSelectedProvider] = useState(null); // For booking
  const [viewProfileProvider, setViewProfileProvider] = useState(null); // For profile modal

  const { data: services } = useQuery({
    queryKey: ["services"],
    queryFn: () => api.get("/services").then(res => res.data),
  });

  const service = services?.find(s => s.id === serviceId);

  const { data: providers, isLoading } = useQuery({
    queryKey: ["service-providers", serviceId],
    queryFn: () => api.get(`/services/${serviceId}/providers`).then(res => res.data),
  });

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-8 space-y-6 pb-24">
      {/* Back Button & Title */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate("/")}
          className="p-2 rounded-xl bg-white border border-gray-200 shadow-sm hover:bg-gray-50 transition"
        >
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight">
            {service?.name || "Service"} Providers
          </h1>
          <p className="text-gray-500 text-sm mt-1">Choose a professional to handle your request</p>
        </div>
      </div>

      {/* Providers List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {isLoading ? (
          Array(3).fill(0).map((_, i) => <div key={i} className="h-40 bg-gray-200 animate-pulse rounded-2xl"></div>)
        ) : providers?.length === 0 ? (
          <div className="col-span-full py-16 text-center bg-gray-50 rounded-3xl border border-dashed border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">No providers available</h3>
            <p className="text-gray-500 max-w-sm mx-auto mt-2">No providers are online for this service right now. Try again later.</p>
          </div>
        ) : (
          providers?.map((provider) => (
            <motion.div
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              key={provider.id}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition cursor-pointer flex flex-col h-full group"
              onClick={() => setViewProfileProvider(provider)}
            >
              <div className="p-5 flex-1 space-y-4">
                  <div className="flex items-center gap-4">
                    {/* Avatar */}
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center flex-shrink-0 shadow-md">
                      <span className="text-xl font-bold text-white uppercase">
                        {provider.name?.charAt(0) || "P"}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-gray-900 text-lg group-hover:text-brand-600 transition">{provider.name}</h3>
                      <p className="text-sm text-gray-500 truncate">{provider.expertise || service?.name}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <div className="flex items-center gap-1 bg-yellow-50 px-2.5 py-1 rounded-full">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <span className="text-sm font-semibold text-yellow-800">{provider.rating || "New"}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    {provider.address && (
                      <span className="flex items-center gap-1"><MapPin className="w-4 h-4 text-gray-400" /> {provider.address}</span>
                    )}
                  </div>

                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-2 text-xs text-green-700 bg-green-50 w-fit px-3 py-1.5 rounded-full">
                      <CheckCircle className="w-3.5 h-3.5" />
                      Available Now
                    </div>
                    <span className="text-sm font-medium text-brand-600 flex items-center group-hover:translate-x-1 transition-transform">
                      View Profile <ChevronRight className="w-4 h-4 ml-0.5" />
                    </span>
                  </div>
                </div>

                {/* Removed direct book button to encourage profile viewing first */}
            </motion.div>
          ))
        )}
      </div>

      {/* Provider Profile Modal */}
      {viewProfileProvider && (
        <ProviderProfileModal
          provider={viewProfileProvider}
          serviceName={service?.name}
          onClose={() => setViewProfileProvider(null)}
          onBook={() => {
            setSelectedProvider(viewProfileProvider);
            setViewProfileProvider(null);
          }}
        />
      )}

      {/* Booking Wizard — pass service and selected provider */}
      {selectedProvider && service && (
        <BookingWizard
          service={service}
          provider={selectedProvider}
          onClose={() => setSelectedProvider(null)}
        />
      )}
    </div>
  );
}
