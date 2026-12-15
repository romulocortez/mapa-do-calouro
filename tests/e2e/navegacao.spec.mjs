// V39 (beta): guia de primeira vez, pedido de localização em duas etapas, barra de abas embaixo,
// busca no topo e "Como chegar".
import { test, expect, abrirMapa, buscar } from "./_base.mjs";
test.skip(process.env.PAGINA !== "/beta/", "nova navegação ainda só na versão beta (V39)");

// limpa a memória do guia só no primeiro carregamento (o script roda de novo a cada reload)
const primeiraVez = page => page.addInitScript(() => { try { if (sessionStorage.getItem("mdc.testeGuia")) return; sessionStorage.setItem("mdc.testeGuia", "1"); localStorage.removeItem("mdc.guia"); localStorage.removeItem("mdc.pediuLocal"); } catch {} });
const REITORIA = { latitude: -5.0575593, longitude: -42.7915666, accuracy: 5 };

test("na primeira vez aparece o guia de 3 passos e depois o pedido de localização; só uma vez", async ({ page }) => {
  await primeiraVez(page);
  await abrirMapa(page);
  await expect(page.locator("#guia")).toBeVisible();
  await expect(page.locator("#guiaDots i")).toHaveCount(3);
  await expect(page.locator("#guiaTit")).toHaveText("Busque qualquer sala");
  await page.locator("#guiaProx").click(); await page.locator("#guiaProx").click();
  await expect(page.locator("#guiaProx")).toHaveText("Começar");
  await page.locator("#guiaProx").click();
  await expect(page.locator("#guia")).toBeHidden();
  await expect(page.locator("#pedeLocal")).toBeVisible();
  await page.locator("#plNao").click();
  await expect(page.locator("#pedeLocal")).toBeHidden();
  await page.reload(); await page.locator("#openMap").click();
  await page.locator('#campusList button[data-campus="teresina"]').click(); await page.waitForTimeout(900);
  await expect(page.locator("#guia")).toBeHidden();
  await expect(page.locator("#pedeLocal")).toBeHidden();
});

test("o botão ? reabre o guia, e Pular fecha", async ({ page }) => {
  await abrirMapa(page);
  await page.locator("#guiaBtn").click();
  await expect(page.locator("#guia")).toBeVisible();
  await page.locator("#guiaPular").click();
  await expect(page.locator("#guia")).toBeHidden();
});

test.describe("com localização", () => {
  test.use({ geolocation: REITORIA, permissions: ["geolocation"] });
  test("'Mostrar onde estou' liga o GPS só depois da nossa explicação", async ({ page }) => {
    await primeiraVez(page);
    await abrirMapa(page);
    await page.locator("#guiaPular").click();
    await expect(page.locator("#pedeLocal")).toBeVisible();
    await page.locator("#plSim").click();
    await expect.poll(() => page.locator(".gps-mark").getAttribute("transform"), { timeout: 10000 }).toMatch(/translate/);
  });
  test("'Como chegar' num lugar desenha o caminho a pé desde você", async ({ page }) => {
    await abrirMapa(page);
    await page.locator("#zme").click();
    await expect.poll(() => page.locator(".gps-mark").getAttribute("transform"), { timeout: 10000 }).toMatch(/translate/);
    await buscar(page, "Biblioteca Central", "Biblioteca");
    await page.locator("#placeCard button", { hasText: "Como chegar" }).first().click();
    await expect.poll(() => page.locator("#routeLayer path, #routeLayer text").count(), { timeout: 5000 }).toBeGreaterThan(0);
  });
});

test("a barra de baixo tem 4 abas; a aberta ganha o ponto, e Mapa fecha o painel", async ({ page, isMobile }) => {
  await abrirMapa(page);
  const nav = page.locator("#navbar button");
  await expect(nav).toHaveCount(4);
  await expect(page.locator("#tab-mapa")).toHaveClass(/on/);
  await page.locator("#tab-gente").click();
  await expect(page.locator("#tab-gente")).toHaveClass(/on/);
  await expect(page.locator("#pane-gente")).toBeVisible();
  await page.locator("#tab-mais").click();
  for (const id of ["tab-eu", "tab-lugares", "tab-ajuda", "tab-report", "maisCampus", "maisSom", "maisGuia"]) await expect(page.locator("#" + id)).toBeVisible();
  await page.locator("#tab-mapa").click();
  if (isMobile) await expect(page.locator("#panel")).toHaveAttribute("data-state", "peek");
});

test("em Picos, sem GPS calibrado, o guia termina sem pedir localização", async ({ page }) => {
  await primeiraVez(page);
  await page.goto("/picos/?abrir=1"); await page.waitForTimeout(900);
  await page.locator("#guiaPular").click();
  await expect(page.locator("#pedeLocal")).toBeHidden();
});
