import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

// Resolves the caller's admin tier from the backend (tamper-proof).
// Tier values: "super_admin" | "staff" | "moderator" | "user"
export const useAdminTier = () =>
  useQuery({
    queryKey: ["my-admin-tier"],
    queryFn: async () => (await base44.functions.invoke("getMyAdminTier", {})).data,
    staleTime: 10 * 60 * 1000,
    retry: false,
  });

export const isSuperAdmin = (tierData) => tierData?.tier === "super_admin";