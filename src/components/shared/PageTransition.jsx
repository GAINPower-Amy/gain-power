import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";

// Every page opens with a short piece of movement and starts at the top.
// The scroll reset matters most when leaving a long directory page: without it
// the browser keeps the old scroll offset and the next page appears mid-way or
// at its bottom.
export default function PageTransition({ children }) {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div key={pathname} className="page-open">
      {children}
    </div>
  );
}