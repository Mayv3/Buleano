import { ChevronsUpDown } from "lucide-react";
import { Avatar, Brand } from "../../shared";
import type { DialogId, PageId } from "../../shared";
import type { NavItem } from "../navigation";
import { PAGE_LABELS } from "../navigation";

type Props = {
  items: readonly NavItem[];
  page: PageId;
  unpaidCount: number;
  uid: number;
  userName: string;
  roleLabel: string;
  admin: boolean;
  go: (page: PageId) => void;
  openDialog: (dialogId: DialogId) => void;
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
  openDialog,
}: Props) {
  return (
    <aside>
      <Brand />
      <nav>
        {items.map((item) =>
          item.page === "settings" ? null : (
            <div key={item.page}>
              {item.group && <small>{item.group}</small>}
              <button
                aria-current={page === item.page ? "page" : undefined}
                onClick={() => go(item.page)}
              >
                {item.label}
                {item.page === "payments" && (
                  <sup aria-hidden="true">{unpaidCount}</sup>
                )}
              </button>
            </div>
          ),
        )}
      </nav>
      {admin && (
        <button
          className="settings"
          aria-current={page === "settings" ? "page" : undefined}
          onClick={() => go("settings")}
        >
          {PAGE_LABELS.settings}
        </button>
      )}
      <button
        className="person"
        onClick={() => openDialog("account")}
      >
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
