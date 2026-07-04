import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { X, ArrowRight, ArrowLeft, CheckCircle, Mic, Square, ImagePlus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api/client";

const schema = z.object({
  problem_description: z.string().min(10, "Please provide more detail (min 10 chars)"),
  address: z.string().min(5, "Please enter your full address"),
});

export default function BookingWizard({ service, provider, onClose }) {
  const [step, setStep] = useState(1);
  const queryClient = useQueryClient();
  
  // Media State
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const mediaRecorderRef = useRef(null);
  
  const { register, handleSubmit, formState: { errors, isValid }, trigger } = useForm({
    resolver: zodResolver(schema),
    mode: "onChange"
  });

  const createJob = useMutation({
    mutationFn: (data) => api.post("/customer/jobs", {
      ...data,
      service_id: service.id,
      ...(provider ? { provider_id: provider.id } : {})
    }).then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries(["customer-jobs"]);
      toast.success("Job request posted successfully!");
      onClose();
    },
    onError: () => {
      toast.error("Failed to post job request");
    }
  });

  // --- Media Handlers ---
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      const chunks = [];
      mediaRecorder.ondataavailable = (e) => chunks.push(e.data);
      mediaRecorder.onstop = () => setAudioBlob(new Blob(chunks, { type: 'audio/webm' }));
      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      toast.error("Microphone access denied");
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setIsRecording(false);
  };

  const removeAudio = () => {
    setAudioBlob(null);
  };

  // --- Form Logic ---
  const nextStep = async () => {
    if (step === 1) {
      const isDescValid = await trigger("problem_description");
      if (isDescValid) setStep(2);
    }
  };

  const submit = async (data) => {
    setIsUploading(true);
    const finalData = { ...data, image_urls: [], audio_url: null };
    
    try {
      if (imageFile) {
        const fd = new FormData();
        fd.append("file", imageFile);
        const res = await api.post("/upload", fd, { headers: { "Content-Type": "multipart/form-data" }});
        finalData.image_urls.push(res.data.url);
      }

      if (audioBlob) {
        const fd = new FormData();
        fd.append("file", new File([audioBlob], "audio.webm", { type: "audio/webm" }));
        const res = await api.post("/upload", fd, { headers: { "Content-Type": "multipart/form-data" }});
        finalData.audio_url = res.data.url;
      }
      
      createJob.mutate(finalData);
    } catch (err) {
      toast.error("Failed to upload media files");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4 sm:p-0">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col h-[80vh] sm:h-auto sm:max-h-[85vh]"
      >
        <div className="p-4 border-b flex justify-between items-center bg-brand-50">
          <div>
          <h2 className="font-bold text-gray-900">Book {provider?.name || service.name}</h2>
          <p className="text-xs text-brand-600 font-medium">Step {step} of 2</p>
          </div>
          <button onClick={onClose} className="p-2 bg-white rounded-full text-gray-500 hover:text-gray-900 shadow-sm transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div 
                key="step1"
                initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                className="space-y-4"
              >
                <h3 className="text-lg font-semibold text-gray-900">Describe the issue</h3>
                <p className="text-sm text-gray-500 mb-4">Please provide as much detail as possible.</p>
                <textarea 
                  {...register("problem_description")}
                  rows="4"
                  className="w-full rounded-xl border border-gray-200 p-4 shadow-sm focus:border-brand-500 focus:ring-brand-500 text-gray-800 bg-gray-50"
                  placeholder="E.g. My AC is making a loud rattling noise..."
                ></textarea>
                {errors.problem_description && <p className="text-red-500 text-xs mt-1 pl-1">{errors.problem_description.message}</p>}
                
                {/* Media Attachments UI */}
                <div className="pt-2">
                  <p className="text-sm font-semibold text-gray-900 mb-2">Attachments (Optional)</p>
                  <div className="flex flex-wrap gap-3">
                    
                    {/* Image Upload */}
                    {!imagePreview ? (
                      <label className="flex flex-col items-center justify-center w-24 h-24 rounded-xl border-2 border-dashed border-gray-300 hover:border-brand-500 hover:bg-brand-50 cursor-pointer transition text-gray-500 hover:text-brand-600">
                        <ImagePlus className="w-6 h-6 mb-1" />
                        <span className="text-[10px] font-medium">Add Photo</span>
                        <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                      </label>
                    ) : (
                      <div className="relative w-24 h-24 rounded-xl border border-gray-200 overflow-hidden shadow-sm group">
                        <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                          <button onClick={removeImage} className="p-1.5 bg-red-500 text-white rounded-full hover:bg-red-600"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </div>
                    )}

                    {/* Audio Record */}
                    {!audioBlob ? (
                      <button 
                        type="button"
                        onClick={isRecording ? stopRecording : startRecording}
                        className={`flex flex-col items-center justify-center w-24 h-24 rounded-xl border-2 transition ${isRecording ? "border-red-500 bg-red-50 text-red-600" : "border-dashed border-gray-300 hover:border-brand-500 hover:bg-brand-50 cursor-pointer text-gray-500 hover:text-brand-600"}`}
                      >
                        {isRecording ? <Square className="w-6 h-6 mb-1 fill-current" /> : <Mic className="w-6 h-6 mb-1" />}
                        <span className="text-[10px] font-medium text-center px-1">
                          {isRecording ? "Stop Recording" : "Record Voice"}
                        </span>
                      </button>
                    ) : (
                      <div className="flex flex-col items-center justify-center w-24 h-24 rounded-xl border border-gray-200 bg-green-50 text-green-700 relative group">
                        <Mic className="w-6 h-6 mb-1" />
                        <span className="text-[10px] font-medium">Audio Saved</span>
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition rounded-xl">
                          <button onClick={removeAudio} className="p-1.5 bg-red-500 text-white rounded-full hover:bg-red-600"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

              </motion.div>
            )}

            {step === 2 && (
              <motion.div 
                key="step2"
                initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                className="space-y-4"
              >
                <h3 className="text-lg font-semibold text-gray-900">Where should we send help?</h3>
                <p className="text-sm text-gray-500 mb-4">Provide the exact location for the service.</p>
                <input 
                  {...register("address")}
                  type="text"
                  className="w-full rounded-xl border border-gray-200 p-4 shadow-sm focus:border-brand-500 focus:ring-brand-500 text-gray-800 bg-gray-50"
                  placeholder="123 Main St, Apartment 4B"
                />
                {errors.address && <p className="text-red-500 text-xs mt-1 pl-1">{errors.address.message}</p>}
                
                <div className="mt-8 p-4 bg-brand-50 rounded-xl border border-brand-100 flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-brand-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="text-sm font-semibold text-brand-900">Ready to post</h4>
                    <p className="text-xs text-brand-700 mt-1">Once posted, local providers will be notified instantly and can accept your request.</p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="p-4 border-t bg-gray-50 flex justify-between gap-3">
          {step > 1 ? (
            <button 
              type="button" 
              onClick={() => setStep(step - 1)}
              className="px-6 py-3 rounded-xl font-medium text-gray-700 bg-white border border-gray-200 hover:bg-gray-100 flex items-center gap-2 transition"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
          ) : (
            <div></div>
          )}
          
          {step === 1 ? (
            <button 
              type="button" 
              onClick={nextStep}
              className="px-6 py-3 rounded-xl font-medium text-white bg-brand-600 hover:bg-brand-700 shadow-lg shadow-brand-500/30 flex items-center gap-2 transition"
            >
              Next Step <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button 
              type="button" 
              onClick={handleSubmit(submit)}
              disabled={createJob.isPending || isUploading || !isValid}
              className="px-6 py-3 rounded-xl font-medium text-white bg-brand-600 hover:bg-brand-700 shadow-lg shadow-brand-500/30 flex items-center gap-2 transition disabled:opacity-50 disabled:shadow-none"
            >
              {(createJob.isPending || isUploading) ? "Posting..." : "Confirm & Post"} <CheckCircle className="w-4 h-4" />
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
