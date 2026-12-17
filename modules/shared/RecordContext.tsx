import { createContext, useContext, type ReactNode } from "react";

type RecordContextValue = {
  id: number;
  modal: string;
  close: () => void;
};

const RecordContext = createContext<RecordContextValue | null>(null);

export function RecordProvider({
  id,
  modal,
  close,
  children,
}: RecordContextValue & { children: ReactNode }) {
  return (
    <RecordContext.Provider value={{ id, modal, close }}>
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
