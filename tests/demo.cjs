const { chromium } = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const p = await browser.newPage({
      viewport: { width: 1366, height: 768 },
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(4000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text().slice(0, 180));
    });
    await p.goto(process.env.DEMO_URL || "http://127.0.0.1:3000", {
      waitUntil: "networkidle",
    });
    const button = (name) =>
      p.getByRole("button", { name, exact: true }).first().click();
    const data = () =>
      p.evaluate(() => JSON.parse(localStorage.getItem("buleano-1-demo")));
    const before = await data();
    await p.locator(".task").filter({ hasText: "Aprobar presupuesto" }).click();
    const record = p.locator(".record:visible");
    assert.equal(await p.locator("dialog[open] form").count(), 0);
    const budget = record.locator('[name="amount"]');
    await budget.fill("700000");
    await record
      .getByText("Ver ficha y conversaciones", { exact: false })
      .click();
    await record.getByText("Volver a la oportunidad").click();
    assert.equal(await budget.inputValue(), "700000");
    await budget.fill("660000");
    await button("Aprobar venta y crear proyecto");
    await p.getByText("Plan de pagos", { exact: false }).waitFor();
    await p.locator(".record:visible .item").first().click();
    await button("Acreditar cobro");
    await p.waitForTimeout(250);
    const after = await data();
    assert.equal(after.projects.length, before.projects.length + 1);
    assert.ok(after.payments.at(-2).paid);
    assert.equal(after.payments.at(-2).amount, 330000);
    await button("Comisiones");
    await p.locator("summary").nth(0).click();
    assert.ok((await p.locator("main").innerText()).includes("99.000"));
    await p.locator("aside button").filter({ hasText: "Cobros" }).click();
    await button("Vincular y acreditar");
    await p.getByText("Simular otro ingreso", { exact: false }).click();
    await p.waitForTimeout(200);
    assert.equal((await data()).transfers.length, 0);
    await p.setViewportSize({ width: 375, height: 812 });
    await p.waitForTimeout(500);
    for (const page of [
      "Resumen",
      "CRM",
      "Clientes",
      "Proyectos",
      "Cobros",
      "Vendedores",
      "Comisiones",
      "Finanzas",
      "Infraestructura",
      "Marketing",
      "Recursos",
      "Asistente MCP",
      "Configuración",
    ]) {
      await button("Menú");
      await p.locator("aside button").filter({ hasText: page }).first().click();
      await p.waitForTimeout(300);
      const selected = p.locator('aside [aria-current="page"]');
      assert.equal(await selected.count(), 1);
      assert.ok((await selected.innerText()).startsWith(page));
      assert.ok(
        await selected.evaluate((el) => {
          const style = getComputedStyle(el);
          return (
            style.boxShadow === "none" &&
            style.borderLeftWidth === "0px" &&
            style.backgroundColor !== "rgba(0, 0, 0, 0)"
          );
        }),
        page,
      );

      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        page,
      );
    }
    await button("Mi cuenta");
    await p.locator("dialog button").filter({ hasText: "Juan Pérez" }).click();
    assert.ok(!(await p.locator("main").innerText()).includes("$"));
    await button("Mi cuenta");
    await p.locator("dialog button").filter({ hasText: "Sofía Gómez" }).click();
    assert.equal(await p.locator("aside").getByText("Finanzas").count(), 0);
    await button("Mi cuenta");
    await button("Cerrar sesión");
    await button("Continuar con Google");
    await p
      .locator("dialog button")
      .filter({ hasText: "Martín Costa" })
      .click();
    await p.reload({ waitUntil: "networkidle" });
    assert.equal((await data()).projects.length, after.projects.length);
    assert.deepEqual(errors, []);
    console.log(
      "OK · venta, cuotas, comisiones, transferencias, móvil, roles, login demo y persistencia",
    );
  } finally {
    await browser.close();
  }
})();
