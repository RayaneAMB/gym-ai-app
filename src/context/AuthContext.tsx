import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { ApiError, api, setUnauthorizedHandler } from "../lib/api";
import { errorMessage } from "../lib/errors";
import { authClient, type AuthUser } from "../lib/auth-client";
import type { TrainingPlan, TrainingProfile, User } from "../types";
import { AuthContext, type AuthContextValue, type GenerationState } from "./auth-context";

function toUser(u: AuthUser | null | undefined): User | null {
  if (!u) return null;
  return { id: u.id, email: u.email, name: u.name || undefined, image: u.image ?? null };
}

export default function AuthProvider({ children }: { children: ReactNode }) {
  // Reactive session: updates on sign-in, sign-out and e-mail confirmation.
  const { data: session, isPending: isAuthLoading, refetch } = authClient.useSession();
  const [signedOutOnPurpose, setSignedOutOnPurpose] = useState(false);
  const [sessionExpired, setSessionExpired] = useState(false);

  const [profile, setProfile] = useState<TrainingProfile | null>(null);
  const [plan, setPlan] = useState<TrainingPlan | null>(null);
  /** The user whose data is currently loaded; anything else means "loading". */
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [generation, setGeneration] = useState<GenerationState>({ status: "idle" });
  const abortRef = useRef<AbortController | null>(null);

  const user = useMemo(() => toUser(session?.user), [session?.user]);
  const userId = user?.id ?? null;

  // A new sign-in clears the "why you were signed out" flags.
  const [lastUserId, setLastUserId] = useState<string | null>(null);
  if (userId !== lastUserId) {
    setLastUserId(userId);
    if (userId) {
      setSignedOutOnPurpose(false);
      setSessionExpired(false);
    }
  }

  // When the API says the session is no longer valid (revoked elsewhere,
  // password reset, expired), flag it and re-read the session. Protected
  // pages then redirect to sign-in with an explanation, and come back after.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      setSessionExpired(true);
      void refetch();
    });
    return () => setUnauthorizedHandler(null);
  }, [refetch]);

  const loadData = useCallback(async (forUser: string, signal?: { cancelled: boolean }) => {
    try {
      // Independent reads: no reason to wait for one before the other.
      const [profileData, planData] = await Promise.all([api.getProfile(), api.getCurrentPlan()]);
      if (signal?.cancelled) return;
      setProfile(profileData);
      setPlan(planData);
      setError(null);
    } catch (err) {
      if (signal?.cancelled) return;
      if (err instanceof ApiError && err.code === "PLAN_CORRUPT") setPlan(null);
      else setError(errorMessage(err, "LOAD_FAILED"));
    } finally {
      if (!signal?.cancelled) setLoadedFor(forUser);
    }
  }, []);

  // 3. Load the athlete's data whenever the signed-in user changes. Keyed on
  //    the id, not the session object, so token refreshes don't refetch.
  useEffect(() => {
    if (!userId) return;
    const signal = { cancelled: false };
    // `loadData` awaits the network before touching state, so nothing is set
    // synchronously here — the rule just can't see through the async call.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadData(userId, signal);
    return () => {
      signal.cancelled = true;
    };
  }, [userId, loadData]);

  const saveProfile = useCallback(async (next: TrainingProfile) => {
    setError(null);
    const saved = await api.saveProfile(next);
    // Trust the server's canonical echo rather than the values we sent.
    setProfile(saved ?? next);
  }, []);

  const generatePlan = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setError(null);
    setGeneration({ status: "streaming", partial: null, demo: false, restarts: 0 });

    try {
      const result = await api.generatePlan((event) => {
        setGeneration((state) => {
          if (state.status !== "streaming") return state;
          switch (event.type) {
            case "start":
              return { ...state, demo: event.demo };
            case "partial":
              return { ...state, partial: event.plan };
            case "reset":
              return { ...state, partial: null, restarts: state.restarts + 1 };
            default:
              return state;
          }
        });
      }, controller.signal);

      setPlan(result);
      setGeneration({ status: "done", plan: result });
      return true;
    } catch (err) {
      if (controller.signal.aborted) {
        setGeneration({ status: "idle" });
        return false;
      }
      const message = errorMessage(err, "GENERATION_FAILED");
      setGeneration({ status: "error", message });
      return false;
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
    }
  }, []);

  const cancelGeneration = useCallback(() => {
    abortRef.current?.abort();
    setGeneration({ status: "idle" });
  }, []);

  const dismissGeneration = useCallback(() => setGeneration({ status: "idle" }), []);

  const signOut = useCallback(async () => {
    abortRef.current?.abort();
    setSignedOutOnPurpose(true);
    try {
      await authClient.signOut();
    } finally {
      // Clear locally even if the network call fails — the user asked to leave.
      setProfile(null);
      setPlan(null);
      setLoadedFor(null);
      setError(null);
      setGeneration({ status: "idle" });
    }
  }, []);

  const hasData = Boolean(userId) && loadedFor === userId;

  const value: AuthContextValue = {
    user,
    // Derived, never stale: a different (or no) user never sees the previous
    // athlete's data, even for one render.
    profile: hasData ? profile : null,
    plan: hasData ? plan : null,
    isAuthLoading,
    signedOutOnPurpose,
    sessionExpired,
    isDataLoading: Boolean(userId) && !hasData,
    isGenerating: generation.status === "streaming",
    generation,
    error,
    clearError: useCallback(() => setError(null), []),
    saveProfile,
    generatePlan,
    cancelGeneration,
    dismissGeneration,
    signOut,
    refresh: useCallback(async () => {
      if (userId) await loadData(userId);
    }, [userId, loadData]),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
