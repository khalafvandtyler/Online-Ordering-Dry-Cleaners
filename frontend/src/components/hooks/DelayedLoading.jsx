import { useEffect, useState } from "react";

export function useDelayedLoading(loading, delay = 100) {
  const [showLoading, setShowLoading] = useState(false);

  useEffect(() => {
    let timer;

    if (loading) {
      timer = setTimeout(() => {
        setShowLoading(true);
      }, delay);
    } else {
      setShowLoading(false);
    }

    return () => {
      clearTimeout(timer);
    };
  }, [loading, delay]);

  return showLoading;
}