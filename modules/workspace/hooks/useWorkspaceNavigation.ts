"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

const modalNames = [
  "Registro gratuito",
  "Mi cuenta",
  "Acceso de demostración",
  "Crear nuevo",
  "Próximos pasos",
];

export function useWorkspaceNavigation() {
  const [page, setPage] = useState("Resumen");
  const [modal, setModal] = useState("");
  const [records, setRecords] = useState<
    { name: string; id: number; scroll: number }[]
  >([]);
  const [menu, setMenu] = useState(false);
  const overlay = modal === "Registro gratuito" ? "" : modal;
  const returnY = useRef<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  function open(name: string, i = -1) {
    setMenu(false);
    if (modalNames.includes(name)) {
      setModal(name);
      return;
    }
    setModal("");
    const entry = { name, id: i, scroll: window.scrollY };
    const replace =
      name === "Detalle del proyecto" &&
      ["Nueva oportunidad", "Editar oportunidad", "Nuevo proyecto"].includes(
        records.at(-1)?.name || "",
      );
    if (replace) entry.scroll = records[records.length - 1].scroll;
    if (records.at(-1)?.name === name && records.at(-1)?.id === i) return;
    setRecords((prev) => [...(replace ? prev.slice(0, -1) : prev), entry]);
  }

  function close() {
    setModal("");
  }

  function back() {
    returnY.current = records.at(-1)?.scroll ?? 0;
    setRecords((prev) => prev.slice(0, -1));
  }

  function go(p: string) {
    setPage(p);
    setMenu(false);
    setRecords([]);
    close();
    window.scrollTo(0, 0);
  }

  useLayoutEffect(() => {
    if (!records.length && returnY.current === null) return;
    if (records.length)
      document
        .querySelector<HTMLElement>(".record:not([hidden]) h1")
        ?.focus({ preventScroll: true });
    window.scrollTo(0, returnY.current ?? 0);
    returnY.current = null;
  }, [records]);

  useEffect(() => {
    if (overlay) dialog.current?.showModal();
    else dialog.current?.close();
  }, [overlay]);

  return {
    page,
    modal,
    records,
    menu,
    setMenu,
    overlay,
    dialog,
    open,
    close,
    back,
    go,
  };
}
