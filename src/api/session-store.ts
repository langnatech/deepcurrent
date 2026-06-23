import { RoomSnapshot, SimulationState } from "../types";
import { createInitialSimulationState } from "../simulation/agent-registry";
import { migrateAllAgentBindings } from "../simulation/agent-llm-migration";
import { recordSnapshot } from "../simulation/engine";
import { toPublicSimulationState } from "../simulation/state-sanitizer";
import { clearAllProviderCredentials } from "../simulation/provider-credentials-store";
import { invalidateLLMClientCache } from "../simulation/llm-client";
import { invalidateProviderModelCache } from "../simulation/providers/model-catalog";
import { publicSnapshot } from "./utils";

/** In-memory simulation session (single-tenant local sandbox). */
export class SimulationSession {
  private simState: SimulationState;
  private snapshots: Record<number, RoomSnapshot>;

  constructor() {
    this.simState = createInitialSimulationState("awaiting-user-api-key");
    this.snapshots = {};
    migrateAllAgentBindings(this.simState.agents);
    recordSnapshot(this.simState, this.snapshots, 0);
  }

  getSimState(): SimulationState {
    return this.simState;
  }

  getPublicState(): SimulationState {
    return toPublicSimulationState(this.simState);
  }

  getSnapshots(): Record<number, RoomSnapshot> {
    return this.snapshots;
  }

  getPublicSnapshots(): Record<number, RoomSnapshot> {
    const out: Record<number, RoomSnapshot> = {};
    for (const [round, snap] of Object.entries(this.snapshots)) {
      out[Number(round)] = publicSnapshot(snap);
    }
    return out;
  }

  recordSnapshot(round?: number): void {
    recordSnapshot(this.simState, this.snapshots, round ?? this.simState.round);
  }

  reset(clearCredentials = true): void {
    if (clearCredentials) {
      clearAllProviderCredentials();
      invalidateLLMClientCache();
      invalidateProviderModelCache();
    }
    this.simState = createInitialSimulationState("awaiting-user-api-key");
    migrateAllAgentBindings(this.simState.agents);
    for (const key of Object.keys(this.snapshots)) {
      delete this.snapshots[Number(key)];
    }
    recordSnapshot(this.simState, this.snapshots, 0);
  }
}

export const simulationSession = new SimulationSession();
