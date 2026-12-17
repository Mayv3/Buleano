"use client";
import { useEffect, useState } from "react";
import { initial, type DB } from "../../shared/data";
import type { GoogleUser } from "../../auth";
import { resolveWorkspaceSession } from "../../auth";
import type { WorkspaceStorage } from "../contracts/workspace-storage";

type Options = {
  oauth: boolean;
  google: GoogleUser | null;
  storage: WorkspaceStorage;
};

export function useWorkspaceData({ oauth, google, storage }: Options) {
  const [db, setDB] = useState(initial);
  const [uid, setUid] = useState(oauth ? -1 : 0);
  const [msg, setMsg] = useState("");
  const [ready, setReady] = useState(false);
  const key = "buleano-1-" + (google?.email || "demo");

  useEffect(() => {
    const stored = storage.loadWorkspace(key);
    const d: DB = stored || structuredClone(initial);
    const session = resolveWorkspaceSession(d, {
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
      const t = setTimeout(() => setMsg(""), 3000);
      return () => clearTimeout(t);
    }
  }, [msg]);

  function update(change: (d: DB) => void, message = "Cambios guardados") {
    const d = structuredClone(db);
    change(d);
    setDB(d);
    if (message) setMsg(message);
  }

  const me = db.users[uid],
    role = me?.role,
    admin = role === 0;

  return { db, uid, setUid, update, msg, toast: setMsg, me, role, admin };
}
