import { ChevronsUpDown } from "lucide-react";
import { Avatar, Brand } from "../../shared/ui";

type NavItem = readonly [string, string, string];

type Props = {
  items: readonly NavItem[];
  page: string;
  unpaidCount: number;
  uid: number;
  userName: string;
  roleLabel: string;
  admin: boolean;
  go: (page: string) => void;
  open: (name: string) => void;
};

export function Sidebar({
  items,
  page,
  unpaidCount,
  uid,
  userName,
  roleLabel,
  admin,
  go,
  open,
}: Props) {
  return (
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
                {p === "Cobros" && <sup aria-hidden="true">{unpaidCount}</sup>}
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
          {userName}
          <small>{roleLabel}</small>
        </span>
        <ChevronsUpDown />
      </button>
    </aside>
  );
}
