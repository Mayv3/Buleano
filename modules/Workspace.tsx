"use client";
import { useState, useEffect, useLayoutEffect } from "react";
import { signOut } from "next-auth/react";
import gsap from "gsap";
import { roles } from "./shared/data";
import { Context } from "./shared/ui";
import { tasks } from "./dashboard/Dashboard";
import { localStorageWorkspaceStorage } from "../infrastructure/persistence/local-storage-workspace-storage";
import type { GoogleUser } from "./auth";
import { useWorkspaceData } from "./workspace/hooks/useWorkspaceData";
import { useWorkspaceNavigation } from "./workspace/hooks/useWorkspaceNavigation";
import { LoginScreen } from "./workspace/components/LoginScreen";
import { Sidebar } from "./workspace/components/Sidebar";
import { Header } from "./workspace/components/Header";
import { PageRenderer } from "./workspace/components/PageRenderer";
import { RecordStack } from "./workspace/components/RecordStack";
import { WorkspaceDialogs } from "./workspace/components/WorkspaceDialogs";
const nav = [
  ["Principal", "Resumen", "012"],
  ["", "CRM", "01"],
  ["", "Clientes", "01"],
  ["", "Proyectos", "02"],
  ["Gestión", "Cobros", "0"],
  ["", "Vendedores", "0"],
  ["", "Comisiones", "01"],
  ["", "Finanzas", "0"],
  ["Herramientas", "Infraestructura", "0"],
  ["", "Marketing", "0"],
  ["", "Recursos", "01"],
  ["", "Asistente MCP", "0"],
  ["", "Configuración", "0"],
] as const;
const actions: Record<string, string> = {
  CRM: "Nueva oportunidad",
  Clientes: "Nuevo cliente",
  Proyectos: "Nuevo proyecto",
  Cobros: "Nuevo cobro",
  Vendedores: "Nuevo vendedor",
  Configuración: "Nuevo usuario",
};
type Props = {
  oauth: boolean;
  google: GoogleUser | null;
};
export default function Workspace({ oauth, google }: Props) {
  const [period, setPeriod] = useState(0);
  const { db, uid, setUid, update, msg, toast, me, role, admin } =
    useWorkspaceData({
      oauth,
      google,
      storage: localStorageWorkspaceStorage,
    });
  const {
    page,
    modal,
    records,
    menu,
    setMenu,
    overlay,
    dialog,
    open,
    close,
    back,
    go,
  } = useWorkspaceNavigation();

  function login(i: number) {
    if (i >= 0 && location.search)
      history.replaceState(null, "", location.pathname);
    setUid(i);
    go("Resumen");
  }
  function logout() {
    login(-1);
    if (google) signOut();
  }
  useLayoutEffect(() => {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const ctx = gsap.context(() => {
        if (document.querySelector(".metric"))
          gsap.from(".metric", {
            y: 12,
            opacity: 0,
            stagger: 0.055,
            duration: 0.42,
            ease: "power2.out",
            clearProps: "transform,opacity",
          });
        if (document.querySelector(".section-art"))
          gsap.from(".section-art", {
            opacity: 0,
            x: 14,
            duration: 0.48,
            ease: "power2.out",
            clearProps: "transform,opacity",
          });
        if (document.querySelector("main h1"))
          gsap.from("main h1", { y: 10, opacity: 0, duration: 0.36 });
        if (document.querySelector(".plot"))
          gsap.from(".plot", {
            clipPath: "inset(0 100% 0 0)",
            duration: 1.15,
            ease: "power2.out",
          });
      });
      return () => ctx.revert();
    }
  }, [page, uid]);
  useEffect(() => {
    function keydown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key === "k" && uid >= 0) {
        e.preventDefault();
        if (!dialog.current?.open) {
          setMenu(false);
          document
            .querySelector<HTMLInputElement>(".workspace-search input")
            ?.focus();
        }
      }
      if (e.key === "Escape" && !e.defaultPrevented) {
        if (menu) setMenu(false);
        else if (!modal && records.length) back();
        else if (modal === "Registro gratuito") close();
      }
    }
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  }, [uid, menu, modal, records]);
  const items = nav.filter((item) => item[2].includes(String(role)));
  const count = me ? tasks(db, uid).length : 0;
  function register(f: FormData) {
    const name = String(f.get("name")),
      email = String(f.get("email"));
    if (db.users.some((a) => a.email === email))
      return toast("Ese correo ya está registrado");
    update((d) => {
      d.users.push({ email, name, role: 1 });
    }, "Cuenta demo creada");
    login(db.users.length);
  }
  const create = Object.values(actions)
    .slice(0, 5)
    .filter((_, i) => admin || i < 2);
  return (
    <Context.Provider
      value={{ db, uid, update, open, close, go, id: -1, modal, toast }}
    >
      {!me ? (
        <LoginScreen
          oauth={oauth}
          registering={modal === "Registro gratuito"}
          onOpen={open}
          onClose={close}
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
            unpaidCount={db.payments.filter((a) => !a.paid).length}
            uid={uid}
            userName={me.name}
            roleLabel={roles[role]}
            admin={admin}
            go={go}
            open={open}
          />
          <div className="body">
            <Header
              page={page}
              pages={items.map((a) => a[1])}
              uid={uid}
              count={count}
              menu={menu}
              setMenu={setMenu}
              open={open}
            />
            <main key={page} hidden={!!records.length}>
              <PageRenderer
                page={page}
                role={role}
                admin={admin}
                action={actions[page]}
                period={period}
                setPeriod={setPeriod}
                open={open}
              />
            </main>
            <RecordStack
              records={records}
              page={page}
              db={db}
              uid={uid}
              update={update}
              open={open}
              back={back}
              go={go}
              toast={toast}
            />
          </div>
        </div>
      )}
      <WorkspaceDialogs
        dialog={dialog}
        modal={modal}
        overlay={overlay}
        close={close}
        msg={msg}
        db={db}
        uid={uid}
        google={google}
        me={me}
        login={login}
        logout={logout}
        open={open}
        create={create}
      />
    </Context.Provider>
  );
}
