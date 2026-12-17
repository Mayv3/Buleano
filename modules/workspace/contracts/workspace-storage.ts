import type { DB } from "../../shared";

export type WorkspaceStorage = {
  loadWorkspace(key: string): DB | null;
  saveWorkspace(key: string, db: DB): void;
  loadProfile(fallback: number): number;
  saveProfile(uid: number): void;
};
