import { createContext, useContext } from "react";
import { ArrowRight } from "lucide-react";
import { DB, initial } from "./data";
export const Context = createContext({
  db: initial,
  update: (change: (db: DB) => void, msg?: string) => {},
  uid: 0,
  go: (page: string) => {},
  open: (modal: string, id?: number) => {},
  close: () => {},
  toast: (msg: string) => {},
  id: -1,
  modal: "",
});
export function useApp() {
  const a = useContext(Context);
  const role = a.db.users[a.uid].role;
  return { ...a, role, admin: role === 0 };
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
export function Logo({ i }: { i: number }) {
  const { db } = useApp();
  const name = db.clients[i]?.name ?? "";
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
export function LinkTo({ page }: { page: string }) {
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
      {list.map((x, i) => (
        <option key={i} value={i}>
          {x}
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
