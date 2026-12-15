# Buleano · Demo de gestión

Con Node 24, ejecutá `npm ci` y después `npm run dev`. Abrí [el resumen](http://localhost:3000) o [el acceso](http://localhost:3000/?login=1). En una primera visita sin OAuth, el resumen abre como administrador.

## Recorrido para presentar

1. En Próximos pasos, abrí **Aprobar presupuesto** para Flora. Aprobá la venta y revisá el proyecto creado con el anticipo y el saldo.
2. Abrí el anticipo de $ 330.000 y acreditalo. En Comisiones, desplegá los cobros de Sofía para mostrar los $ 99.000 nuevos.
3. En Cobros, vinculá a Julián Sosa con un proyecto. Simulá un segundo ingreso para mostrar la imputación por CUIT.
4. Desde el avatar, cambiá a Sofía o a Juan para comparar los permisos. Volvé a Martín para abrir Configuración y restablecer la demo.

## Alcance

La fecha de la demo es el 15 de diciembre de 2026. Los ejemplos se guardan por navegador en localStorage y se inicializan desde modules/shared/data.ts. No hay base de datos ni sincronización entre dispositivos. Los roles limitan las pantallas y los datos de ejemplo se envían al navegador. Usá únicamente información ficticia.

Los históricos, las tendencias, la infraestructura, las alertas, el dólar blue, las transferencias, los gastos y las métricas de marketing son ejemplos locales. El asistente muestra una propuesta editable y simula la operación MCP. No procesa imágenes ni expone un servidor MCP. WhatsApp abre una conversación con texto preparado y las demos comerciales llevan a sitios externos de Buleano.

## Google

Copiá .env.example a .env.local. Configurá GOOGLE_CLIENT_ID y GOOGLE_CLIENT_SECRET de una aplicación web de Google, NEXTAUTH_SECRET con un secreto aleatorio y NEXTAUTH_URL con el origen local. Registrá en Google el retorno `http://localhost:3000/api/auth/callback/google` para ese origen. ADMIN_EMAILS recibe correos de administradores separados por comas. Reiniciá Next. El resto de las cuentas de Google entra como vendedor. Sin credenciales, el botón abre perfiles ficticios.

## Código y pruebas

Una aplicación Next.js con App Router, TypeScript estricto y NextAuth. Workspace coordina la sesión, navegación y estado compartido de los módulos dashboard, crm, projects, finance y team. La interfaz usa GSAP, Lucide, Inter y Manrope. Los logos y enlaces comerciales corresponden a Buleano y los avatares de muestra provienen de Random User.

- `npm test` comprueba los tipos.
- `npm run build` genera la compilación de producción.
- `npm run test:demo` ejecuta el recorrido con Playwright y Chrome instalados, con el servidor iniciado en http://127.0.0.1:3000 sin credenciales OAuth. Se puede definir DEMO_URL para usar otro origen.

