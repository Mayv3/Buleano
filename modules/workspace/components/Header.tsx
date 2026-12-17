import { Bell, ChevronRight, PanelLeft } from "lucide-react";
import { Avatar } from "../../shared/ui";
import { ThemeButton } from "../../shared/Theme";
import SearchMenu from "../../shared/SearchMenu";

type Props = {
  page: string;
  pages: string[];
  uid: number;
  count: number;
  menu: boolean;
  setMenu: (open: boolean) => void;
  open: (name: string) => void;
};

export function Header({
  page,
  pages,
  uid,
  count,
  menu,
  setMenu,
  open,
}: Props) {
  return (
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
      <SearchMenu key={page + uid} pages={pages} />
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
  );
}
