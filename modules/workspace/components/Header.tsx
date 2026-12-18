import { Bell, ChevronRight, PanelLeft } from "lucide-react";
import { Avatar, ThemeButton, useApp } from "../../shared";
import type { DialogId, PageId } from "../../shared";
import { SearchMenu, type PageOption } from "../../search";
import { canAccessClient, stages } from "../../crm";
import { canViewProject } from "../../projects";
import { PAGE_LABELS } from "../navigation";

type Props = {
  page: PageId;
  pages: PageOption[];
  uid: number;
  count: number;
  menu: boolean;
  setMenu: (open: boolean) => void;
  openDialog: (dialogId: DialogId) => void;
};

export function Header({
  page,
  pages,
  uid,
  count,
  menu,
  setMenu,
  openDialog,
}: Props) {
  const { db, uid: currentUid, role } = useApp();
  const actor = { uid: currentUid, role };

  function handleClientAccess(index: number) {
    const client = db.clients[index];
    return !!client && canAccessClient(actor, client);
  }

  function handleProjectAccess(index: number) {
    const project = db.projects[index];
    return !!project && canViewProject(actor, project);
  }

  return (
    <header>
      <button aria-label="Menú" className="icon" onClick={() => setMenu(!menu)}>
        <PanelLeft />
      </button>
      <i />
      <span>Espacio de trabajo</span>
      <ChevronRight />
      <strong>{PAGE_LABELS[page]}</strong>
      <div className="grow" />
      <SearchMenu
        key={page + uid}
        pages={pages}
        leadStages={stages}
        canAccessClient={handleClientAccess}
        canAccessProject={handleProjectAccess}
      />
      <ThemeButton />
      <button
        className="icon bell"
        aria-label="Notificaciones"
        onClick={() => openDialog("nextSteps")}
      >
        <Bell />
        {count > 0 && <em />}
      </button>
      <button aria-label="Mi cuenta" onClick={() => openDialog("account")}>
        <Avatar i={uid} />
      </button>
    </header>
  );
}
