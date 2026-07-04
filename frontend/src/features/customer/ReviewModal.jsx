import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Star, X } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api/client";

export default function ReviewModal({ job, onClose }) {
  const queryClient = useQueryClient();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const submitReview = useMutation({
    mutationFn: (data) => api.post("/reviews/", data),
    onSuccess: () => {
      queryClient.invalidateQueries(["customer-jobs"]);
      toast.success("Review submitted!");
      onClose();
    },
    onError: () => {
      toast.error("Failed to submit review");
    }
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden"
      >
        <div className="p-4 border-b flex justify-between items-center bg-gray-50">
          <h2 className="text-xl font-bold text-gray-900">Leave a Review</h2>
          <button onClick={onClose} className="p-2 bg-white rounded-full text-gray-500 hover:text-gray-900 shadow-sm transition">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-6 space-y-6">
          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">How was your experience?</p>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => setRating(star)}
                  className="focus:outline-none transform hover:scale-110 transition"
                >
                  <Star className={`w-8 h-8 ${star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'}`} />
                </button>
              ))}
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Write a comment (optional)</label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows="4"
              className="w-full rounded-xl border border-gray-200 p-4 shadow-sm focus:border-brand-500 focus:ring-brand-500 text-gray-800 bg-gray-50"
              placeholder="Tell us what you liked..."
            ></textarea>
          </div>
        </div>

        <div className="p-4 border-t bg-gray-50 flex justify-end gap-3">
          <button 
            onClick={() => submitReview.mutate({ job_id: job.id, rating, comment })} 
            disabled={submitReview.isPending}
            className="w-full px-6 py-3 rounded-xl font-medium text-white bg-brand-600 hover:bg-brand-700 shadow-lg shadow-brand-500/30 transition disabled:opacity-50 disabled:shadow-none"
          >
            {submitReview.isPending ? "Submitting..." : "Submit Review"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
