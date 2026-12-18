"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { DialogId, PageId, RecordKind } from "../../shared";
import {
  DIALOG_LABELS,
  type RecordEntry,
} from "../navigation";

export function useWorkspaceNavigation() {
  const [page, setPage] = useState<PageId>("summary");
  const [dialog, setDialog] = useState<DialogId | null>(null);
  const [records, setRecords] = useState<RecordEntry[]>([]);
  const [menu, setMenu] = useState(false);
  const returnY = useRef<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const shouldShowDialog = dialog !== null && dialog !== "register";
  const dialogTitle = dialog ? DIALOG_LABELS[dialog] : "";

  function openDialog(dialogId: DialogId) {
    setMenu(false);
    setDialog(dialogId);
  }

  function openRecord(kind: RecordKind, id = -1) {
    setMenu(false);
    setDialog(null);
    const previous = records.at(-1);
    const entry: RecordEntry = { kind, id, scroll: window.scrollY };
    const replacesPrevious =
      kind === "projectDetails" &&
      previous !== undefined &&
      ["newOpportunity", "editOpportunity", "newProject"].includes(
        previous.kind,
      );
    if (replacesPrevious && previous) entry.scroll = previous.scroll;
    if (previous?.kind === kind && previous.id === id) return;
    setRecords((current) => [
      ...(replacesPrevious ? current.slice(0, -1) : current),
      entry,
    ]);
  }

  function closeDialog() {
    setDialog(null);
  }

  function back() {
    returnY.current = records.at(-1)?.scroll ?? 0;
    setRecords((current) => current.slice(0, -1));
  }

  function go(nextPage: PageId) {
    setPage(nextPage);
    setMenu(false);
    setRecords([]);
    closeDialog();
    window.scrollTo(0, 0);
  }

  useLayoutEffect(() => {
    if (!records.length && returnY.current === null) return;
    if (records.length) {
      document
        .querySelector<HTMLElement>(".record:not([hidden]) h1")
        ?.focus({ preventScroll: true });
    }
    window.scrollTo(0, returnY.current ?? 0);
    returnY.current = null;
  }, [records]);

  useEffect(() => {
    if (shouldShowDialog) {
      if (!dialogRef.current?.open) dialogRef.current?.showModal();
    } else {
      dialogRef.current?.close();
    }
  }, [shouldShowDialog]);

  return {
    page,
    dialog,
    dialogTitle,
    records,
    menu,
    setMenu,
    dialogRef,
    openDialog,
    openRecord,
    closeDialog,
    back,
    go,
  };
}
