import { test, expect, abrirMapa } from "./_base.mjs";

test("a interface do mapa só aparece depois do juramento", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#cover")).toBeVisible();
  expect(await page.locator("#panel").evaluate(e => getComputedStyle(e).visibility)).toBe("hidden");
  await page.locator("#openMap").click();
  await expect(page.locator("#cover")).toBeHidden();
  // na beta, antes do mapa vem a escolha do campus; a interface continua escondida até escolher
  const escolha = page.locator("#campusPick");
  if (await escolha.count() && await escolha.isVisible()){
    expect(await page.locator("#panel").evaluate(e => getComputedStyle(e).visibility)).toBe("hidden");
    await page.locator('#campusList button[data-campus="teresina"]').click();
  }
  // V39: no celular o painel fica fechado e o que aparece é a barra de abas
  const ui = (await page.locator("#navbar").count()) ? "#navbar" : "#panel";
  expect(await page.locator(ui).evaluate(e => getComputedStyle(e).visibility)).toBe("visible");
});

test("a capa continua legível com o celular no modo escuro", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  const cor = await page.locator(".cover-card .messrs b").first().evaluate(e => getComputedStyle(e).color);
  expect(cor).toBe("rgb(59, 36, 20)");          // tinta escura sobre o pergaminho claro
});

test("sem JavaScript (pré-visualização do iPhone), a capa explica o que fazer", async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto("http://localhost:4173/");
  await expect(page.locator(".cv-noscript")).toBeVisible();
  await ctx.close();
});

test("abre e mostra a barra do topo no celular", async ({ page, isMobile }) => {
  test.skip(!isMobile, "só no celular");
  await abrirMapa(page);
  await expect(page.locator("#topbar")).toBeVisible();
});
