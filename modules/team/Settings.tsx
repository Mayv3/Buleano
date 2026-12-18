import { useApp } from "../shared";
import { TeamMembers } from "./TeamMembers";

export function Settings() {
  const { db, update, resetDemo, go } = useApp();

  return (
    <>
      <TeamMembers isSettings />
      <div className="card stack">
        <h2>Avisos de cobranza · Simulación</h2>
        <select
          value={db.reminders}
          onChange={(event) =>
            update((draft) => {
              draft.reminders = event.target.value;
            })
          }
        >
          <option>Telegram</option>
          <option>Correo</option>
        </select>
        <button
          className="btn"
          onClick={() => {
            if (
              confirm(
                "¿Restablecer la demo y descartar los cambios locales?",
              )
            ) {
              resetDemo();
              go("summary");
            }
          }}
        >
          Restablecer demo
        </button>
      </div>
    </>
  );
}
