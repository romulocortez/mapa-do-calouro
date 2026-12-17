// Galeria do Cine Teatro à Biblioteca Central (dez/2026): espaços na ordem do sul para o norte,
// achados pela busca, e sem nome repetido onde já existe um lugar do mapa (Cine Teatro, Rosa dos Ventos, RU II, BCCB).
import { test, expect, abrirMapa, buscar } from "./_base.mjs";

test("buscar NINTEC mostra o nome completo e a galeria", async ({ page }) => {
  await abrirMapa(page);
  await buscar(page, "NINTEC", "NINTEC");
  await expect(page.locator("#placeCard")).toContainText("Núcleo de Inovação e Transferência de Tecnologia");
  await expect(page.locator("#placeCard")).toContainText(/galeria do cine teatro/i);
  await expect(page.locator("#placeCard button", { hasText: "Como chegar" })).toBeVisible();
  // prédio sem centro: a linha do andar não termina com " ·" solto
  await expect(page.locator("#placeCard p").first()).toHaveText("Térreo");
  await expect(page.locator("#placeCard")).toContainText("fotos e descrição do coordenador");
});

test("os espaços da galeria seguem do Cine Teatro (sul) até o RU II (norte)", async ({ page }) => {
  await abrirMapa(page);
  await buscar(page, "Santander", "Santander");
  const ordem = ["FADEX", "Avexa Hub", "Santander", "NINTEC", "Farmácia Escola", "Sala", "NAF"];
  const ys = await page.evaluate(nomes => nomes.map(n => {
    const t = [...document.querySelectorAll("#indoorG .in-t")].find(e => e.textContent === n);
    return t ? t.getBoundingClientRect().top : null;
  }), ordem);
  expect(ys.every(y => y !== null), "todos os nomes estão no mapa").toBe(true);
  for (let i = 1; i < ys.length; i++) expect(ys[i], `${ordem[i]} fica ao norte de ${ordem[i-1]}`).toBeLessThan(ys[i-1]);
  // os lugares que já existem no mapa não ganham um segundo rótulo dentro da galeria
  const repetidos = await page.evaluate(() => [...document.querySelectorAll("#indoorG .in-t")].map(e => e.textContent).filter(t => ["Cine Teatro", "Rosa dos Ventos", "RU II", "Biblioteca Central"].includes(t)));
  expect(repetidos).toEqual([]);
});

test("Rosa dos Ventos e RU II aparecem uma vez só na busca", async ({ page }) => {
  await abrirMapa(page);
  for (const [q, nome] of [["Rosa dos Ventos", "Rosa dos Ventos"], ["RU II", "Universitário II"]]){
    await page.locator("#q").fill(q); await page.waitForTimeout(400);
    const n = await page.locator("#results button").evaluateAll((bs, nome) => bs.filter(b => new RegExp(nome + "(?!I)").test(b.textContent)).length, nome);   // sem contar o RU III
    expect(n, q).toBe(1);
  }
});
