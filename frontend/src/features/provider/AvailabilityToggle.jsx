import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../../api/client";
import toast from "react-hot-toast";

export default function AvailabilityToggle() {
  const queryClient = useQueryClient();

  const { data: profile, isLoading } = useQuery({
    queryKey: ["provider-profile"],
    queryFn: () => api.get("/users/me").then(res => res.data)
  });

  const toggle = useMutation({
    mutationFn: (newStatus) => api.patch(`/users/me/availability?is_available=${newStatus}`).then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries(["provider-profile"]);
      toast.success("Availability updated!");
    },
    onError: () => toast.error("Failed to update status")
  });

  if (isLoading || !profile) return null;

  const isAvailable = profile.is_available;

  return (
    <div className="flex items-center space-x-3 bg-white px-4 py-3 rounded-2xl shadow-sm border border-gray-100">
      <div className="flex-1 mr-2">
        <h3 className="text-sm font-bold text-gray-900">Availability</h3>
        <p className="text-xs text-gray-500 font-medium">{isAvailable ? "Online & receiving jobs" : "Offline"}</p>
      </div>
      <button
        onClick={() => toggle.mutate(!isAvailable)}
        disabled={toggle.isPending}
        className={`relative inline-flex h-7 w-12 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${isAvailable ? "bg-green-500" : "bg-gray-300"} ${toggle.isPending ? "opacity-50" : ""}`}
        role="switch"
        aria-checked={isAvailable}
      >
        <span className={`${isAvailable ? "translate-x-5" : "translate-x-0"} pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out`}></span>
      </button>
    </div>
  );
}
