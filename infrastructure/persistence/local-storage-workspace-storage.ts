import type {
  WorkspaceData,
  WorkspaceStorage,
} from "../../modules/workspace";

export const localStorageWorkspaceStorage: WorkspaceStorage = {
  loadWorkspace(key) {
    const stored = localStorage.getItem(key);
    return stored ? (JSON.parse(stored) as WorkspaceData) : null;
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
