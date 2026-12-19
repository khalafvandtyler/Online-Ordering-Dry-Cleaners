import { useEffect, useRef, useState } from "react";

export function useMinimumLoading(loading, minimumDuration = 300) {
  const [showLoading, setShowLoading] = useState(false);
  const startTimeRef = useRef(0);

  useEffect(() => {
    let timer;

    if (loading) {
      startTimeRef.current = Date.now();
      setShowLoading(true);
    } else {
      const elapsed = Date.now() - startTimeRef.current;
      const remaining = Math.max(minimumDuration - elapsed, 0);

      timer = setTimeout(() => {
        setShowLoading(false);
      }, remaining);
    }

    return () => clearTimeout(timer);
  }, [loading, minimumDuration]);

  return showLoading;
}