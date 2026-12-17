import type { RefObject } from "react";
import { Check, LogOut, Plus, X } from "lucide-react";
import type { GoogleUser } from "../../auth";
import { roles, type DB } from "../../shared/data";
import { Avatar } from "../../shared/ui";
import { Tasks } from "../../dashboard/Dashboard";

type Props = {
  dialog: RefObject<HTMLDialogElement | null>;
  modal: string;
  overlay: string;
  close: () => void;
  msg: string;
  db: DB;
  uid: number;
  google: GoogleUser | null;
  me: DB["users"][number] | undefined;
  login: (id: number) => void;
  logout: () => void;
  open: (name: string) => void;
  create: string[];
};

export function WorkspaceDialogs({
  dialog,
  modal,
  overlay,
  close,
  msg,
  db,
  uid,
  google,
  me,
  login,
  logout,
  open,
  create,
}: Props) {
  const isProfileModal =
    modal === "Acceso de demostración" || modal === "Mi cuenta";
  const isCreateModal = modal === "Crear nuevo";
  const isNextStepsModal = modal === "Próximos pasos";
  const profileDescription =
    modal === "Mi cuenta"
      ? "Cambiar perfil de demostración"
      : "Elegí un perfil ficticio para la demo. Las operaciones se guardan en este navegador.";

  return (
    <>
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

          {isProfileModal && (
            <div className="stack">
              {!google && (
                <>
                  <p>{profileDescription}</p>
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
                <button className="btn" onClick={logout}>
                  <LogOut />
                  Cerrar sesión
                </button>
              )}
            </div>
          )}

          {isCreateModal &&
            create.map((a) => (
              <button key={a} className="item" onClick={() => open(a)}>
                <Plus />
                {a}
              </button>
            ))}

          {isNextStepsModal && <Tasks />}
        </section>
        {msg && overlay && <div className="feedback">{msg}</div>}
      </dialog>
      {msg && !overlay && <div className="toast">{msg}</div>}
    </>
  );
}
