// Lançamento sem banco (dez/2026): o site não guarda dado de ninguém fora do próprio celular.
// Sem o Supabase configurado não aparece login, e usar o mapa (aparecer no mapa, enviar contribuição,
// buscar, trocar de campus) não manda nada para servidor nenhum: só baixa os arquivos do próprio site.
import { test, expect, abrirMapa, aba } from "./_base.mjs";

test("usar o mapa não envia dado para lugar nenhum e não pede login", async ({ page }) => {
  const envios = [];
  page.on("request", r => { if (r.method() !== "GET" || !/^https?:\/\/(localhost|127\.0\.0\.1)/.test(r.url())) envios.push(r.method() + " " + r.url()); });
  await abrirMapa(page);
  await aba(page, "eu");
  await page.evaluate(() => document.getElementById("goVisible").click());
  await page.waitForTimeout(600);
  await expect(page.locator("#contaDlg")).toBeHidden();
  {
    await aba(page, "report");
    await page.evaluate(() => document.getElementById("reportSend").click());
    await page.waitForTimeout(600);
    await expect(page.locator("#contaDlg")).toBeHidden();
  }
  expect(envios, "o site tentou enviar algo").toEqual([]);
});
