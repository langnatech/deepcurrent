import { useEffect, useRef } from "react";

/** Autoplay interval — depends only on enabled + gameStarted to avoid timer churn. */
export function useAutoplay(
  stepRound: () => Promise<boolean | void>,
  autoplayActive: boolean,
  gameStarted: boolean
) {
  const stepRef = useRef(stepRound);
  stepRef.current = stepRound;

  useEffect(() => {
    if (!autoplayActive || !gameStarted) return;
    const timer = window.setInterval(() => {
      void stepRef.current();
    }, 4000);
    return () => window.clearInterval(timer);
  }, [autoplayActive, gameStarted]);
}
