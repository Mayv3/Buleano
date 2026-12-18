<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Estándar de arquitectura y calidad de Buleano

## Alcance y reglas de trabajo

- Buleano es una aplicación Next.js con estado de trabajo en el navegador. La demo usa `localStorage`; no hay base de datos ni backend de negocio.
- Mantener `app/` en la raíz del proyecto y las rutas de Next.js en `app/`.
- No cambiar textos visibles, estilos, diseño, reglas de negocio, permisos, validaciones, estructuras persistidas ni claves de almacenamiento sin una tarea explícita que lo pida.
- No agregar dependencias, tecnologías, capas ni módulos nuevos sin justificación concreta y autorización. Preferir refactorizar lo existente.
- No hacer commits salvo pedido explícito. Si se pide una refactorización, dejar los cambios en el working tree para revisión del usuario.
- Antes de tocar APIs, convenciones o estructura de Next.js, leer la documentación local indicada en los bloques de Next.js de arriba.
- Ejecutar validaciones reales y reportar el resultado; no afirmar que algo pasa sin correrlo.

## Arquitectura y límites

### `app/`

- Contiene layout, página de entrada, estilos y rutas API de autenticación.
- No debe contener lógica de negocio ni UI de dominio.
- `app/layout.tsx` importa `modules/shared/Theme` directamente como excepción deliberada de frontera server/client. No copiar ese patrón para otros módulos: usar la API pública del módulo correspondiente.

### `modules/workspace/`

- Es el composition root de la aplicación.
- Responsabilidades: shell de la aplicación, navegación entre páginas, apertura de diálogos y registros, provider del contexto global, datos demo y configuración de navegación.
- `Workspace.tsx` compone componentes y providers; los efectos de animación y atajos viven en `hooks/useWorkspaceMotion.ts` y `hooks/useWorkspaceShortcuts.ts`.
- `hooks/useWorkspaceData.ts` concentra carga, sesión, actualización, persistencia y `resetDemo`.
- `hooks/useWorkspaceNavigation.ts` concentra estado tipado de página, diálogo y pila de registros.
- `navigation.ts` concentra IDs de navegación, etiquetas visibles, roles por página, acción principal y opciones de creación rápida.
- `demo-data.ts` y `contracts/workspace-data.ts` son la semilla y el contrato de datos de la demo. `contracts/workspace-storage.ts` define el puerto de persistencia.
- La API pública se expone en `modules/workspace/index.ts`. Los módulos de funcionalidad no importan archivos internos de `workspace`.

### `modules/auth/`

- Propiedad del dominio de identidad: `User`, `Role`, `ROLE`, etiquetas `roles`, `GoogleUser` y `AuthBootstrap`.
- `modules/auth/index.ts` debe seguir siendo seguro para cliente: no importar código server-only allí.
- `modules/auth/roles.ts` define las constantes de rol y sus etiquetas. No usar números de rol sueltos; usar `ROLE.admin`, `ROLE.seller` o `ROLE.developer`.
- `modules/auth/server/` es exclusivamente server-side y se importa desde `app/page.tsx` o rutas API.
- `services/workspace-session.ts` solo depende de contratos mínimos de usuarios y roles; no debe volver a depender de `shared` ni del agregado completo de datos.

### Módulos de funcionalidad

Cada módulo es dueño de su UI, tipos de dominio, reglas, constantes y componentes específicos. Su API pública se expone en su `index.ts`.

- `modules/crm/`: `Client`, `Lead`, etapas (`stages`, `LEAD_STAGE`, `OPEN_STAGES`), orígenes, listado/tablero CRM, ficha de cliente y formularios comerciales.
- `modules/projects/`: `Project`, estados (`states`, `PROJECT_STATE`), `createProject`, `infraCost`, clave de renovación de dominio, listado, vista Cloud/Infraestructura, formulario de proyecto y resumen de pagos.
- `modules/finance/`: `Payment`, `Transfer`, `COMMISSION_RATE`, `PARTNER_RATE`, `credit`, `commissionFor`, Finanzas, Comisiones, Cobros y formulario de cuota.
- `modules/dashboard/`: calculadores de tareas (`tasks`), lista `Tasks`, gráfico `RevenueChart` y tablero.
- `modules/team/`: páginas de Vendedores, Configuración, Recursos, Marketing y Asistente MCP, más `UserForm`.
- `modules/search/`: buscador global y local, `SearchMenu` y `normalize`. Recibe `leadStages` como dato para no acoplarse al dominio de CRM.

Los módulos de funcionalidad pueden depender de otros módulos solo por su API pública y por contratos; nunca importar archivos internos de otro módulo. Las dependencias de solo tipo deben declararse con `import type`.

### `modules/shared/`

Solo contiene piezas verdaderamente transversales:

- Primitivas de UI y layout: `Brand`, `Avatar`, `Logo`, `Field`, `Choice`, `Empty`, `Wa`, `LinkTo`, `RecordLayout`, `Actions`, `SummaryLine`, `SectionArt`, `Theme`.
- Contexto de aplicación: `Context`, `useApp`.
- Contexto de registro: `RecordContext`, `useRecord`.
- Tipos de identidad interna de navegación: `PageId`, `DialogId`, `RecordKind`.
- Formateadores y helpers numéricos: `today`, `date`, `fmt`, `money`, `total`.
- Tema: `ThemeProvider`, `ThemeButton`.

No volver a agregar aquí tipos de dominio, reglas de negocio, datos semilla ni componentes específicos de una pantalla.

### `infrastructure/`

- Implementa persistencia y adaptadores técnicos.
- `persistence/local-storage-workspace-storage.ts` implementa `WorkspaceStorage` y solo importa contratos de `modules/workspace` como tipos.
- No debe contener UI, reglas de negocio ni acceso a estado de React.

## Propiedad del dominio

| Concepto | Dueño | API pública |
| --- | --- | --- |
| Identidad, roles y sesión | `modules/auth` | `ROLE`, `roles`, `User`, `Role`, `resolveWorkspaceSession` |
| Clientes, oportunidades y etapas | `modules/crm` | `Client`, `Lead`, `stages`, `LEAD_STAGE`, `OPEN_STAGES`, `sources`, componentes CRM |
| Proyectos, estados y costos de infraestructura | `modules/projects` | `Project`, `states`, `PROJECT_STATE`, `createProject`, `infraCost` |
| Pagos, transferencias y comisiones | `modules/finance` | `Payment`, `Transfer`, `COMMISSION_RATE`, `PARTNER_RATE`, `credit`, `commissionFor` |
| Tareas y métricas del tablero | `modules/dashboard` | `tasks`, `Tasks`, `RevenueChart`, `Dashboard` |
| Agregado persistido de la demo | `modules/workspace` | `WorkspaceData`, `INITIAL_WORKSPACE_DATA`, `WorkspaceStorage` |
| Navegación y etiquetas visibles | `modules/workspace` | `NAV_ITEMS`, `PAGE_LABELS`, `DIALOG_LABELS`, `RECORD_LABELS` |

Regla: el dominio y sus reglas viven en el módulo dueño; `shared` solo puede consumir tipos por contrato cuando sea inevitable para el contexto global, y esos imports deben ser `import type`.

## Identidad interna y textos visibles

- Las páginas, diálogos y registros se identifican con uniones tipadas (`PageId`, `DialogId`, `RecordKind`) definidas en `modules/shared/navigation.ts`.
- Nunca usar textos visibles (`"Clientes"`, `"Detalle del proyecto"`, `"Próximos pasos"`, etc.) como claves de estado, comparaciones de despacho, permisos o lógica de navegación.
- Los textos visibles se definen una sola vez en `modules/workspace/navigation.ts` (`PAGE_LABELS`, `DIALOG_LABELS`, `RECORD_LABELS`) y solo se usan para presentación.
- Para navegar usar `go(pageId)`; para abrir un diálogo, `openDialog(dialogId)`; para abrir un registro, `openRecord(kind, id)`. No volver a introducir un `open(name)` que mezcle páginas, diálogos y registros.
- Al agregar una página, diálogo o tipo de registro, actualizar: la unión en `shared/navigation.ts`, las etiquetas/configuración en `workspace/navigation.ts`, el despacho en `Workspace`/`PageRenderer`/`RecordStack`, y las pruebas si corresponde.
- No renombrar claves persistidas por comodidad de refactor: `buleano-1-*`, `profile`, `buleano-theme`, `links`, `settled`, `done` y el flag `"domain"` cuando correspondan son contratos de datos. Si se necesita migrar, hacerlo con una tarea explícita y compatibilidad.

## Estado, contexto y datos

- Hay un único contexto global de aplicación (`Context`/`useApp`), provisto desde `Workspace`.
- No volver a poner valores por defecto silenciosos en contextos. `Context`, `RecordContext` y `ThemeContext` usan `null` y los hooks correspondientes fallan con un error claro si se usan fuera del provider.
- Los componentes de registro usan `useRecord()` y `RecordProvider`; no reciben `modal` como string.
- El estado de navegación se mantiene en `useWorkspaceNavigation`; los registros apilados son objetos `RecordEntry` con `kind`, `id` y `scroll`.
- Los cálculos de dominio viven en el módulo dueño (`credit`, `createProject`, `infraCost`, `commissionFor`, `tasks`, etc.), no en componentes de presentación ni en `shared`.
- Mantener separadas las vistas de un módulo cuando tienen responsabilidades distintas. Evitar archivos de cientos de líneas que mezclen varias pantallas, formularios y reglas; extraer solo cuando la responsabilidad sea clara.

## UI y legibilidad

- Priorizar claridad, cohesión y nombres que expresen intención. Evitar abreviaturas ambiguas y setters poco descriptivos; los handlers deben describir la acción (`handleDrop`, `setSelectedRole`, `setVisibleStage`, etc.).
- No introducir números mágicos para roles, etapas, estados o reglas repetidas. Usar constantes del dominio (`ROLE`, `LEAD_STAGE`, `PROJECT_STATE`, `COMMISSION_RATE`, `PARTNER_RATE`, `DOMAIN_RENEWAL_KEY`).
- Evitar ternarios anidados en JSX y lógica compleja. Preferir helpers con nombre o ramas tempranas; mantener exactamente el mismo texto y DOM resultante.
- Los `map` deben usar keys estables y representativas del elemento; no usar keys compuestas por strings visibles cuando existe un ID interno.
- Mantener la lógica de formularios cerca de su formulario y sus tipos; no crear un framework de formularios genérico sin necesidad.
- No extraer componentes por estética. Extraer cuando separe una responsabilidad real o elimine duplicación con reglas idénticas.
- Mantener los textos visibles en español exactamente como están definidos por la interfaz existente.

## Dependencias y excepciones conocidas

- `Workspace` puede importar módulos de funcionalidad y el adaptador concreto de persistencia porque es el composition root.
- Los módulos de funcionalidad importan `shared` y APIs públicas de otros módulos; no importan `workspace` en tiempo de ejecución. Los imports de tipo desde `workspace` son contratos y se borran al compilar.
- `modules/shared/ui.tsx` importa `type WorkspaceData` desde `workspace` por contrato del contexto global; mantenerlo como `import type`.
- `infrastructure` importa tipos de `workspace` por contrato de persistencia; mantenerlos como `import type`.
- `modules/search` no importa tipos de dominio de CRM; recibe las etiquetas de etapas desde el llamador.
- No crear ciclos de ejecución entre módulos. Si una necesidad parece circular, definir un contrato/tipo mínimo o resolver la composición en `Workspace`.
- Las reglas funcionales y de seguridad detectadas en la auditoría (`JSON.parse` sin guard en persistencia, mutación de `DB` al resolver sesión, errores/cuota de `localStorage`) son deuda conocida: no corregirlas dentro de una refactorización de legibilidad sin autorización explícita.

## Validación obligatoria

No hay linter configurado. `npm test` ejecuta únicamente TypeScript. Para cambios relevantes ejecutar, como mínimo:

```bash
npm test
npm run build
```

Para validar comportamiento end-to-end, levantar la build de producción en un puerto libre, por ejemplo `3002`, y ejecutar ambos E2E con la URL real:

```bash
PORT=3002 npm start
DEMO_URL=http://127.0.0.1:3002 npm run test:demo
DEMO_URL=http://127.0.0.1:3002 node tests/interaction.cjs
```

`tests/demo.cjs` cubre ventas, cuotas, comisiones, transferencias, móvil, roles, login y persistencia. `tests/interaction.cjs` cubre tablero, drag & drop, vista lista, búsqueda por teclado, filtro móvil y selección. No usar el puerto `3000` si hay un dev server del usuario corriendo; tampoco matarlo. Reportar siempre los comandos ejecutados y sus resultados reales.

## Expectativa para trabajos futuros

- Hacer refactorizaciones en cortes pequeños y validar cada corte.
- Si un cambio afecta comportamiento, datos, textos, estilos o persistencia, pedir autorización antes de incluirlo en una refactorización.
- Mantener este documento como estándar vivo: si se agrega una regla o módulo nuevo, actualizar aquí y justificar el límite.
