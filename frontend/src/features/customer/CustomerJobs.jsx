import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "../../api/client";
import ReviewModal from "./ReviewModal";
import ChatModal from "../chat/ChatModal";
import { Wrench, MessageCircle, Star, Clock, MapPin, Image as ImageIcon, Volume2 } from "lucide-react";
import { motion } from "framer-motion";

export default function CustomerJobs() {
  const [reviewJob, setReviewJob] = useState(null);
  const [chatJob, setChatJob] = useState(null);
  const [filter, setFilter] = useState("all");

  const { data: jobs, isLoading } = useQuery({
    queryKey: ["customer-jobs"],
    queryFn: () => api.get("/customer/jobs").then((res) => res.data),
  });

  const filtered = filter === "all" ? jobs : jobs?.filter(j => j.status === filter);

  const tabs = [
    { label: "All", value: "all" },
    { label: "Pending", value: "pending" },
    { label: "Active", value: "accepted" },
    { label: "Done", value: "completed" },
  ];

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-8 space-y-6 pb-24">
      <div>
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">My Jobs</h1>
        <p className="text-gray-500 mt-1">Track all your service requests</p>
      </div>

      {/* Filter Tabs */}
      <div className="flex p-1 space-x-1 bg-gray-100/80 rounded-2xl overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setFilter(tab.value)}
            className={`flex-1 py-2.5 px-4 text-sm font-semibold rounded-xl transition-all whitespace-nowrap ${
              filter === tab.value ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Job Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          Array(3).fill(0).map((_, i) => <div key={i} className="h-48 bg-gray-200 animate-pulse rounded-2xl"></div>)
        ) : filtered?.length === 0 ? (
          <div className="col-span-full py-16 text-center bg-gray-50 rounded-3xl border border-dashed border-gray-200">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white shadow-sm mb-4">
              <Wrench className="w-8 h-8 text-gray-300" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">No jobs found</h3>
            <p className="text-gray-500 max-w-sm mx-auto mt-2">
              {filter === "all" ? "You haven't made any requests yet." : `No ${filter} jobs right now.`}
            </p>
          </div>
        ) : (
          filtered?.map((job) => (
            <motion.div
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              key={job.id}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col"
            >
              <div className="p-5 flex-1 space-y-4">
                <div className="flex justify-between items-start">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wide
                    ${job.status === 'completed' ? 'bg-green-100 text-green-800' :
                      job.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-brand-100 text-brand-800'
                    }`}>
                    {job.status}
                  </span>
                  <span className="text-xs text-gray-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {new Date(job.created_at).toLocaleDateString()}
                  </span>
                </div>
                <div>
                  <h4 className="text-lg font-bold text-gray-900 leading-tight">{job.problem_description}</h4>
                  <p className="mt-2 text-sm text-gray-500 flex items-center gap-1.5"><MapPin className="w-4 h-4 text-gray-400" /> {job.address}</p>
                  
                  {/* Attachments Section */}
                  {(job.image_urls?.length > 0 || job.audio_url) && (
                    <div className="mt-4 pt-4 border-t border-gray-100 flex gap-2">
                      {job.image_urls?.map((url, i) => (
                        <a key={i} href={`http://localhost:8000${url}`} target="_blank" rel="noreferrer" className="w-10 h-10 rounded-lg bg-gray-100 border border-gray-200 overflow-hidden relative group block">
                          <img src={`http://localhost:8000${url}`} alt="Attached" className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition"><ImageIcon className="w-4 h-4 text-white" /></div>
                        </a>
                      ))}
                      {job.audio_url && (
                        <div className="flex items-center gap-2 px-3 py-2 bg-brand-50 text-brand-700 rounded-lg text-xs font-semibold">
                          <Volume2 className="w-4 h-4" />
                          <audio src={`http://localhost:8000${job.audio_url}`} controls className="h-6 w-32 ml-2 custom-audio" />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="p-4 bg-gray-50 border-t border-gray-100 gap-2 flex flex-col sm:flex-row">
                {job.status === "accepted" && (
                  <button
                    onClick={() => setChatJob(job)}
                    className="flex-1 inline-flex justify-center items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 transition"
                  >
                    <MessageCircle className="w-4 h-4" /> Message
                  </button>
                )}
                {job.status === "completed" && (
                  <button
                    onClick={() => setReviewJob(job)}
                    className="flex-1 inline-flex justify-center items-center gap-2 rounded-xl bg-white border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50 transition"
                  >
                    <Star className="w-4 h-4 text-yellow-400" /> Review
                  </button>
                )}
                {job.status === "pending" && (
                  <div className="flex-1 inline-flex justify-center items-center px-4 py-2.5 text-sm font-medium text-gray-500 bg-gray-100 rounded-xl">
                    Waiting for provider...
                  </div>
                )}
              </div>
            </motion.div>
          ))
        )}
      </div>

      {reviewJob && <ReviewModal job={reviewJob} onClose={() => setReviewJob(null)} />}
      {chatJob && <ChatModal job={chatJob} onClose={() => setChatJob(null)} />}
    </div>
  );
}
