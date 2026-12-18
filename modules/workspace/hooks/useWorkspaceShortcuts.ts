"use client";
import { useEffect, type RefObject } from "react";
import type { DialogId } from "../../shared";
import type { RecordEntry } from "../navigation";

type Options = {
  uid: number;
  menu: boolean;
  setMenu: (open: boolean) => void;
  dialog: DialogId | null;
  records: RecordEntry[];
  dialogRef: RefObject<HTMLDialogElement | null>;
  back: () => void;
  closeDialog: () => void;
};

export function useWorkspaceShortcuts({
  uid,
  menu,
  setMenu,
  dialog,
  records,
  dialogRef,
  back,
  closeDialog,
}: Options) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key === "k" &&
        uid >= 0
      ) {
        event.preventDefault();
        if (!dialogRef.current?.open) {
          setMenu(false);
          document
            .querySelector<HTMLInputElement>(".workspace-search input")
            ?.focus();
        }
      }
      if (event.key === "Escape" && !event.defaultPrevented) {
        if (menu) setMenu(false);
        else if (dialog === null && records.length) back();
        else if (dialog === "register") closeDialog();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [uid, menu, dialog, records, dialogRef, setMenu, back, closeDialog]);
}
