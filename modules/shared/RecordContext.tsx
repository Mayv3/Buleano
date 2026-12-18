import { createContext, useContext, type ReactNode } from "react";
import type { RecordKind } from "./navigation";

type RecordContextValue = {
  id: number;
  kind: RecordKind;
  defaultTitle: string;
  close: () => void;
};

const RecordContext = createContext<RecordContextValue | null>(null);

export function RecordProvider({
  id,
  kind,
  defaultTitle,
  close,
  children,
}: RecordContextValue & { children: ReactNode }) {
  return (
    <RecordContext.Provider value={{ id, kind, defaultTitle, close }}>
      {children}
    </RecordContext.Provider>
  );
}

export function useRecord() {
  const value = useContext(RecordContext);

  if (!value) {
    throw new Error("useRecord debe usarse dentro de RecordProvider");
  }

  return value;
}
