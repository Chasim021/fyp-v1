import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { X, Star, MapPin, Phone, MessageCircle, Calendar } from "lucide-react";
import api from "../../api/client";

export default function ProviderProfileModal({ provider, serviceName, onClose, onBook }) {
  const { data: reviews, isLoading } = useQuery({
    queryKey: ["provider-reviews", provider.id],
    queryFn: () => api.get(`/reviews/provider/${provider.id}`).then((res) => res.data),
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4 sm:p-0">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header section with gradient and avatar */}
        <div className="relative bg-gradient-to-r from-brand-600 to-brand-800 pt-12 pb-6 px-6 text-center text-white">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-black/20 hover:bg-black/40 rounded-full text-white backdrop-blur-md transition"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="w-24 h-24 mx-auto rounded-full bg-white text-brand-600 flex items-center justify-center shadow-xl border-4 border-white/20 mb-3">
            <span className="text-4xl font-extrabold uppercase">{provider.name?.charAt(0)}</span>
          </div>
          
          <h2 className="text-2xl font-bold">{provider.name}</h2>
          <p className="text-brand-100 font-medium">{provider.expertise || serviceName}</p>
          
          <div className="flex items-center justify-center gap-1 mt-2 text-yellow-300">
            <Star className="w-5 h-5 fill-current" />
            <span className="font-bold text-lg">{provider.rating || "New"}</span>
            <span className="text-brand-200 text-sm ml-1">({reviews?.length || 0} reviews)</span>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8 bg-gray-50">
          
          {/* Contact & Info */}
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 space-y-3">
            <h3 className="font-semibold text-gray-900 border-b border-gray-100 pb-2">Provider Details</h3>
            {provider.address && (
              <div className="flex items-center gap-3 text-gray-600">
                <div className="p-2 bg-brand-50 rounded-lg text-brand-600"><MapPin className="w-4 h-4" /></div>
                <span className="text-sm font-medium">{provider.address}</span>
              </div>
            )}
            {provider.phone && (
              <div className="flex items-center gap-3 text-gray-600">
                <div className="p-2 bg-brand-50 rounded-lg text-brand-600"><Phone className="w-4 h-4" /></div>
                <span className="text-sm font-medium">{provider.phone}</span>
              </div>
            )}
            <div className="flex items-center gap-3 text-gray-600">
              <div className="p-2 bg-brand-50 rounded-lg text-brand-600"><Calendar className="w-4 h-4" /></div>
              <span className="text-sm font-medium">Joined {new Date(provider.created_at).toLocaleDateString()}</span>
            </div>
          </div>

          {/* Reviews List */}
          <div>
            <h3 className="font-bold text-gray-900 mb-4 text-lg">Customer Reviews</h3>
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2].map((i) => <div key={i} className="h-24 bg-gray-200 animate-pulse rounded-2xl"></div>)}
              </div>
            ) : reviews?.length === 0 ? (
              <div className="text-center py-8 bg-white border border-dashed border-gray-200 rounded-2xl">
                <MessageCircle className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                <p className="text-gray-500 font-medium">No reviews yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {reviews?.map((review) => (
                  <div key={review.id} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 font-bold text-xs">
                          {/* In a real app we'd have the reviewer's name here, using "C" for customer placeholder */}
                          C
                        </div>
                        <div className="flex text-yellow-400">
                          {Array(5).fill(0).map((_, i) => (
                            <Star key={i} className={`w-3.5 h-3.5 ${i < review.rating ? 'fill-current' : 'text-gray-200'}`} />
                          ))}
                        </div>
                      </div>
                      <span className="text-xs text-gray-400">{new Date(review.created_at).toLocaleDateString()}</span>
                    </div>
                    <p className="text-gray-700 text-sm mt-1">{review.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer Action */}
        <div className="p-4 border-t border-gray-100 bg-white">
          <button
            onClick={onBook}
            className="w-full rounded-xl bg-brand-600 px-4 py-3.5 font-bold text-white shadow-lg shadow-brand-500/30 hover:bg-brand-700 hover:shadow-brand-500/40 transition active:scale-[0.98]"
          >
            Book {provider.name} Now
          </button>
        </div>
      </motion.div>
    </div>
  );
}
