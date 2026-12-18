import { useEffect, useId, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { ROLE } from "../auth";
import { useApp } from "../shared";
import type { PageId } from "../shared";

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

export type PageOption = {
  id: PageId;
  label: string;
};

type Props = {
  pages?: PageOption[];
  clients?: boolean;
  filter?: string;
  onFilter?: (value: string) => void;
  leadStages: readonly string[];
};

export default function SearchMenu({
  pages,
  clients,
  filter,
  onFilter,
  leadStages,
}: Props) {
  const { db, openRecord, go, uid, role, admin } = useApp();
  const [expanded, setExpanded] = useState(false);
  const [term, setTerm] = useState("");
  const [active, setActive] = useState(0);
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const global = !!pages;
  const value = filter ?? term;
  const query = normalize(value);
  const label = global
    ? "Buscar en Buleano"
    : clients
      ? "Buscar cliente"
      : "Buscar oportunidad";

  const groups: Result[][] = [];

  if (global) {
    groups.push(
      pages.map((page) => ({
        title: page.label,
        detail: "Ir a la sección",
        group: "Secciones",
        action: () => go(page.id),
      })),
    );
  }

  const canAccessClient = (index: number) =>
    admin || (role === ROLE.seller && db.clients[index].seller === uid);

  if (global || clients) {
    groups.push(
      db.clients.flatMap((client, index) =>
        canAccessClient(index)
          ? [
              {
                title: client.name,
                keywords: client.phone + " " + client.source,
                detail: client.need,
                group: "Clientes",
                action: () => openRecord("clientDetails", index),
              },
            ]
          : [],
      ),
    );
  }

  if (global || !clients) {
    groups.push(
      db.leads.flatMap((lead, index) => {
        const client = db.clients[lead.client];
        return canAccessClient(lead.client)
          ? [
              {
                title: client.name,
                detail: leadStages[lead.stage] + " · " + client.need,
                keywords: client.phone + " " + client.source,
                group: "Oportunidades",
                action: () => openRecord("editOpportunity", index),
              },
            ]
          : [];
      }),
    );
  }

  if (global) {
    groups.push(
      db.projects.flatMap((project, index) =>
        admin || (role === ROLE.developer && project.dev === uid)
          ? [
              {
                title: db.clients[project.client].name,
                detail: project.title,
                group: "Proyectos",
                action: () => openRecord("projectDetails", index),
              },
            ]
          : [],
      ),
    );
  }

  const results = groups.flatMap((group) =>
    group
      .filter((result) =>
        normalize(
          [result.title, result.detail, result.keywords].join(" "),
        ).includes(query),
      )
      .slice(
        0,
        query ? undefined : global ? 3 : 6,
      ),
  );

  function updateFilter(nextValue: string) {
    (onFilter ?? setTerm)(nextValue);
    setActive(0);
  }

  function dismiss() {
    setExpanded(false);
    input.current?.blur();
    if (global) setTerm("");
    setActive(0);
  }

  function select(index: number) {
    const result = results[index];
    if (!result) return;
    dismiss();
    result.action();
  }

  useEffect(() => {
    if (!expanded) return;
    const handleOutsidePointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) dismiss();
    };
    document.addEventListener("pointerdown", handleOutsidePointer);
    return () =>
      document.removeEventListener("pointerdown", handleOutsidePointer);
  }, [expanded]);

  useEffect(() => {
    if (expanded) {
      document
        .getElementById(id + "-" + active)
        ?.scrollIntoView({ block: "nearest" });
    }
  }, [active, expanded, id]);

  return (
    <div
      className={
        "finder " +
        (global ? "workspace-search" : "local-search") +
        (expanded ? " expanded" : "")
      }
      ref={root}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) dismiss();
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
          onFocus={() => setExpanded(true)}
          onChange={(event) => {
            updateFilter(event.target.value);
            setExpanded(true);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.preventDefault();
              dismiss();
            }
            if (event.key === "Enter") {
              event.preventDefault();
              select(active);
            }
            if (
              results.length &&
              ["ArrowDown", "ArrowUp"].includes(event.key)
            ) {
              event.preventDefault();
              const direction = event.key === "ArrowDown" ? 1 : -1;
              setActive(
                (active + direction + results.length) % results.length,
              );
            }
          }}
        />
        {value || (global && expanded) ? (
          <button
            type="button"
            className="clear-search"
            aria-label={value ? "Limpiar búsqueda" : "Cerrar búsqueda"}
            onMouseDown={(event) => event.preventDefault()}
            onClick={(event) => {
              event.stopPropagation();
              if (value) {
                updateFilter("");
                input.current?.focus();
              } else {
                dismiss();
              }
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
          {results.map((result, index) => (
            <div key={result.group + result.title + index}>
              {results[index - 1]?.group !== result.group && (
                <div className="group-title">{result.group}</div>
              )}
              <div
                role="option"
                id={id + "-" + index}
                aria-selected={index === active}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => select(index)}
                onPointerMove={() => setActive(index)}
              >
                <strong>{result.title}</strong>
                <small>{result.detail}</small>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
