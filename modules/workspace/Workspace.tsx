"use client";
import { useState } from "react";
import { signOut } from "next-auth/react";
import { ROLE, roles } from "../auth";
import type { GoogleUser } from "../auth";
import { Context } from "../shared";
import { tasks } from "../dashboard";
import { localStorageWorkspaceStorage } from "../../infrastructure/persistence/local-storage-workspace-storage";
import { useWorkspaceData } from "./hooks/useWorkspaceData";
import { useWorkspaceNavigation } from "./hooks/useWorkspaceNavigation";
import { useWorkspaceMotion } from "./hooks/useWorkspaceMotion";
import { useWorkspaceShortcuts } from "./hooks/useWorkspaceShortcuts";
import { LoginScreen } from "./components/LoginScreen";
import { Sidebar } from "./components/Sidebar";
import { Header } from "./components/Header";
import { PageRenderer } from "./components/PageRenderer";
import { RecordStack } from "./components/RecordStack";
import { WorkspaceDialogs } from "./components/WorkspaceDialogs";
import {
  NAV_ITEMS,
  PAGE_PRIMARY_RECORD,
  getQuickCreateRecords,
} from "./navigation";

type Props = {
  oauth: boolean;
  google: GoogleUser | null;
};

export default function Workspace({ oauth, google }: Props) {
  const [period, setPeriod] = useState(0);
  const {
    db,
    uid,
    setUid,
    update,
    resetDemo,
    msg,
    toast,
    me,
    role,
    admin,
  } = useWorkspaceData({
    oauth,
    google,
    storage: localStorageWorkspaceStorage,
  });
  const {
    page,
    dialog,
    dialogTitle,
    records,
    menu,
    setMenu,
    dialogRef,
    openDialog,
    openRecord,
    closeDialog,
    back,
    go,
  } = useWorkspaceNavigation();

  function login(index: number) {
    if (index >= 0 && location.search) {
      history.replaceState(null, "", location.pathname);
    }
    setUid(index);
    go("summary");
  }

  function logout() {
    login(-1);
    if (google) signOut();
  }

  useWorkspaceMotion(page, uid);
  useWorkspaceShortcuts({
    uid,
    menu,
    setMenu,
    dialog,
    records,
    dialogRef,
    back,
    closeDialog,
  });

  const items = NAV_ITEMS.filter(
    (item) => role !== undefined && item.roles.includes(role),
  );
  const count = me ? tasks(db, uid).length : 0;

  function register(form: FormData) {
    const name = String(form.get("name"));
    const email = String(form.get("email"));
    if (db.users.some((user) => user.email === email)) {
      toast("Ese correo ya está registrado");
      return;
    }
    update((draft) => {
      draft.users.push({ email, name, role: ROLE.seller });
    }, "Cuenta demo creada");
    login(db.users.length);
  }

  const create = getQuickCreateRecords(admin);

  return (
    <Context.Provider
      value={{
        db,
        uid,
        update,
        openRecord,
        openDialog,
        go,
        toast,
        resetDemo,
      }}
    >
      {!me ? (
        <LoginScreen
          oauth={oauth}
          registering={dialog === "register"}
          onOpenDialog={openDialog}
          onCloseDialog={closeDialog}
          onRegister={register}
        />
      ) : (
        <div className={menu ? "shell toggle" : "shell"}>
          {menu && (
            <button
              aria-label="Cerrar menú"
              className="veil"
              onClick={() => setMenu(false)}
            />
          )}
          <Sidebar
            items={items}
            page={page}
            unpaidCount={
              db.payments.filter((payment) => !payment.paid).length
            }
            uid={uid}
            userName={me.name}
            roleLabel={role === undefined ? "" : roles[role]}
            admin={admin}
            go={go}
            openDialog={openDialog}
          />
          <div className="body">
            <Header
              page={page}
              pages={items.map((item) => ({
                id: item.page,
                label: item.label,
              }))}
              uid={uid}
              count={count}
              menu={menu}
              setMenu={setMenu}
              openDialog={openDialog}
            />
            <main key={page} hidden={!!records.length}>
              <PageRenderer
                page={page}
                role={role}
                admin={admin}
                action={PAGE_PRIMARY_RECORD[page]}
                period={period}
                setPeriod={setPeriod}
                openRecord={openRecord}
                openDialog={openDialog}
              />
            </main>
            <RecordStack records={records} page={page} back={back} />
          </div>
        </div>
      )}
      <WorkspaceDialogs
        dialogRef={dialogRef}
        dialog={dialog}
        dialogTitle={dialogTitle}
        closeDialog={closeDialog}
        msg={msg}
        db={db}
        uid={uid}
        google={google}
        me={me}
        login={login}
        logout={logout}
        openRecord={openRecord}
        create={create}
      />
    </Context.Provider>
  );
}
