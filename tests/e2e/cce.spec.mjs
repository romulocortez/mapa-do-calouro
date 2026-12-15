import { test, expect, abrirMapa, buscar } from "./_base.mjs";

// Salas do CCE pelo mapeamento de 2025, posicionadas pela planta baixa geral do campus (DWG). Só na beta por enquanto.

test("buscar a sala 438 do CCE mostra a capacidade e a planta do prédio", async ({ page }) => {
  await abrirMapa(page);
  await buscar(page, "438", "Sala 438");
  await expect(page.locator("#placeCard")).toContainText("CCE");
  await expect(page.locator("#placeCard")).toContainText("40 lugares");
  await expect(page.locator("#flName")).toHaveText("CCE");
  await expect(page.locator("#indoorG image.in-plan")).toHaveCount(1);
});

test("as 30 salas numeradas e o auditório do CCE estão no mapa", async ({ page }) => {
  await abrirMapa(page);
  await buscar(page, "450", "Sala 450 A/B");
  await expect(page.locator("#placeCard")).toContainText("30 lugares");
  const n = await page.evaluate(() => [...document.querySelectorAll("#indoorG .in-b.focus .in-t")].map(t => t.textContent));
  for (const s of ["01", "02", "03", "04", "422", "433", "447", "459", "476", "477", "Auditório"]) expect(n).toContain(s);
  expect(n.length).toBe(31);
});

// Regressão (15/12/2026): o contorno do CCE incluía a área do Anexo CCE/CCHL e era desenhado por cima dele,
// escondendo as salas 356 a 362 e 471 a 475 atrás de uma figura lisa.
for (const [sala, andar] of [["357", "1º andar"], ["471", "Térreo"]]){
  test(`a sala ${sala} do Anexo CCE/CCHL aparece por cima, sem nada cobrindo (${andar})`, async ({ page }) => {
    test.skip(process.env.PAGINA !== "/beta/", "correção na beta V39; o oficial recebe ao promover");
    await abrirMapa(page);
    await buscar(page, sala, "Sala " + sala);
    if (await page.locator("#tab-mapa").count()) await page.locator("#tab-mapa").click();
    await page.waitForTimeout(800);
    const r = await page.evaluate(s => {
      const t = [...document.querySelectorAll("#indoorG .in-t")].find(e => e.textContent === s);
      if (!t) return {achou: false};
      const b = t.getBoundingClientRect(), x = b.left + b.width/2, y = b.top + b.height/2;
      const topo = document.elementsFromPoint(x, y).find(e => e.closest && e.closest("#indoorG"));
      return {achou: true, mesmoPredio: !!topo && topo.closest(".in-b") === t.closest(".in-b")};
    }, sala);
    expect(r.achou, `o número ${sala} está desenhado`).toBe(true);
    expect(r.mesmoPredio, `a sala ${sala} não pode ficar coberta por outro prédio`).toBe(true);
  });
}
