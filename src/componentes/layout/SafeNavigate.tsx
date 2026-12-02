import { useIsPresent } from "framer-motion";
import { Navigate, type NavigateProps } from "react-router-dom";

/**
 * `<Navigate>` for pages rendered inside the animated route transition.
 *
 * While a page plays its exit animation it stays mounted and keeps
 * re-rendering. React Router's `<Navigate>` navigates on *every* render, so a
 * redirect inside a leaving page fires again on each navigation it causes —
 * an infinite loop. A page that is on its way out never redirects.
 */
export function SafeNavigate(props: NavigateProps) {
  const isPresent = useIsPresent();
  return isPresent ? <Navigate {...props} /> : null;
}
