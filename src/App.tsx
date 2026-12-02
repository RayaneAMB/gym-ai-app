import "./i18n";
import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";

import AuthProvider from "./context/AuthContext";
import Navbar from "./componentes/layout/Navbar";
import SiteFooter from "./componentes/layout/SiteFooter";
import ProtectedRoute from "./componentes/layout/ProtectedRoute";
import { SafeNavigate } from "./componentes/layout/SafeNavigate";
import { Cursor } from "./componentes/ui/Cursor";
import { ErrorBoundary } from "./componentes/ui/ErrorBoundary";
import { LoadingScreen } from "./componentes/ui/LoadingScreen";
import { pageTransition } from "./lib/motion";
import Home from "./pages/Home";

/*
 * Only the landing page ships in the entry chunk. Onboarding, the dashboard,
 * the auth screens and the live build view load when first needed.
 */
const Onboarding = lazy(() => import("./pages/Onboarding"));
const Profile = lazy(() => import("./pages/Profile"));
const Auth = lazy(() => import("./pages/Auth"));
const Account = lazy(() => import("./pages/Account"));
const LiveBuild = lazy(() => import("./componentes/plan/LiveBuild"));
const Legal = lazy(() => import("./pages/Legal"));
const HowItWorks = lazy(() => import("./pages/HowItWorks"));
const Faq = lazy(() => import("./pages/Faq"));
const About = lazy(() => import("./pages/About"));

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
            <Route path="/fonctionnement" element={<HowItWorks />} />
            <Route path="/faq" element={<Faq />} />
            <Route path="/a-propos" element={<About />} />
            <Route path="/mentions-legales" element={<Legal doc="mentions" />} />
            <Route path="/confidentialite" element={<Legal doc="privacy" />} />
            <Route path="/cgu" element={<Legal doc="terms" />} />
            <Route path="/auth" element={<SafeNavigate to="/auth/sign-in" replace />} />
            <Route path="*" element={<SafeNavigate to="/" replace />} />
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
              <SiteFooter />
            </div>
            {/* Above every page: a plan can be written from onboarding or the dashboard. */}
            <Suspense fallback={null}>
              <LiveBuild />
            </Suspense>
            <Cursor />
          </AuthProvider>
        </BrowserRouter>
      </MotionConfig>
    </ErrorBoundary>
  );
}
