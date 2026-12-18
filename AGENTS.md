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
- El rediseño del CRM avanza por fases pequeñas y revisables; no mezclar en un mismo cambio refactorizaciones sin cambio de comportamiento con cambios de producto.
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
- `modules/projects/`: `Project`, estados (`states`, `PROJECT_STATE`), `createProject`, `infraCost`, clave de renovación de dominio, listado, formulario de proyecto y resumen de pagos.
- `modules/finance/`: `Payment`, `Transfer`, `COMMISSION_RATE`, `PARTNER_RATE`, `credit`, `commissionFor`, Comisiones, Cobros y formulario de cuota.
- `modules/dashboard/`: calculadores de tareas (`tasks`), lista `Tasks`, gráfico `RevenueChart` y tablero.
- `modules/team/`: páginas de Vendedores, Configuración, Recursos, Marketing, más `UserForm`.
- `modules/search/`: buscador global y local, `SearchMenu` y `normalize`. Recibe `leadStages` y callbacks de acceso (`canAccessClient`, `canAccessProject`) desde el llamador para no acoplarse a los dominios de CRM o Projects.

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

### Capas de dominio, aplicación, UI y datos

- **Dominio**: tipos, constantes, políticas de permisos, selectores y comandos puros. No importa React, DOM, `localStorage` ni realiza llamadas de red. Recibe actor, fecha y datos explícitos para poder probarse sin la UI.
- **Aplicación**: acciones y hooks de casos de uso. Validan el actor, ejecutan comandos de dominio, realizan una única actualización persistente y registran eventos. No contienen JSX ni estilos.
- **UI**: componentes, formularios y estado visual local. Renderizan, llaman acciones de aplicación y leen selectores; no mutan `WorkspaceData`, no resuelven permisos ni reglas de negocio y no acceden a `localStorage` ni a APIs externas.
- **Datos/API**: `infrastructure/` y `hooks/useWorkspaceData.ts` son la única frontera de persistencia. Hoy implementan `localStorage`; cuando exista backend, las llamadas HTTP se encapsulan en un adaptador de `WorkspaceStorage`/repositorio sin cambiar UI ni dominio. No crear una capa HTTP ficticia mientras la demo no la necesite.
- Las reglas de permisos se centralizan en funciones de dominio reutilizadas por UI, comandos y selectores. No crear un sistema de autorización paralelo.
- No crear envoltorios de permiso que solo devuelvan `isAdmin`; usar `isAdmin` directamente. Una política de módulo existe solo cuando expresa una regla adicional (propiedad, asignación, estado, etc.).
- Cada caso de uso tiene una acción de aplicación como punto de entrada; evitar que varios componentes repliquen la misma transición o validación.

### `infrastructure/`

- Implementa persistencia y adaptadores técnicos.
- `persistence/local-storage-workspace-storage.ts` implementa `WorkspaceStorage` y solo importa contratos de `modules/workspace` como tipos.
- No debe contener UI, reglas de negocio ni acceso a estado de React.
- Toda llamada a `localStorage` o a una API futura queda encapsulada aquí o en `hooks/useWorkspaceData.ts`; los componentes y el dominio no acceden directamente al almacenamiento ni a la red.

## Propiedad del dominio

| Concepto                                       | Dueño               | API pública                                                                                                 |
| ---------------------------------------------- | ------------------- | ----------------------------------------------------------------------------------------------------------- |
| Identidad, roles y sesión                      | `modules/auth`      | `ROLE`, `roles`, `User`, `Role`, `Actor`, `isAdmin`, `resolveWorkspaceSession`                              |
| Clientes, oportunidades y etapas               | `modules/crm`       | `Client`, `Lead`, `stages`, `LEAD_STAGE`, `OPEN_STAGES`, `sources`, políticas, selectores y componentes CRM |
| Proyectos, estados y costos de infraestructura | `modules/projects`  | `Project`, `states`, `PROJECT_STATE`, `createProject`, `infraCost`, `canViewProject`                        |
| Pagos, transferencias y comisiones             | `modules/finance`   | `Payment`, `Transfer`, `COMMISSION_RATE`, `PARTNER_RATE`, `credit`, `commissionFor`, políticas de acceso    |
| Tareas y métricas del tablero                  | `modules/dashboard` | `tasks`, `Tasks`, `RevenueChart`, `Dashboard`                                                               |
| Agregado persistido de la demo                 | `modules/workspace` | `WorkspaceData`, `INITIAL_WORKSPACE_DATA`, `WorkspaceStorage`                                               |
| Navegación y etiquetas visibles                | `modules/workspace` | `NAV_ITEMS`, `PAGE_LABELS`, `DIALOG_LABELS`, `RECORD_LABELS`                                                |

Regla: el dominio y sus reglas viven en el módulo dueño; `shared` solo puede consumir tipos por contrato cuando sea inevitable para el contexto global, y esos imports deben ser `import type`.

El rediseño incremental del CRM ampliará la propiedad de `modules/crm` con `SellerLead`, `Opportunity`, `ProposalRequest`, `Proposal`, `ApprovalReport`, actividades y eventos; `modules/finance` incorporará el pago de seña asociado a una oportunidad y `modules/projects` el vínculo de desarrollo. Actualizar esta tabla cuando la fase correspondiente introduzca cada API.

## CRM comercial

Estas reglas rigen el rediseño incremental del CRM. Hasta que una fase esté implementada, no asumir que el código actual ya las cumple; cada fase debe actualizar dominio, acciones, UI, pruebas y este documento cuando corresponda.

### Entidades y trazabilidad

- `Client` es el contacto o empresa de Buleano; no es vendedor ni lead.
- El vendedor es un `User` con `ROLE.seller`. No crear una colección `sellers` duplicada; usar proyecciones y selectores sobre `users` salvo que existan datos propios de perfil.
- `SellerLead` es un lead privado del vendedor, con relevamiento, actividades y seguimiento. No aparece en el CRM de Buleano, clientes, búsqueda, métricas ni tareas de Buleano hasta que el vendedor confirme «Pedir propuesta a Buleano».
- Al confirmar la derivación se crea de forma atómica una `Opportunity` y una `ProposalRequest`, junto con el evento de historial, conservando origen, trazabilidad y responsables. El lead queda marcado como derivado.
- Las entidades comerciales nuevas usan IDs string estables. Las referencias legacy por índice se mantienen solo por compatibilidad.
- El historial es append-only. Cada comando debe registrar su evento desde la primera implementación de la entidad, no dejarlo para una fase posterior.

### Flujo comercial

- Etapas de la oportunidad: `En relevamiento`, `Propuesta en preparación`, `Propuesta enviada`, `Aprobación informada`, `Pago de seña recibido` y `En desarrollo`; además de `Perdida`/`Cerrada`.
- El vendedor no elige ni mueve etapas. Sus acciones puntuales disparan transiciones definidas por el dominio: pedir propuesta, responder consultas e informar la aprobación del cliente.
- `Aprobación informada` se asigna cuando el vendedor informa que el cliente aprobó la propuesta; en oportunidades propias, Buleano registra el informe. Por ahora no se verifican aprobaciones: no crear `Propuesta aprobada`, `Aprobación verificada` ni un paso de verificación de aceptación.
- Las consultas y respuestas entre Buleano y el vendedor tienen historial, adjuntos y pendiente de quién responde derivado del estado. La propuesta no se prepara mientras falte información.
- Las propuestas tienen versiones, aprobación interna, envío registrado y reemplazo. La aprobación interna de Buleano no equivale a la aprobación informada por el vendedor.
- La seña se habilita desde `Aprobación informada`. Buleano la registra con la acción visible "Confirmar pago de seña"; el comando de dominio debe ser idempotente y guardar origen y referencia externa para una futura integración con MercadoPago. La oportunidad pasa a `Pago de seña recibido`.
- Desde `Pago de seña recibido`, Buleano usa "Enviar a desarrollo" para crear o vincular el proyecto mediante la API pública de Projects, registrar el vínculo de desarrollo y pasar a `En desarrollo`.
- No crear un proyecto automáticamente al aprobar una venta. El proyecto se crea o vincula recién al enviar a desarrollo.
- Solo Buleano confirma pagos. El vendedor nunca registra pagos ni señas.

### Permisos del vendedor

- Puede crear y editar su lead privado sin importes, pedir propuesta, responder consultas con adjuntos, informar la aprobación del cliente y ver las propuestas que Buleano le envió junto con el resumen de su oportunidad.
- No puede mover etapas, editar una oportunidad derivada, cargar o modificar importes, precios, presupuestos, propuestas, pagos o comisiones, confirmar señas, enviar a desarrollo, crear proyectos, ver datos de otros vendedores ni ver notas internas.
- El vendedor puede ver el importe de la propuesta que Buleano le envió, pero nunca carga ni modifica importes.
- Los permisos se resuelven con políticas de dominio reutilizadas por UI, comandos y selectores; no duplicar chequeos `admin || seller === uid` en componentes.

### Vista CRM

- La vista principal del CRM es una lista/cola con filtros presentados como pestañas. No usar el tablero ni el drag & drop como vista principal; el tablero y el arrastre se eliminan en la Fase 5.
- Pestañas finales del CRM de Buleano: `Requiere acción de Buleano`, `Solicitudes`, `Propuestas`, `Seña`, `Desarrollo` y `Todas`. Las pestañas se habilitan a medida que la fase correspondiente crea sus estados.
- `Requiere acción de Buleano` es una vista derivada de `nextActor = buleano` y una acción pendiente concreta; no es una etapa ni una bandera manual. Incluye, entre otras: revisar una solicitud, evaluar una respuesta del vendedor, preparar una propuesta, aprobar internamente una propuesta, registrar su envío, confirmar el pago de la seña y enviar a desarrollo.
- No entran en la cola principal los leads privados, las oportunidades esperando respuesta del vendedor, las propuestas enviadas esperando respuesta del cliente, los seguimientos futuros no vencidos, las oportunidades en desarrollo sin una tarea concreta de Buleano ni las oportunidades cerradas. Los vencimientos pueden ir en una vista o filtro secundario.
- El panel del vendedor usa pestañas propias: `Mis leads`, `Consultas`, `Propuestas`, `Derivadas` e `Historial`.
- Las pestañas, etapas, acciones y estados nuevos se definen con constantes/uniones tipadas y textos visibles centralizados; no usar textos visibles como claves de estado o permisos.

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

`tests/demo.cjs` cubre ventas, cuotas, comisiones, transferencias, móvil, roles, login y persistencia. `tests/interaction.cjs` cubre tablero, drag & drop, vista lista, búsqueda por teclado, filtro móvil y selección; la cobertura de tablero y drag & drop se retirará junto con el tablero en la Fase 5. Cada cambio de comportamiento debe actualizar las pruebas E2E correspondientes en el mismo cambio. No usar el puerto `3000` si hay un dev server del usuario corriendo; tampoco matarlo. Reportar siempre los comandos ejecutados y sus resultados reales.

## Expectativa para trabajos futuros

- Hacer refactorizaciones en cortes pequeños y validar cada corte.
- Si un cambio afecta comportamiento, datos, textos, estilos o persistencia, pedir autorización antes de incluirlo en una refactorización.
- Mantener este documento como estándar vivo: si se agrega una regla o módulo nuevo, actualizar aquí y justificar el límite.
