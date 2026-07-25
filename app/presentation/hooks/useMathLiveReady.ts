import { useEffect, useState } from "react";
import { loadMathLive } from "../services/MathLiveLoader";

/** Reports when the browser-only MathLive custom element is registered. */
export function useMathLiveReady(): boolean {
  const [isReady, setReady] = useState(false);
  useEffect(() => {
    let isMounted = true;
    void loadMathLive().then(() => { if (isMounted) setReady(true); });
    return () => { isMounted = false; };
  }, []);
  return isReady;
}
