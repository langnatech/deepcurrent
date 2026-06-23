import { describe, expect, it } from "vitest";
import { trimLogs, trimSnapshotStore } from "../log-buffer";
import { LogEntry, RoomSnapshot } from "../../types";

describe("log-buffer", () => {
  it("trimLogs keeps newest entries", () => {
    const logs: LogEntry[] = Array.from({ length: 10 }, (_, i) => ({
      id: String(i),
      round: i,
      timestamp: "",
      type: "SYSTEM",
      message: `log-${i}`,
    }));
    const trimmed = trimLogs(logs, 5);
    expect(trimmed).toHaveLength(5);
    expect(trimmed[0].message).toBe("log-5");
    expect(trimmed[4].message).toBe("log-9");
  });

  it("trimLogs no-ops when under limit", () => {
    const logs: LogEntry[] = [{ id: "1", round: 0, timestamp: "", type: "SYSTEM", message: "a" }];
    expect(trimLogs(logs, 500)).toBe(logs);
  });

  it("trimSnapshotStore removes oldest rounds", () => {
    const snapshots: Record<number, RoomSnapshot> = {
      0: { gameId: "g", round: 0 } as RoomSnapshot,
      1: { gameId: "g", round: 1 } as RoomSnapshot,
      2: { gameId: "g", round: 2 } as RoomSnapshot,
    };
    trimSnapshotStore(snapshots, 2);
    expect(Object.keys(snapshots).map(Number).sort()).toEqual([1, 2]);
  });
});
