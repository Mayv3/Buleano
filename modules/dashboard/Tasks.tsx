import { Empty, date, fmt, money, today, useApp } from "../shared";
import type { RecordKind } from "../shared";
import type { WorkspaceData } from "../workspace";
import { isAdmin } from "../auth";
import { canAccessClient, canApproveSale, LEAD_STAGE } from "../crm";
import { DOMAIN_RENEWAL_KEY } from "../projects";

export type TaskItem = {
  title: string;
  sub: string;
  due: string;
  kind: RecordKind;
  i: number;
  priority: number;
};

export function tasks(d: WorkspaceData, uid: number): TaskItem[] {
  const actor = { uid, role: d.users[uid].role };
  const list: TaskItem[] = d.payments.flatMap((payment, index) =>
    !payment.paid && isAdmin(actor)
      ? [
          {
            title: "Cobrar " + payment.label.toLowerCase(),
            sub:
              d.clients[d.projects[payment.project].client].name +
              " · " +
              money(payment.amount),
            due: payment.due,
            kind: "paymentDetails" as const,
            i: index,
            priority: payment.due < today ? 4 : 3,
          },
        ]
      : [],
  );

  d.leads.forEach((lead, index) => {
    if (
      lead.stage === LEAD_STAGE.won ||
      !canAccessClient(actor, d.clients[lead.client])
    ) {
      return;
    }
    const approve = canApproveSale(actor, lead.stage);
    if (lead.next || approve) {
      list.push({
        title: approve ? "Aprobar presupuesto" : "Seguimiento comercial",
        sub: d.clients[lead.client].name,
        due: approve ? today : lead.next,
        kind: "editOpportunity",
        i: index,
        priority: approve ? 0 : 1,
      });
    }
  });

  if (isAdmin(actor) && !d.done.includes(DOMAIN_RENEWAL_KEY)) {
    list.unshift({
      title: "Renovar dominio",
      sub: "estudionorte.com",
      due: date(16),
      kind: "projectDetails",
      i: 0,
      priority: 2,
    });
  }

  return list.sort((first, second) => first.due.localeCompare(second.due));
}

function getDueLabel(due: string) {
  if (due < today) return "Vencido";
  if (due === today) return "Hoy";
  if (due === date(16)) return "Mañana";
  return fmt(due);
}

export function Tasks({ short = false }: { short?: boolean }) {
  const { db, uid, openRecord } = useApp();
  const list = tasks(db, uid);
  const firstIndexOfPriority = (priority: number) =>
    list.findIndex((candidate) => candidate.priority === priority);
  const onePerPriority = list.filter(
    (task, index) => firstIndexOfPriority(task.priority) === index,
  );
  const remaining = list.filter(
    (task, index) => firstIndexOfPriority(task.priority) !== index,
  );
  const shown = short
    ? onePerPriority
        .concat(remaining)
        .slice(0, 5)
        .sort((first, second) => first.due.localeCompare(second.due))
    : list;

  return (
    <>
      {!list.length && <Empty />}
      {shown.map(({ title, sub, due, kind, i }) => (
        <button
          className="task"
          key={kind + i}
          onClick={() => openRecord(kind, i)}
        >
          <span className="grow">
            {title}
            <small>{sub}</small>
          </span>
          <span className={"due d" + Math.sign(due.localeCompare(today))}>
            {getDueLabel(due)}
          </span>
        </button>
      ))}
    </>
  );
}
