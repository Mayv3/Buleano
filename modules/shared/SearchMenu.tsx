import { useEffect, useId, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { useApp } from "./ui";
import { stages } from "./data";
export function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}
type Result = {
  title: string;
  detail: string;
  group: string;
  action: () => void;
  keywords?: string;
};
type Props = {
  pages?: string[];
  clients?: boolean;
  filter?: string;
  onFilter?: (value: string) => void;
};
export default function SearchMenu({
  pages,
  clients,
  filter,
  onFilter,
}: Props) {
  const { db, open, go, uid, role, admin } = useApp();
  const [expanded, expand] = useState(false),
    [term, write] = useState(""),
    [active, highlight] = useState(0);
  const id = useId(),
    input = useRef<HTMLInputElement>(null),
    root = useRef<HTMLDivElement>(null);
  const global = !!pages,
    value = filter ?? term,
    q = normalize(value);
  const label = global
    ? "Buscar en Buleano"
    : clients
      ? "Buscar cliente"
      : "Buscar oportunidad";
  const groups: Result[][] = [];
  if (global)
    groups.push(
      pages.map((title) => ({
        title,
        detail: "Ir a la sección",
        group: "Secciones",
        action: () => go(title),
      })),
    );
  const allowed = (i: number) =>
    admin || (role === 1 && db.clients[i].seller === uid);
  if (global || clients)
    groups.push(
      db.clients.flatMap((c, i) =>
        allowed(i)
          ? [
              {
                title: c.name,
                keywords: c.phone + " " + c.source,
                detail: c.need,
                group: "Clientes",
                action: () => open("Ficha del cliente", i),
              },
            ]
          : [],
      ),
    );
  if (global || !clients)
    groups.push(
      db.leads.flatMap((l, i) => {
        const c = db.clients[l.client];
        return allowed(l.client)
          ? [
              {
                title: c.name,
                detail: stages[l.stage] + " · " + c.need,
                keywords: c.phone + " " + c.source,
                group: "Oportunidades",
                action: () => open("Editar oportunidad", i),
              },
            ]
          : [];
      }),
    );
  if (global)
    groups.push(
      db.projects.flatMap((p, i) =>
        admin || (role === 2 && p.dev === uid)
          ? [
              {
                title: db.clients[p.client].name,
                detail: p.title,
                group: "Proyectos",
                action: () => open("Detalle del proyecto", i),
              },
            ]
          : [],
      ),
    );
  const results = groups.flatMap((group) =>
    group
      .filter((r) =>
        normalize([r.title, r.detail, r.keywords].join(" ")).includes(q),
      )
      .slice(0, q ? undefined : global ? 3 : 6),
  );
  function update(s: string) {
    (onFilter ?? write)(s);
    highlight(0);
  }
  function dismiss() {
    expand(false);
    input.current?.blur();
    if (global) write("");
    highlight(0);
  }
  function select(i: number) {
    const result = results[i];
    if (result) {
      dismiss();
      result.action();
    }
  }
  useEffect(() => {
    if (!expanded) return;
    const outside = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) dismiss();
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [expanded]);
  useEffect(() => {
    if (expanded)
      document
        .getElementById(id + "-" + active)
        ?.scrollIntoView({ block: "nearest" });
  }, [active, expanded, id]);
  return (
    <div
      className={
        "finder " +
        (global ? "workspace-search" : "local-search") +
        (expanded ? " expanded" : "")
      }
      ref={root}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) dismiss();
      }}
    >
      <div className="search-field" onClick={() => input.current?.focus()}>
        <Search aria-hidden="true" />
        <input
          type="text"
          ref={input}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={expanded}
          aria-label={label}
          aria-controls={id}
          aria-activedescendant={
            expanded && results[active] ? id + "-" + active : undefined
          }
          placeholder={global ? "Buscar…" : label}
          value={value}
          onFocus={() => expand(true)}
          onChange={(e) => {
            update(e.target.value);
            expand(true);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.preventDefault();
              dismiss();
            }
            if (e.key === "Enter") {
              e.preventDefault();
              select(active);
            }
            if (results.length && ["ArrowDown", "ArrowUp"].includes(e.key)) {
              e.preventDefault();
              highlight(
                (active + (e.key === "ArrowDown" ? 1 : -1) + results.length) %
                  results.length,
              );
            }
          }}
        />
        {value || (global && expanded) ? (
          <button
            type="button"
            className="clear-search"
            aria-label={value ? "Limpiar búsqueda" : "Cerrar búsqueda"}
            onMouseDown={(e) => e.preventDefault()}
            onClick={(e) => {
              e.stopPropagation();
              if (value) {
                update("");
                input.current?.focus();
              } else dismiss();
            }}
          >
            <X />
          </button>
        ) : global ? (
          <kbd>Ctrl K</kbd>
        ) : null}
      </div>
      {expanded && (
        <div
          className="result-menu"
          id={id}
          role="listbox"
          aria-label="Resultados"
        >
          {!results.length && (
            <p className="no-result">Sin resultados. Probá con otro nombre.</p>
          )}
          {results.map((r, i) => (
            <div key={i}>
              {results[i - 1]?.group !== r.group && (
                <div className="group-title">{r.group}</div>
              )}
              <div
                role="option"
                id={id + "-" + i}
                aria-selected={i === active}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => select(i)}
                onPointerMove={() => highlight(i)}
              >
                <strong>{r.title}</strong>
                <small>{r.detail}</small>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
