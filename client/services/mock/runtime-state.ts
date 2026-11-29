import type { AppData } from "@/types/domain";

/**
 * In-memory bridge between the persisted prototype state and the simulated API.
 * Components dispatch through MockDataProvider; the API reads the latest state
 * so staff edits are visible to guest verification instead of a stale seed.
 */
let runtimeData: AppData | null = null;

export function setMockApiData(data: AppData): void {
  runtimeData = data;
}

export function getMockApiData(): AppData | null {
  return runtimeData;
}
