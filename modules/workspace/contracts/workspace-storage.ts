import type { WorkspaceData } from "./workspace-data";

export type WorkspaceStorage = {
  loadWorkspace(key: string): WorkspaceData | null;
  saveWorkspace(key: string, db: WorkspaceData): void;
  loadProfile(fallback: number): number;
  saveProfile(uid: number): void;
};
