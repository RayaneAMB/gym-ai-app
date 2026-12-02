import { useLocation } from "react-router-dom";
import type { ReactNode } from "react";
import { useAuth } from "../../hooks/useAuth";
import { LoadingScreen } from "../ui/LoadingScreen";
import { SafeNavigate } from "./SafeNavigate";

/**
 * Waits for the session to resolve before deciding, so a signed-in athlete
 * refreshing the dashboard is never bounced through sign-in.
 */
export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, isAuthLoading, signedOutOnPurpose, sessionExpired } = useAuth();
  const location = useLocation();

  if (isAuthLoading) return <LoadingScreen />;

  if (!user) {
    // Leaving on purpose goes home. Anything else (an expired session, a
    // bookmarked page) goes to sign-in and comes back here afterwards.
    if (signedOutOnPurpose) return <SafeNavigate to="/" replace />;
    return (
      <SafeNavigate
        // Onboarding is where new visitors start: they need an account, not a sign-in.
        to={location.pathname === "/onboarding" && !sessionExpired ? "/auth/sign-up" : "/auth/sign-in"}
        replace
        state={{ from: location.pathname, expired: sessionExpired }}
      />
    );
  }

  return <>{children}</>;
}
