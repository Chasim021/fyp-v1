import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../../api/client";

const jobSchema = z.object({
  service_id: z.string().min(1, "Please select a service"),
  problem_description: z.string().min(10, "Please describe the problem (min 10 chars)"),
  address: z.string().min(5, "Please provide your address"),
});

export default function JobRequestForm({ onClose }) {
  const queryClient = useQueryClient();
  const { data: services } = useQuery({
    queryKey: ["services"],
    queryFn: () => api.get("/services").then(res => res.data),
  });

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(jobSchema)
  });

  const createJob = useMutation({
    mutationFn: (data) => api.post("/customer/jobs", data),
    onSuccess: () => {
      queryClient.invalidateQueries(["customer-jobs"]);
      onClose();
    }
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl p-6">
        <h2 className="text-xl font-bold mb-4">Request a Service</h2>
        <form onSubmit={handleSubmit(data => createJob.mutate(data))} className="space-y-4">
          
          <div>
            <label className="block text-sm font-medium text-gray-700">Select Service</label>
            <select {...register("service_id")} className="mt-1 block w-full rounded-md border border-gray-300 p-2 shadow-sm focus:border-brand-500 focus:ring-brand-500">
              <option value="">-- Choose a service --</option>
              {services?.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            {errors.service_id && <p className="text-red-500 text-xs mt-1">{errors.service_id.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Describe the Problem</label>
            <textarea 
              {...register("problem_description")} 
              rows="3" 
              className="mt-1 block w-full rounded-md border border-gray-300 p-2 shadow-sm focus:border-brand-500 focus:ring-brand-500"
              placeholder="E.g. The AC is blowing warm air..."
            ></textarea>
            {errors.problem_description && <p className="text-red-500 text-xs mt-1">{errors.problem_description.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Service Address</label>
            <input 
              {...register("address")} 
              type="text" 
              className="mt-1 block w-full rounded-md border border-gray-300 p-2 shadow-sm focus:border-brand-500 focus:ring-brand-500"
            />
            {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address.message}</p>}
          </div>

          <div className="flex gap-3 justify-end pt-4">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-md border border-gray-300">
              Cancel
            </button>
            <button type="submit" disabled={isSubmitting} className="px-4 py-2 text-sm font-medium text-white bg-brand-500 hover:bg-brand-600 rounded-md shadow-sm disabled:opacity-50">
              {isSubmitting ? "Submitting..." : "Submit Request"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
