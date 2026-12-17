import { ArrowLeft } from "lucide-react";
import type { DB } from "../../shared/data";
import { Context } from "../../shared/ui";
import { CommercialForm } from "../../crm/CRM";
import { ProjectForm } from "../../projects/Projects";
import { PaymentForm } from "../../finance/Finance";
import Team from "../../team/Team";

type RecordEntry = { name: string; id: number; scroll: number };

type Props = {
  records: RecordEntry[];
  page: string;
  db: DB;
  uid: number;
  update: (change: (db: DB) => void, message?: string) => void;
  open: (name: string, id?: number) => void;
  back: () => void;
  go: (page: string) => void;
  toast: (message: string) => void;
};

function getReturnLabel(records: RecordEntry[], index: number, page: string) {
  if (index === 0) {
    return page === "CRM" ? "Volver al CRM" : "Volver a " + page;
  }

  const previousName = records[index - 1].name;

  if (previousName.includes("proyecto")) return "Volver al proyecto";
  if (previousName.includes("oportunidad"))
    return "Volver a la oportunidad";

  return "Volver";
}

function RecordForm({ name }: { name: string }) {
  if (name.includes("proyecto")) return <ProjectForm />;
  if (name.includes("cobro")) return <PaymentForm />;
  if (name.includes("cliente") || name.includes("oportunidad")) {
    return <CommercialForm />;
  }

  return <Team page={name} />;
}

export function RecordStack({
  records,
  page,
  db,
  uid,
  update,
  open,
  back,
  go,
  toast,
}: Props) {
  return (
    <>
      {records.map(({ name, id }, index) => (
        <Context.Provider
          key={index + name + id}
          value={{
            db,
            uid,
            update,
            open,
            close: back,
            go,
            id,
            modal: name,
            toast,
          }}
        >
          <main
            className="record"
            hidden={index !== records.length - 1}
            aria-label={name}
          >
            <button type="button" className="return" onClick={back}>
              <ArrowLeft size={16} />
              {getReturnLabel(records, index, page)}
            </button>
            <RecordForm name={name} />
          </main>
        </Context.Provider>
      ))}
    </>
  );
}
