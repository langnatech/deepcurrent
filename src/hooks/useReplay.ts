import { useCallback, useMemo, useState } from "react";
import { SimulationState } from "../types";
import { fetchReplayIndex } from "../api/client";

export function useReplay(liveState: SimulationState | null) {
  const [replayRounds, setReplayRounds] = useState<number[]>([]);
  const [replaySnapshots, setReplaySnapshots] = useState<Record<number, SimulationState>>({});
  const [isReplaying, setIsReplaying] = useState(false);
  const [replayRoundSelected, setReplayRoundSelected] = useState(0);

  const refreshReplayIndex = useCallback(async () => {
    try {
      const data = await fetchReplayIndex();
      setReplayRounds(data.availableRounds || []);
      setReplaySnapshots((data.snapshots || {}) as Record<number, SimulationState>);
    } catch (err) {
      console.error("Failed to fetch replay snapshots:", err);
    }
  }, []);

  const clearReplay = useCallback(() => {
    setReplayRounds([]);
    setReplaySnapshots({});
    setIsReplaying(false);
  }, []);

  const activeSimState = useMemo(() => {
    if (isReplaying && replaySnapshots[replayRoundSelected]) {
      return replaySnapshots[replayRoundSelected];
    }
    return liveState;
  }, [isReplaying, liveState, replayRoundSelected, replaySnapshots]);

  return {
    replayRounds,
    replaySnapshots,
    isReplaying,
    setIsReplaying,
    replayRoundSelected,
    setReplayRoundSelected,
    refreshReplayIndex,
    clearReplay,
    activeSimState,
  };
}
