import type { RefObject } from "react";
import { Check, LogOut, Plus, X } from "lucide-react";
import type { GoogleUser, User } from "../../auth";
import { roles } from "../../auth";
import { Avatar } from "../../shared";
import type { DialogId, RecordKind } from "../../shared";
import { Tasks } from "../../dashboard";
import type { WorkspaceData } from "../contracts/workspace-data";
import { RECORD_LABELS } from "../navigation";

type Props = {
  dialogRef: RefObject<HTMLDialogElement | null>;
  dialog: DialogId | null;
  dialogTitle: string;
  closeDialog: () => void;
  msg: string;
  db: WorkspaceData;
  uid: number;
  google: GoogleUser | null;
  me: User | undefined;
  login: (id: number) => void;
  logout: () => void;
  openRecord: (kind: RecordKind, id?: number) => void;
  create: RecordKind[];
};

export function WorkspaceDialogs({
  dialogRef,
  dialog,
  dialogTitle,
  closeDialog,
  msg,
  db,
  uid,
  google,
  me,
  login,
  logout,
  openRecord,
  create,
}: Props) {
  const overlay = dialog !== null && dialog !== "register";
  const isProfileModal = dialog === "account" || dialog === "demoAccess";
  const isCreateModal = dialog === "createNew";
  const isNextStepsModal = dialog === "nextSteps";
  const profileDescription =
    dialog === "account"
      ? "Cambiar perfil de demostración"
      : "Elegí un perfil ficticio para la demo. Las operaciones se guardan en este navegador.";

  return (
    <>
      <dialog
        aria-label={dialogTitle}
        ref={dialogRef}
        onCancel={closeDialog}
        onClick={(event) => {
          if (event.target === dialogRef.current) closeDialog();
        }}
      >
        <section key={dialog ?? "closed"}>
          <div className="between">
            <h2>{dialogTitle}</h2>
            <button
              className="icon"
              aria-label="Cerrar"
              onClick={closeDialog}
            >
              <X />
            </button>
          </div>

          {isProfileModal && (
            <div className="stack">
              {!google && (
                <>
                  <p>{profileDescription}</p>
                  {db.users.map((user, index) => (
                    <button
                      key={index}
                      className="item"
                      aria-pressed={uid === index}
                      onClick={() => login(index)}
                    >
                      <Avatar i={index} />
                      {user.name}
                      <small>{roles[user.role]}</small>
                      {uid === index && <Check />}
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
            create.map((kind) => (
              <button
                key={kind}
                className="item"
                onClick={() => openRecord(kind)}
              >
                <Plus />
                {RECORD_LABELS[kind]}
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
