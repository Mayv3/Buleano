import type { ReactNode } from "react";
import { useRecord } from "./RecordContext";
import SectionArt from "./SectionArt";

export function RecordLayout({
  art,
  title,
  children,
  context,
}: {
  art: string;
  title?: string;
  children: ReactNode;
  context: ReactNode;
}) {
  const { defaultTitle } = useRecord();
  return (
    <div className="record-body">
      <div className="record-fields">
        <h1 tabIndex={-1}>{title || defaultTitle}</h1>
        {children}
      </div>
      <section className="record-summary">
        <SectionArt page={art} />
        {context}
      </section>
    </div>
  );
}

export function Actions({ children }: { children: ReactNode }) {
  const { close } = useRecord();
  return (
    <footer className="record-actions">
      {children}
      <button className="cancel" type="button" onClick={close}>
        Cancelar
      </button>
    </footer>
  );
}

export function SummaryLine({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="summary-line">
      <span>{label}</span>
      <strong>{children}</strong>
    </div>
  );
}
