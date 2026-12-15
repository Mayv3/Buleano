"use client";
import { useState, useEffect, useRef, useLayoutEffect } from "react";
import {
  ChevronsUpDown,
  PanelLeft,
  ChevronRight,
  Bell,
  Plus,
  X,
  Check,
  CalendarDays,
  ChevronDown,
  LogOut,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";
import { signIn, signOut } from "next-auth/react";
import gsap from "gsap";
import { initial, roles, DB } from "./shared/data";
import { Context, Brand, Avatar, Field } from "./shared/ui";
import { ThemeButton } from "./shared/Theme";
import SearchMenu from "./shared/SearchMenu";
import SectionArt from "./shared/SectionArt";
import Dashboard, { Tasks, tasks } from "./dashboard/Dashboard";
import CRM, { CommercialForm } from "./crm/CRM";
import Projects, { ProjectForm, CloudView } from "./projects/Projects";
import Finance, { PaymentForm } from "./finance/Finance";
import Team from "./team/Team";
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
  google: { email: string; name: string; admin: boolean } | null;
};
export default function Workspace({ oauth, google }: Props) {
  const [db, setDB] = useState(initial),
    [uid, user] = useState(oauth ? -1 : 0),
    [page, setPage] = useState("Resumen"),
    [modal, setModal] = useState(""),
    [records, setRecords] = useState<
      { name: string; id: number; scroll: number }[]
    >([]),
    [msg, toast] = useState(""),
    [menu, setMenu] = useState(false),
    [period, setPeriod] = useState(0),
    [ready, init] = useState(false);

  const overlay = modal === "Registro gratuito" ? "" : modal;
  const returnY = useRef<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const key = "buleano-1-" + (google?.email || "demo");
  useEffect(() => {
    let d: DB =
      JSON.parse(localStorage.getItem(key) || "null") ||
      structuredClone(initial);
    let u = Number(localStorage.getItem("profile") ?? (oauth ? -1 : 0));
    if (!google && (oauth || new URLSearchParams(location.search).has("login")))
      u = -1;
    if (google) {
      u = d.users.findIndex((a) => a.email === google.email);
      if (u < 0)
        u =
          d.users.push({
            name: google.name,
            email: google.email,
            role: google.admin ? 0 : 1,
          }) - 1;
      d.users[u].role = google.admin ? 0 : 1;
    }
    setDB(d);
    user(d.users[u] ? u : -1);
    init(true);
  }, []);
  useEffect(() => {
    if (ready) {
      localStorage.setItem(key, JSON.stringify(db));
      if (!google) localStorage.setItem("profile", String(uid));
    }
  }, [db, uid, ready]);
  useEffect(() => {
    if (msg) {
      const t = setTimeout(() => toast(""), 3000);
      return () => clearTimeout(t);
    }
  }, [msg]);
  function open(name: string, i = -1) {
    setMenu(false);
    if (
      [
        "Registro gratuito",
        "Mi cuenta",
        "Acceso de demostración",
        "Crear nuevo",
        "Próximos pasos",
      ].includes(name)
    ) {
      setModal(name);
      return;
    }
    setModal("");
    const entry = { name, id: i, scroll: window.scrollY };
    const replace =
      name === "Detalle del proyecto" &&
      ["Nueva oportunidad", "Editar oportunidad", "Nuevo proyecto"].includes(
        records.at(-1)?.name || "",
      );
    if (replace) entry.scroll = records[records.length - 1].scroll;
    if (records.at(-1)?.name === name && records.at(-1)?.id === i) return;
    setRecords((prev) => [...(replace ? prev.slice(0, -1) : prev), entry]);
  }
  function close() {
    setModal("");
  }
  function back() {
    returnY.current = records.at(-1)?.scroll ?? 0;
    setRecords((prev) => prev.slice(0, -1));
  }
  function go(p: string) {
    setPage(p);
    setMenu(false);
    setRecords([]);
    close();
    window.scrollTo(0, 0);
  }
  useLayoutEffect(() => {
    if (!records.length && returnY.current === null) return;
    if (records.length)
      document
        .querySelector<HTMLElement>(".record:not([hidden]) h1")
        ?.focus({ preventScroll: true });
    window.scrollTo(0, returnY.current ?? 0);
    returnY.current = null;
  }, [records]);
  function update(change: (d: DB) => void, message = "Cambios guardados") {
    const d = structuredClone(db);
    change(d);
    setDB(d);
    if (message) toast(message);
  }
  function login(i: number) {
    if (i >= 0 && location.search)
      history.replaceState(null, "", location.pathname);
    user(i);
    go("Resumen");
  }
  useEffect(() => {
    if (overlay) dialog.current?.showModal();
    else dialog.current?.close();
  }, [overlay]);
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
  const me = db.users[uid],
    role = me?.role,
    admin = role === 0;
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
  const dateControl = (
    <div className="date">
      <CalendarDays />
      <select
        aria-label="Período"
        value={period}
        onChange={(e) => setPeriod(+e.target.value)}
      >
        <option value="0">Este mes</option>
        <option value="1">Últimos 7 días</option>
        <option value="2">Este año</option>
      </select>
      <ChevronDown />
    </div>
  );
  return (
    <Context.Provider
      value={{ db, uid, update, open, close, go, id: -1, modal, toast }}
    >
      {!me ? (
        <div className="login">
          <section className="card stack">
            <ThemeButton />
            <Brand />
            <img className="login-art" alt="" src="/estudio.svg" />
            {modal === "Registro gratuito" ? (
              <>
                <h1>Registro gratuito</h1>
                <form action={register} className="registration">
                  <Field label="Nombre y apellido">
                    <input required name="name" autoComplete="name" />
                  </Field>
                  <Field label="Correo">
                    <input
                      type="email"
                      required
                      name="email"
                      autoComplete="email"
                    />
                  </Field>
                  <button className="primary">Crear cuenta demo</button>
                  <button type="button" className="cancel" onClick={close}>
                    Volver al ingreso
                  </button>
                </form>
              </>
            ) : (
              <>
                <h1>Bienvenido a Buleano</h1>
                <p>Ingresá a tu espacio de gestión.</p>
                <button
                  className="btn"
                  onClick={() =>
                    oauth ? signIn("google") : open("Acceso de demostración")
                  }
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.6 12.25q0-1.1-.2-2.05H12v4.1h6a5.2 5.2 0 0 1-2.25 3.4v2.75h3.6q3.25-3 3.25-8.2"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23q4.45 0 7.35-2.55l-3.6-2.75A6.6 6.6 0 0 1 5.8 14H2v2.8A11 11 0 0 0 12 23"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.8 14a7 7 0 0 1 0-4V7.2H2a11 11 0 0 0 0 9.6Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M5.8 10a6.55 6.55 0 0 1 10.74-2.9l3.1-3.1A11 11 0 0 0 2 7.2Z"
                    />
                  </svg>{" "}
                  Continuar con Google
                </button>
                <button
                  className="primary"
                  onClick={() => open("Acceso de demostración")}
                >
                  Explorar la demo <ArrowRight />
                </button>
                <button
                  className="link"
                  onClick={() => open("Registro gratuito")}
                >
                  Registrarme como vendedor
                </button>
              </>
            )}
          </section>
        </div>
      ) : (
        <div className={menu ? "shell toggle" : "shell"}>
          {menu && (
            <button
              aria-label="Cerrar menú"
              className="veil"
              onClick={() => setMenu(false)}
            />
          )}
          <aside>
            <Brand />
            <nav>
              {items.map(([group, p]) =>
                p === "Configuración" ? null : (
                  <div key={p}>
                    {group && <small>{group}</small>}
                    <button
                      aria-current={page === p ? "page" : undefined}
                      onClick={() => go(p)}
                    >
                      {p}
                      {p === "Cobros" && (
                        <sup aria-hidden="true">
                          {db.payments.filter((a) => !a.paid).length}
                        </sup>
                      )}
                    </button>
                  </div>
                ),
              )}
            </nav>
            {admin && (
              <button
                className="settings"
                aria-current={page === "Configuración" ? "page" : undefined}
                onClick={() => go("Configuración")}
              >
                Configuración
              </button>
            )}
            <button className="person" onClick={() => open("Mi cuenta")}>
              <Avatar i={uid} />
              <span>
                {me.name}
                <small>{roles[role]}</small>
              </span>
              <ChevronsUpDown />
            </button>
          </aside>
          <div className="body">
            <header>
              <button
                aria-label="Menú"
                className="icon"
                onClick={() => setMenu(!menu)}
              >
                <PanelLeft />
              </button>
              <i />
              <span>Espacio de trabajo</span>
              <ChevronRight />
              <strong>{page}</strong>
              <div className="grow" />
              <SearchMenu key={page + uid} pages={items.map((a) => a[1])} />
              <ThemeButton />
              <button
                className="icon bell"
                aria-label="Notificaciones"
                onClick={() => open("Próximos pasos")}
              >
                <Bell />
                {count > 0 && <em />}
              </button>
              <button aria-label="Mi cuenta" onClick={() => open("Mi cuenta")}>
                <Avatar i={uid} />
              </button>
            </header>
            <main key={page} hidden={!!records.length}>
              <div
                className={
                  page === "Resumen"
                    ? "heading welcome"
                    : "heading section-heading"
                }
              >
                {page === "Resumen" && (
                  <img className="desk" src="/estudio.svg" alt="" />
                )}
                {page !== "Resumen" && <SectionArt page={page} />}
                <h1>{page === "Resumen" ? "Resumen general" : page}</h1>
                <div className="row">
                  {page === "Resumen" && admin && dateControl}
                  {role !== 2 && (actions[page] || page === "Resumen") && (
                    <button
                      className="primary"
                      onClick={() => open(actions[page] || "Crear nuevo")}
                    >
                      <Plus />
                      {actions[page] || "Nuevo"}
                      {page === "Resumen" && <ChevronDown size={15} />}
                    </button>
                  )}
                </div>
              </div>
              {page === "Resumen" ? (
                admin ? (
                  <Dashboard period={period} />
                ) : role === 1 ? (
                  <>
                    <Finance page="Comisiones" />
                    <h2>Mis oportunidades</h2>
                    <CRM clients={false} />
                  </>
                ) : (
                  <Projects />
                )
              ) : page === "CRM" || page === "Clientes" ? (
                <CRM clients={page === "Clientes"} />
              ) : page === "Proyectos" ? (
                <Projects />
              ) : page === "Infraestructura" ? (
                <CloudView />
              ) : ["Cobros", "Finanzas", "Comisiones"].includes(page) ? (
                <Finance page={page} />
              ) : (
                <Team page={page} />
              )}
            </main>
            {records.map(({ name, id }, index) => (
              <Context.Provider
                key={index + name + id}
                value={{
                  db,
                  uid,
                  update,
                  open,
                  close: back,
                  go,
                  id,
                  modal: name,
                  toast,
                }}
              >
                <main
                  className="record"
                  hidden={index !== records.length - 1}
                  aria-label={name}
                >
                  <button type="button" className="return" onClick={back}>
                    <ArrowLeft size={16} />
                    {index === 0
                      ? page === "CRM"
                        ? "Volver al CRM"
                        : "Volver a " + page
                      : records[index - 1].name.includes("proyecto")
                        ? "Volver al proyecto"
                        : records[index - 1].name.includes("oportunidad")
                          ? "Volver a la oportunidad"
                          : "Volver"}
                  </button>
                  {name.includes("proyecto") ? (
                    <ProjectForm />
                  ) : name.includes("cobro") ? (
                    <PaymentForm />
                  ) : name.includes("cliente") ||
                    name.includes("oportunidad") ? (
                    <CommercialForm />
                  ) : (
                    <Team page={name} />
                  )}
                </main>
              </Context.Provider>
            ))}
          </div>
        </div>
      )}
      <dialog
        aria-label={modal}
        ref={dialog}
        onCancel={close}
        onClick={(e) => {
          if (e.target === dialog.current) close();
        }}
      >
        <section key={modal}>
          <div className="between">
            <h2>{modal}</h2>
            <button className="icon" aria-label="Cerrar" onClick={close}>
              <X />
            </button>
          </div>
          {modal === "Acceso de demostración" || modal === "Mi cuenta" ? (
            <div className="stack">
              {!google && (
                <>
                  <p>
                    {modal === "Mi cuenta"
                      ? "Cambiar perfil de demostración"
                      : "Elegí un perfil ficticio para la demo. Las operaciones se guardan en este navegador."}
                  </p>
                  {db.users.map((u, i) => (
                    <button
                      key={i}
                      className="item"
                      aria-pressed={uid === i}
                      onClick={() => login(i)}
                    >
                      <Avatar i={i} />
                      {u.name}
                      <small>{roles[u.role]}</small>
                      {uid === i && <Check />}
                    </button>
                  ))}
                </>
              )}
              {me && (
                <button
                  className="btn"
                  onClick={() => {
                    login(-1);
                    if (google) signOut();
                  }}
                >
                  <LogOut />
                  Cerrar sesión
                </button>
              )}
            </div>
          ) : modal === "Crear nuevo" ? (
            create.map((a) => (
              <button key={a} className="item" onClick={() => open(a)}>
                <Plus />
                {a}
              </button>
            ))
          ) : modal === "Próximos pasos" ? (
            <Tasks />
          ) : null}
        </section>
        {msg && overlay && <div className="feedback">{msg}</div>}
      </dialog>
      {msg && !overlay && <div className="toast">{msg}</div>}
    </Context.Provider>
  );
}
