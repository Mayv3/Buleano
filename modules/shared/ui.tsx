import { createContext, useContext } from "react";
import { ArrowRight } from "lucide-react";
import { ROLE } from "../auth";
import type { WorkspaceData } from "../workspace";
import type { DialogId, PageId, RecordKind } from "./navigation";

export type AppContextValue = {
  db: WorkspaceData;
  update: (change: (db: WorkspaceData) => void, message?: string) => void;
  uid: number;
  go: (page: PageId) => void;
  openRecord: (kind: RecordKind, id?: number) => void;
  openDialog: (dialogId: DialogId) => void;
  toast: (message: string) => void;
  resetDemo: () => void;
};

const Context = createContext<AppContextValue | null>(null);

export function useApp() {
  const app = useContext(Context);
  if (!app) {
    throw new Error("useApp debe usarse dentro de Context.Provider");
  }
  const user = app.db.users[app.uid];
  if (!user) {
    throw new Error("No hay un usuario activo en el contexto de la aplicación");
  }
  return { ...app, role: user.role, admin: user.role === ROLE.admin };
}

export function Brand() {
  return (
    <div className="brand">
      <img src="/icon.svg" alt="" />
      <img src="/word.svg" alt="Buleano" />
    </div>
  );
}

export function Avatar({ i }: { i: number }) {
  return <img className="avatar" src={"/" + (i % 6) + ".jpg"} alt="" />;
}

export function Logo({ i, name = "" }: { i: number; name?: string }) {
  return (
    <span
      className="logo"
      style={{
        background: [
          "#191c25",
          "#389567",
          "#ff713c",
          "#7151eb",
          "#95674c",
          "#387ef0",
          "#ed518b",
        ][i % 7],
      }}
    >
      {name
        .split(/\s+/)
        .slice(0, 2)
        .map((word) => word[0])
        .join("")
        .toUpperCase()}
    </span>
  );
}

export function LinkTo({ page }: { page: PageId }) {
  const { go } = useApp();
  return (
    <button className="link" onClick={() => go(page)}>
      Ver todos <ArrowRight size={15} />
    </button>
  );
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label>
      {label}
      {children}
    </label>
  );
}

export function Choice({
  list,
  value,
  set,
}: {
  list: string[];
  value: number;
  set: (n: number) => void;
}) {
  return (
    <select value={value} onChange={(e) => set(+e.target.value)}>
      {list.map((option, index) => (
        <option key={index} value={index}>
          {option}
        </option>
      ))}
    </select>
  );
}

export function Empty() {
  return <p className="empty">Sin registros para mostrar</p>;
}

export function Wa({
  phone = "5491154683595",
  msg,
}: {
  phone?: string;
  msg: string;
}) {
  return (
    <a
      className="btn"
      target="_blank"
      rel="noopener noreferrer"
      href={
        "https://wa.me/" +
        phone.replace(/\D/g, "") +
        "?text=" +
        encodeURIComponent(msg)
      }
    >
      WhatsApp ↗
    </a>
  );
}

export { Context };
