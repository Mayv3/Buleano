import { ROLE, roles } from "../auth";
import { LEAD_STAGE } from "../crm";
import { commissionFor } from "../finance";
import {
  Avatar,
  money,
  total,
  useApp,
} from "../shared";

export function TeamMembers({ isSettings }: { isSettings: boolean }) {
  const { db, openRecord } = useApp();

  return (
    <div className="card stack">
      <h2>{isSettings ? "Usuarios y roles" : "Equipo comercial"}</h2>
      {db.users.map((user, index) => {
        const rows = db.payments.filter(
          (payment) =>
            payment.paid &&
            db.projects[payment.project].seller === index,
        );
        if (!isSettings && user.role !== ROLE.seller) {
          return null;
        }
        const leadCount = db.leads.filter(
          (lead) =>
            db.clients[lead.client].seller === index &&
            lead.stage !== LEAD_STAGE.won,
        ).length;
        const collected = total(rows);
        const detail = isSettings
          ? roles[user.role]
          : leadCount +
            " leads · " +
            money(collected) +
            " cobrado · " +
            money(commissionFor(collected)) +
            " comisión";
        return (
          <button
            className="item wrap"
            key={index}
            onClick={() => openRecord("editUser", index)}
          >
            <Avatar i={index} />
            <strong>{user.name}</strong>
            <small>{detail}</small>
          </button>
        );
      })}
    </div>
  );
}
