import type { DB } from "../../modules/shared/data";
import type { WorkspaceStorage } from "../../modules/workspace/contracts/workspace-storage";

export const localStorageWorkspaceStorage: WorkspaceStorage = {
  loadWorkspace(key) {
    const stored = localStorage.getItem(key);
    return stored ? (JSON.parse(stored) as DB) : null;
  },
  saveWorkspace(key, db) {
    localStorage.setItem(key, JSON.stringify(db));
  },
  loadProfile(fallback) {
    return Number(localStorage.getItem("profile") ?? fallback);
  },
  saveProfile(uid) {
    localStorage.setItem("profile", String(uid));
  },
};
