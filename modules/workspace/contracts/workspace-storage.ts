import type { DB } from "../../shared/data";

export type WorkspaceStorage = {
  loadWorkspace(key: string): DB | null;
  saveWorkspace(key: string, db: DB): void;
  loadProfile(fallback: number): number;
  saveProfile(uid: number): void;
};
