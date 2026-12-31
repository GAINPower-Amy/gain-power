import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

// The layout remounts on every route change, so "have we navigated yet" has to
// live outside the component; a ref would reset and the wipe would never show.
let hasNavigatedOnce = false;

// A brief full-screen wipe on every route change. It lives outside the page
// content on purpose: a page's data arrives after the page itself, so animating
// the content means animating an empty white screen. The wipe covers the swap
// and lifts away, which reads as movement no matter how fast the data lands.
export default function PageCurtain() {
  const { pathname } = useLocation();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // No wipe on the very first load: that is the app opening, not a navigation.
    if (!hasNavigatedOnce) {
      hasNavigatedOnce = true;
      return;
    }
    setVisible(true);
    const timer = setTimeout(() => setVisible(false), 560);
    return () => clearTimeout(timer);
  }, [pathname]);

  if (!visible) return null;

  return <div className="page-curtain" aria-hidden="true" />;
}