import { ArrowLeft } from "lucide-react";
import type { PageId } from "../../shared";
import {
  RecordProvider,
  useRecord,
} from "../../shared";
import { ClientForm, OpportunityForm } from "../../crm";
import { ProjectForm } from "../../projects";
import { PaymentForm } from "../../finance";
import { UserForm } from "../../team";
import {
  PAGE_LABELS,
  RECORD_LABELS,
  type RecordEntry,
} from "../navigation";

type Props = {
  records: RecordEntry[];
  page: PageId;
  back: () => void;
};

function getReturnLabel(records: RecordEntry[], index: number, page: PageId) {
  if (index === 0) {
    return page === "crm"
      ? "Volver al CRM"
      : "Volver a " + PAGE_LABELS[page];
  }

  const previous = records[index - 1];
  if (
    previous.kind === "newProject" ||
    previous.kind === "projectDetails"
  ) {
    return "Volver al proyecto";
  }
  if (
    previous.kind === "newOpportunity" ||
    previous.kind === "editOpportunity"
  ) {
    return "Volver a la oportunidad";
  }
  return "Volver";
}

function RecordForm({ kind }: { kind: RecordEntry["kind"] }) {
  switch (kind) {
    case "newClient":
    case "clientDetails":
      return <ClientForm />;
    case "newOpportunity":
    case "editOpportunity":
      return <OpportunityForm />;
    case "newProject":
    case "projectDetails":
      return <ProjectForm />;
    case "newPayment":
    case "paymentDetails":
      return <PaymentForm />;
    case "newSeller":
    case "editUser":
    case "newUser":
      return <UserForm />;
  }
}

function RecordView({
  record,
  index,
  records,
  page,
}: {
  record: RecordEntry;
  index: number;
  records: RecordEntry[];
  page: PageId;
}) {
  const { close } = useRecord();
  const label = RECORD_LABELS[record.kind];

  return (
    <main
      className="record"
      hidden={index !== records.length - 1}
      aria-label={label}
    >
      <button type="button" className="return" onClick={close}>
        <ArrowLeft size={16} />
        {getReturnLabel(records, index, page)}
      </button>
      <RecordForm kind={record.kind} />
    </main>
  );
}

export function RecordStack({ records, page, back }: Props) {
  return (
    <>
      {records.map((record, index) => (
        <RecordProvider
          key={`${record.kind}-${record.id}-${index}`}
          id={record.id}
          kind={record.kind}
          defaultTitle={RECORD_LABELS[record.kind]}
          close={back}
        >
          <RecordView
            record={record}
            index={index}
            records={records}
            page={page}
          />
        </RecordProvider>
      ))}
    </>
  );
}
