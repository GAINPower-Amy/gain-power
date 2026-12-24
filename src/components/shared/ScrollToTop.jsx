import { useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

// Start every new page at the top. The app scrolls the window itself (no inner
// scroll container), and BrowserRouter does not reset scroll, so a new path used
// to keep the previous page's offset and land near the footer.
//
// Left alone on purpose:
// - Back/forward (POP): the browser's own scroll restoration keeps working.
// - Query-string or hash changes on the same path: filters and in-page anchors
//   must not jump.
// - A new path that carries a hash scrolls to that anchor instead of the top.
export default function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const navigationType = useNavigationType();
  const lastPath = useRef(pathname);

  useEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    if (navigationType === "POP") return;

    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ block: "start" });
        return;
      }
    }

    window.scrollTo(0, 0);
  }, [pathname, hash, navigationType]);

  return null;
}