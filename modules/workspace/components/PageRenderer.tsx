import { CalendarDays, ChevronDown, Plus } from "lucide-react";
import type { ReactNode } from "react";
import { ROLE } from "../../auth";
import type { Role } from "../../auth";
import type { DialogId, PageId, RecordKind } from "../../shared";
import { SectionArt } from "../../shared";
import Dashboard from "../../dashboard";
import CRM from "../../crm";
import Projects, { CloudView } from "../../projects";
import { Commissions, FinanceOverview, Payments } from "../../finance";
import Team, {
  Marketing,
  McpAssistant,
  Resources,
  Settings,
} from "../../team";
import { PAGE_LABELS, RECORD_LABELS } from "../navigation";

type Props = {
  page: PageId;
  role: Role | undefined;
  admin: boolean;
  action: RecordKind | undefined;
  period: number;
  setPeriod: (period: number) => void;
  openRecord: (kind: RecordKind, id?: number) => void;
  openDialog: (dialogId: DialogId) => void;
};

export function PageRenderer({
  page,
  role,
  admin,
  action,
  period,
  setPeriod,
  openRecord,
  openDialog,
}: Props) {
  const isSummary = page === "summary";
  const pageLabel = PAGE_LABELS[page];
  const actionLabel = action ? RECORD_LABELS[action] : "Nuevo";

  // Control para seleccionar el período del Dashboard.
  const dateControl = (
    <div className="date">
      <CalendarDays />
      <select
        aria-label="Período"
        value={period}
        onChange={(event) => setPeriod(+event.target.value)}
      >
        <option value="0">Este mes</option>
        <option value="1">Últimos 7 días</option>
        <option value="2">Este año</option>
      </select>
      <ChevronDown />
    </div>
  );

  function renderPageContent(): ReactNode {
    if (isSummary) {
      if (admin) return <Dashboard period={period} />;
      if (role === ROLE.seller) {
        return (
          <>
            <Commissions />
            <h2>Mis oportunidades</h2>
            <CRM clients={false} />
          </>
        );
      }
      return <Projects />;
    }

    switch (page) {
      case "crm":
        return <CRM clients={false} />;
      case "clients":
        return <CRM clients={true} />;
      case "projects":
        return <Projects />;
      case "infrastructure":
        return <CloudView />;
      case "payments":
        return <Payments />;
      case "finance":
        return <FinanceOverview />;
      case "commissions":
        return <Commissions />;
      case "marketing":
        return <Marketing />;
      case "resources":
        return <Resources />;
      case "mcpAssistant":
        return <McpAssistant />;
      case "sellers":
        return <Team />;
      case "settings":
        return <Settings />;
    }
  }

  return (
    <>
      <div
        className={isSummary ? "heading welcome" : "heading section-heading"}
      >
        {isSummary ? (
          <img className="desk" src="/estudio.svg" alt="" />
        ) : (
          <SectionArt page={pageLabel} />
        )}

        <h1>{isSummary ? "Resumen general" : pageLabel}</h1>

        <div className="row">
          {isSummary && admin && dateControl}

          {role !== ROLE.developer && (action || isSummary) && (
            <button
              className="primary"
              onClick={() =>
                action ? openRecord(action) : openDialog("createNew")
              }
            >
              <Plus />
              {actionLabel}
              {isSummary && <ChevronDown size={15} />}
            </button>
          )}
        </div>
      </div>

      {renderPageContent()}
    </>
  );
}
