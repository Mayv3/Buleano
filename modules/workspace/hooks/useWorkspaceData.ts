"use client";
import { useEffect, useState } from "react";
import { ROLE, resolveWorkspaceSession, type GoogleUser } from "../../auth";
import type { WorkspaceStorage } from "../contracts/workspace-storage";
import type { WorkspaceData } from "../contracts/workspace-data";
import { INITIAL_WORKSPACE_DATA } from "../demo-data";

type Options = {
  oauth: boolean;
  google: GoogleUser | null;
  storage: WorkspaceStorage;
};

export function useWorkspaceData({ oauth, google, storage }: Options) {
  const [db, setDB] = useState<WorkspaceData>(INITIAL_WORKSPACE_DATA);
  const [uid, setUid] = useState(oauth ? -1 : 0);
  const [msg, setMsg] = useState("");
  const [ready, setReady] = useState(false);
  const key = "buleano-1-" + (google?.email || "demo");

  useEffect(() => {
    const stored = storage.loadWorkspace(key);
    const initialData = stored || structuredClone(INITIAL_WORKSPACE_DATA);
    const session = resolveWorkspaceSession(initialData, {
      oauth,
      google,
      storedProfile: storage.loadProfile(oauth ? -1 : 0),
      loginRequested: new URLSearchParams(location.search).has("login"),
    });
    setDB(session.db);
    setUid(session.uid);
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) {
      storage.saveWorkspace(key, db);
      if (!google) storage.saveProfile(uid);
    }
  }, [db, uid, ready]);

  useEffect(() => {
    if (msg) {
      const timeout = setTimeout(() => setMsg(""), 3000);
      return () => clearTimeout(timeout);
    }
  }, [msg]);

  function update(change: (d: WorkspaceData) => void, message = "Cambios guardados") {
    const nextData = structuredClone(db);
    change(nextData);
    setDB(nextData);
    if (message) setMsg(message);
  }

  function resetDemo() {
    const extraUsers = db.users.slice(
      INITIAL_WORKSPACE_DATA.users.length,
      uid + 1,
    );
    const resetData = structuredClone(INITIAL_WORKSPACE_DATA);
    resetData.users.push(...extraUsers);
    setDB(resetData);
    setMsg("Cambios guardados");
  }

  const me = db.users[uid];
  const role = me?.role;
  const admin = role === ROLE.admin;

  return {
    db,
    uid,
    setUid,
    update,
    resetDemo,
    msg,
    toast: setMsg,
    me,
    role,
    admin,
  };
}
