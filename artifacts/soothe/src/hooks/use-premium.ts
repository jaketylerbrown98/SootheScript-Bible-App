import { useAuth } from "@workspace/replit-auth-web";
import { useGetUserPremiumStatus } from "@workspace/api-client-react";

export function useIsPremium(): boolean {
  const { isAuthenticated } = useAuth();
  const { data: premiumData } = useGetUserPremiumStatus({
    query: { enabled: isAuthenticated },
  });

  if (premiumData?.isPremium === true) return true;
  if (localStorage.getItem("premiumUser") !== "true") return false;

  const isCancelled = localStorage.getItem("soothe_premium_cancelled") === "true";
  if (!isCancelled) return true;

  const exp = localStorage.getItem("soothe_premium_expires");
  return exp ? new Date(exp) > new Date() : true;
}
