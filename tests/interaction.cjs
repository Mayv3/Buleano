const { chromium } = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(4000);
    await p.goto(process.env.DEMO_URL || "http://127.0.0.1:3001", {
      waitUntil: "networkidle",
    });
    const key = (k) => p.keyboard.press(k);
    await key("Control+k");
    await p.locator(".workspace-search input").fill("crm");
    await key("Enter");
    await p.locator(".board").waitFor();
    assert.equal(await p.locator(".board section:visible").count(), 6);
    const card = p.locator(".lead").filter({ hasText: "Patitas" });
    await card.dragTo(p.locator(".board section").nth(1));
    assert.ok(
      await p.locator(".board section").nth(1).getByText("Patitas").isVisible(),
    );
    await p.getByRole("button", { name: "Lista", exact: true }).click();
    assert.equal(await p.locator(".lead-list .lead").count(), 10);
    await p.getByRole("button", { name: "Tablero", exact: true }).click();
    for (const width of [1440, 1280, 1180, 1024, 750, 390, 320]) {
      await p.setViewportSize({ width, height: 800 });
      await p.waitForTimeout(350);
      if (width >= 1024)
        assert.equal(await p.locator(".board section:visible").count(), 6);
      assert.equal(
        await p.evaluate(() =>
          [
            document.documentElement,
            ...document.querySelectorAll(".board,.board section,.lead"),
          ].some((el) => el.scrollWidth > el.clientWidth + 1),
        ),
        false,
        "Overflow " + width,
      );
    }
    const local = p.locator(".local-search input");
    await local.fill("clinica");
    await key("Escape");
    assert.equal(await p.locator(".stage-pick select").inputValue(), "1");
    assert.equal(await p.locator(".lead:visible").count(), 1);
    await local.click();
    await p.getByRole("option", { name: /Clínica Sol/ }).click();
    await p.locator(".record:visible").waitFor();
    await key("Escape");
    await p.locator(".workspace-search input").click();
    await p.locator(".workspace-search input").fill("clientes");
    await key("Enter");
    await p.locator(".client-row").first().waitFor();
    await p.locator(".local-search input").click();
    await key("ArrowDown");
    await key("Enter");
    await p.locator(".record:visible").waitFor();
    assert.equal(
      await p.locator(".record:visible [name=name]").inputValue(),
      "Verde Oliva",
    );
    assert.deepEqual(errors, []);
    console.log(
      "OK · tablero, arrastre, vista lista, búsqueda por teclado, filtro móvil y selección de clientes",
    );
  } finally {
    await b.close();
  }
})();
