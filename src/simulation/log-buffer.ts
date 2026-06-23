import { LogEntry, RoomSnapshot } from "../types";

export function trimLogs(logs: LogEntry[], maxEntries: number): LogEntry[] {
  if (maxEntries <= 0 || logs.length <= maxEntries) return logs;
  return logs.slice(-maxEntries);
}

export function trimSnapshotStore(
  snapshots: Record<number, RoomSnapshot>,
  maxRounds: number
): void {
  if (maxRounds <= 0) return;
  const keys = Object.keys(snapshots)
    .map(Number)
    .sort((a, b) => a - b);
  while (keys.length > maxRounds) {
    const oldest = keys.shift();
    if (oldest !== undefined) delete snapshots[oldest];
  }
}
