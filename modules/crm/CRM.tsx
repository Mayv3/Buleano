import { useState } from "react";
import {
  Avatar,
  Empty,
  Logo,
  useApp,
  Wa,
  fmt,
  money,
  total,
} from "../shared";
import { SearchMenu, normalize } from "../search";
import { LEAD_STAGE, stages } from "./types";

type CrmView = "board" | "list";

const VIEW_OPTIONS: { id: CrmView; label: string }[] = [
  { id: "board", label: "Tablero" },
  { id: "list", label: "Lista" },
];

export default function CRM({ clients }: { clients: boolean }) {
  const { db, admin, uid, openRecord, update, toast } = useApp();
  const [query, setQuery] = useState("");
  const [view, setView] = useState<CrmView>("board");
  const [visibleStage, setVisibleStage] = useState<number>(LEAD_STAGE.new);
  const [dragTarget, setDragTarget] = useState(-1);

  const allowed = (index: number) =>
    admin || db.clients[index].seller === uid;

  const matches = (index: number, extra = "", term = query) => {
    const client = db.clients[index];
    return (
      allowed(index) &&
      normalize(
        [client.name, extra, client.need, client.phone, client.source].join(
          " ",
        ),
      ).includes(normalize(term))
    );
  };

  const visible = db.clients
    .map((client, index) => ({ ...client, i: index }))
    .filter((client) => matches(client.i));

  const leads = db.leads
    .map((lead, index) => ({ ...lead, i: index }))
    .filter((lead) => matches(lead.client, stages[lead.stage]));

  const pipeline = leads.filter((lead) => lead.stage !== LEAD_STAGE.won);

  const groups = stages.map((name, index) => ({
    name,
    rows: leads.filter((lead) => lead.stage === index),
  }));

  function handleDrop(raw: string, stageIndex: number) {
    setDragTarget(-1);
    const leadIndex = Number(raw);
    const lead = db.leads[leadIndex];
    if (
      !raw ||
      !lead ||
      !allowed(lead.client) ||
      lead.stage === LEAD_STAGE.won ||
      lead.stage === stageIndex
    ) {
      return;
    }
    if (stageIndex === LEAD_STAGE.won) {
      if (lead.stage === LEAD_STAGE.approval) {
        openRecord("editOpportunity", leadIndex);
      } else {
        toast("Pasá la oportunidad a Por aprobar para validar la venta.");
      }
      return;
    }
    update(
      (draft) => {
        draft.leads[leadIndex].stage = stageIndex;
      },
      "Oportunidad en " + stages[stageIndex],
    );
  }

  return (
    <>
      <div className="crm-tools">
        <SearchMenu
          clients={clients}
          filter={query}
          onFilter={(term) => {
            setQuery(term);
            if (!clients && term) {
              const first = db.leads.find((lead) =>
                matches(lead.client, stages[lead.stage], term),
              );
              if (first) setVisibleStage(first.stage);
            }
          }}
          leadStages={stages}
        />
        {!clients && (
          <div
            className="views"
            role="group"
            aria-label="Vista de oportunidades"
          >
            {VIEW_OPTIONS.map((option) => (
              <button
                key={option.id}
                aria-pressed={option.id === view}
                onClick={() => setView(option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}
        <Wa msg="Hola, necesito una cotización para un proyecto." />
      </div>
      {clients ? (
        <div className="directory">
          {visible.map((client) => (
            <button
              key={client.i}
              className="client-row"
              onClick={() => openRecord("clientDetails", client.i)}
            >
              <strong className="row">
                <Logo i={client.i} name={client.name} />
                {client.name}
              </strong>
              <span>{client.need}</span>
              <span>{client.source}</span>
              <span>+{client.phone}</span>
            </button>
          ))}
          {!visible.length && <Empty />}
        </div>
      ) : (
        <div className="pipeline">
          <div className="pipeline-summary">
            <h2>Embudo de ventas</h2>
            <span>
              {pipeline.length} abiertas ·{" "}
              <strong>{money(total(pipeline))}</strong>
            </span>
          </div>
          {view === "board" && (
            <div className="stage-pick">
              <button
                aria-label="Etapa anterior"
                disabled={!visibleStage}
                onClick={() => setVisibleStage(visibleStage - 1)}
              >
                ←
              </button>
              <select
                aria-label="Etapa visible"
                value={visibleStage}
                onChange={(event) =>
                  setVisibleStage(+event.target.value)
                }
              >
                {groups.map(({ name, rows }, index) => (
                  <option key={name} value={index}>
                    {name} ({rows.length})
                  </option>
                ))}
              </select>
              <button
                aria-label="Etapa siguiente"
                disabled={visibleStage === LEAD_STAGE.won}
                onClick={() => setVisibleStage(visibleStage + 1)}
              >
                →
              </button>
            </div>
          )}
          {!leads.length && query ? (
            <Empty />
          ) : (
            <div className={view === "board" ? "board" : "lead-list"}>
              {groups.map(({ name, rows }, stageIndex) => (
                <section
                  key={name}
                  className={
                    (stageIndex === visibleStage ? "current " : "") +
                    (dragTarget === stageIndex ? "dropping" : "")
                  }
                  onDragOver={(event) => {
                    event.preventDefault();
                    setDragTarget(stageIndex);
                  }}
                  onDragLeave={(event) => {
                    if (
                      !event.currentTarget.contains(
                        event.relatedTarget as Node,
                      )
                    ) {
                      setDragTarget(-1);
                    }
                  }}
                  onDrop={(event) => {
                    event.preventDefault();
                    handleDrop(
                      event.dataTransfer.getData("lead"),
                      stageIndex,
                    );
                  }}
                >
                  <div className="stage-heading">
                    <h3>
                      {name}
                      <span>{rows.length}</span>
                    </h3>
                    <small>{money(total(rows))}</small>
                  </div>
                  {rows.map((lead) => {
                    const client = db.clients[lead.client];
                    const seller = db.users[client.seller];
                    const won = stageIndex === LEAD_STAGE.won;
                    let nextLabel = lead.next ? fmt(lead.next) : "Sin fecha";
                    if (won) nextLabel = "Aprobada";
                    return (
                      <button
                        key={lead.i}
                        className="lead"
                        draggable={!won}
                        onDragStart={(event) => {
                          event.dataTransfer.setData(
                            "lead",
                            String(lead.i),
                          );
                          event.dataTransfer.effectAllowed = "move";
                        }}
                        onDragEnd={() => setDragTarget(-1)}
                        onClick={() =>
                          openRecord("editOpportunity", lead.i)
                        }
                      >
                        <strong>{client.name}</strong>
                        <small>{client.need}</small>
                        <span className="quote">{money(lead.amount)}</span>
                        <div className="lead-foot">
                          <span title={seller.name}>
                            <Avatar i={client.seller} />
                          </span>
                          <span>{nextLabel}</span>
                        </div>
                      </button>
                    );
                  })}
                  {!rows.length && (
                    <p className="no-leads">
                      {stageIndex === LEAD_STAGE.won
                        ? "Sin ventas"
                        : "Sin oportunidades"}
                    </p>
                  )}
                </section>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
