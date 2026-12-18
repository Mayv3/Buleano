import { isAdmin } from "../auth";
import { money, useApp } from "../shared";
import { infraCost } from "./domain";
import { DOMAIN_RENEWAL_KEY } from "./types";

const OUTAGE_PROJECT_INDEX = 6;
const INACTIVE_PROJECT_INDEX = 2;
const RENEWAL_PROJECT_INDEX = 0;

export function Tech({ index }: { index: number }) {
  const { db, uid, role } = useApp();
  const actor = { uid, role };
  const project = db.projects[index];
  const domain =
    db.clients[project.client].name.toLowerCase().replace(/[^a-z0-9]/g, "") +
    (index % 3 ? ".buleano.com" : ".com");
  let status = "activa";
  if (index === OUTAGE_PROJECT_INDEX) status = "caída";
  if (index === INACTIVE_PROJECT_INDEX) status = "inactiva";
  const hostingStatus =
    index === OUTAGE_PROJECT_INDEX ? "sin conexión" : "activa";
  let renewalLabel = "Subdominio gratuito";
  if (index % 3 === 0) {
    let renewalDate = "20 ago 2027";
    if (index === RENEWAL_PROJECT_INDEX) {
      renewalDate = db.done.includes(DOMAIN_RENEWAL_KEY)
        ? "16 dic 2027"
        : "16 dic 2026";
    }
    renewalLabel = "Renovación anual · " + renewalDate;
  }
  return (
    <div className="inset stack">
      <strong className="row">{domain}</strong>
      <span>
        Web {status} · D1 {hostingStatus}
      </span>
      <span>DNS · Hosting · {1 + (index % 4)} Workers</span>
      <span>
        hola@{domain} · Routing activo · {index * 51 + 84} envíos
      </span>
      <span>{renewalLabel}</span>
      {isAdmin(actor) && <strong>{money(infraCost(index))} / mes</strong>}
    </div>
  );
}
