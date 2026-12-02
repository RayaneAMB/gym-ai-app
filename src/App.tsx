import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";

import AuthProvider from "./context/AuthContext";
import Navbar from "./componentes/layout/Navbar";
import ProtectedRoute from "./componentes/layout/ProtectedRoute";
import { ErrorBoundary } from "./componentes/ui/ErrorBoundary";
import { LoadingScreen } from "./componentes/ui/LoadingScreen";
import { pageTransition } from "./lib/motion";
import Home from "./pages/Home";

/*
 * Only the landing page ships in the entry chunk. Onboarding pulls in the
 * multi-step form, the dashboard pulls in the plan views, and the auth screens
 * pull in Neon's account UI — none of which a first-time visitor needs before
 * they click something.
 */
const Onboarding = lazy(() => import("./pages/Onboarding"));
const Profile = lazy(() => import("./pages/Profile"));
const Auth = lazy(() => import("./pages/Auth"));
const Account = lazy(() => import("./pages/Account"));

/**
 * Routes cross-fade on navigation. The key is the first path segment, so
 * switching tabs inside /account or between sign-in and sign-up doesn't replay
 * the page transition — only real moves between sections do.
 */
function AnimatedRoutes() {
  const location = useLocation();
  const section = location.pathname.split("/")[1] || "home";

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [section]);

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={section}
        variants={pageTransition}
        initial="initial"
        animate="enter"
        exit="exit"
      >
        <Suspense fallback={<LoadingScreen />}>
          <Routes location={location}>
            <Route index element={<Home />} />
            <Route
              path="/onboarding"
              element={
                <ProtectedRoute>
                  <Onboarding />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />
            <Route
              path="/account/:pathname?"
              element={
                <ProtectedRoute>
                  <Account />
                </ProtectedRoute>
              }
            />
            <Route path="/auth/:pathname" element={<Auth />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </motion.div>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <BrowserRouter>
          <AuthProvider>
            <div className="min-h-[100dvh] flex flex-col bg-[var(--color-bg)]">
              <Navbar />
              <main className="flex-1">
                <AnimatedRoutes />
              </main>
            </div>
          </AuthProvider>
        </BrowserRouter>
      </MotionConfig>
    </ErrorBoundary>
  );
}
