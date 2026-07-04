import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../../api/client";
import AvailabilityToggle from "./AvailabilityToggle";
import ChatModal from "../chat/ChatModal";
import { motion } from "framer-motion";
import { Wallet, Briefcase, Star, MapPin, Clock, MessageCircle, CheckCircle, Image as ImageIcon, Volume2 } from "lucide-react";

export default function ProviderHome() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("available"); // available or my_jobs
  const [chatJob, setChatJob] = useState(null);

  const { data: availableJobs, isLoading: loadingAvailable } = useQuery({
    queryKey: ["provider-jobs", "available"],
    queryFn: () => api.get("/provider/jobs/available").then((res) => res.data),
  });

  const { data: myJobs, isLoading: loadingMy } = useQuery({
    queryKey: ["provider-jobs", "my"],
    queryFn: () => api.get("/provider/jobs").then((res) => res.data),
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }) => api.patch(`/provider/jobs/${id}/status`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries(["provider-jobs"]);
    },
  });

  // Mock Earnings Data
  const completedJobs = myJobs?.filter(j => j.status === "completed").length || 0;
  const mockEarnings = completedJobs * 85;

  const renderJobCard = (job, isMyJob) => (
    <motion.div 
      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      key={job.id} 
      className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden flex flex-col group hover:shadow-md transition"
    >
      <div className="p-6 flex-1 space-y-4">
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
        {!isMyJob && job.status === "pending" && (
          <button 
            onClick={() => updateStatus.mutate({ id: job.id, status: "accepted" })}
            disabled={updateStatus.isPending}
            className="w-full inline-flex justify-center items-center gap-2 rounded-xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 transition"
          >
            Accept Job
          </button>
        )}

        {isMyJob && job.status === "accepted" && (
          <div className="flex w-full gap-2">
            <button 
              onClick={() => setChatJob(job)}
              className="flex-1 inline-flex justify-center items-center gap-2 rounded-xl bg-white border border-brand-200 px-4 py-3 text-sm font-semibold text-brand-700 shadow-sm hover:bg-brand-50 transition"
            >
              <MessageCircle className="w-4 h-4" /> Chat
            </button>
            <button 
              onClick={() => updateStatus.mutate({ id: job.id, status: "completed" })}
              disabled={updateStatus.isPending}
              className="flex-1 inline-flex justify-center items-center gap-2 rounded-xl bg-green-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-green-700 transition"
            >
              Finish <CheckCircle className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-8 space-y-8 pb-24">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Provider Dashboard</h2>
          <p className="text-gray-500 mt-1">Manage your availability and jobs</p>
        </div>
        <AvailabilityToggle />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="p-4 bg-green-100 text-green-600 rounded-2xl"><Wallet className="w-8 h-8" /></div>
          <div><p className="text-sm text-gray-500 font-medium">Est. Earnings</p><p className="text-2xl font-bold text-gray-900">${mockEarnings}</p></div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="p-4 bg-brand-100 text-brand-600 rounded-2xl"><Briefcase className="w-8 h-8" /></div>
          <div><p className="text-sm text-gray-500 font-medium">Jobs Done</p><p className="text-2xl font-bold text-gray-900">{completedJobs}</p></div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="p-4 bg-yellow-100 text-yellow-600 rounded-2xl"><Star className="w-8 h-8" /></div>
          <div><p className="text-sm text-gray-500 font-medium">Rating</p><p className="text-2xl font-bold text-gray-900">4.9</p></div>
        </div>
      </div>

      <div className="space-y-6">
        <div className="flex p-1 space-x-1 bg-gray-100/80 rounded-2xl max-w-sm">
          <button
            onClick={() => setActiveTab("available")}
            className={`flex-1 py-2.5 text-sm font-semibold rounded-xl transition-all ${activeTab === "available" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
          >
            Job Requests
          </button>
          <button
            onClick={() => setActiveTab("my_jobs")}
            className={`flex-1 py-2.5 text-sm font-semibold rounded-xl transition-all ${activeTab === "my_jobs" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
          >
            My Active Jobs
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activeTab === "available" && (
            loadingAvailable ? Array(3).fill(0).map((_, i) => <div key={i} className="h-64 bg-gray-200 animate-pulse rounded-3xl"></div>) :
            availableJobs?.length === 0 ? <p className="text-gray-500 col-span-full">No new requests available in your area.</p> :
            availableJobs?.map(job => renderJobCard(job, false))
          )}
          
          {activeTab === "my_jobs" && (
            loadingMy ? Array(2).fill(0).map((_, i) => <div key={i} className="h-64 bg-gray-200 animate-pulse rounded-3xl"></div>) :
            myJobs?.length === 0 ? <p className="text-gray-500 col-span-full">You haven't accepted any jobs yet.</p> :
            myJobs?.map(job => renderJobCard(job, true))
          )}
        </div>
      </div>

      {chatJob && <ChatModal job={chatJob} onClose={() => setChatJob(null)} />}
    </div>
  );
}
