import { useState } from "react";
import { LEAD_STAGE, OPEN_STAGES } from "../crm";
import { states } from "../projects";
import { Choice, Field, today, useApp } from "../shared";

export function McpAssistant() {
  const { db, update, go } = useApp();
  const [index, setIndex] = useState(0);
  const [type, setType] = useState(0);

  return (
    <form
      className="card"
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        update(
          (draft) => {
            const item = type
              ? draft.projects[index]
              : draft.leads[index];
            if (type) {
              draft.projects[index].state = Number(
                form.get("stage"),
              );
            } else {
              draft.leads[index].stage = Number(form.get("stage"));
              draft.leads[index].next = String(form.get("next"));
            }
            draft.clients[item.client].notes.unshift(
              "Claude · " + String(form.get("note")),
            );
          },
          "Simulación aplicada",
        );
        go(type ? "projects" : "crm");
      }}
    >
      <h2>Claude · Simular actualización por MCP</h2>
      <p>
        Revisá los datos propuestos. La captura queda en tu equipo y no se
        analiza.
      </p>
      <input type="file" accept="image/*" />
      <Choice
        list={["Seguimiento comercial", "Estado de proyecto"]}
        value={type}
        set={(nextType) => {
          setType(nextType);
          setIndex(0);
        }}
      />
      <select
        value={index}
        onChange={(event) => setIndex(+event.target.value)}
      >
        {(type ? db.projects : db.leads).map((item, itemIndex) => (
          <option key={itemIndex} value={itemIndex}>
            {db.clients[item.client].name}
          </option>
        ))}
      </select>
      <select name="stage" key={type} defaultValue="1">
        {(type ? states : OPEN_STAGES).map((stage, stageIndex) => (
          <option value={stageIndex} key={stageIndex}>
            {stage}
          </option>
        ))}
      </select>
      {!type && (
        <Field label="Próximo contacto">
          <input name="next" type="date" defaultValue={today} />
        </Field>
      )}
      <textarea
        name="note"
        required
        defaultValue="Reunión confirmada para revisar la propuesta."
      />
      <button
        className="primary"
        disabled={!type && db.leads[index].stage === LEAD_STAGE.won}
      >
        Aplicar cambios
      </button>
    </form>
  );
}
