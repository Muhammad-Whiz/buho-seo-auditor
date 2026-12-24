#!/usr/bin/env node
/* ═══════════════════════════════════════════════════════════
   BÚHO TECH SEO AUDITOR — auditor.js
   Audits a URL's technical SEO and writes a white-label
   Spanish HTML report (print → PDF ready).
   Zero dependencies. Linux / macOS / Windows.

   Usage:
     node auditor.js https://tu-sitio.uy
     node auditor.js https://tu-sitio.uy --brand "Tu Agencia"
   ═══════════════════════════════════════════════════════════ */
"use strict";

const http = require("http");
const https = require("https");
const fs = require("fs");
const path = require("path");

/* ── CLI args ── */
const args = process.argv.slice(2);
const target = args.find(a => !a.startsWith("--"));
const brandIdx = args.indexOf("--brand");
const BRAND = brandIdx !== -1 && args[brandIdx + 1] ? args[brandIdx + 1] : "Tu Agencia";
const OUT_DIR = path.join(process.cwd(), "reportes");

if (!target) {
  console.log(`
  🦉 Búho Tech SEO Auditor

  Uso:
    node auditor.js <url>                    # reporte con marca blanca genérica
    node auditor.js <url> --brand "Tu Agencia"

  Ejemplo:
    node auditor.js https://cafe-origen.uy --brand "Búho Studio"
`);
  process.exit(1);
}

/* ── fetch page ── */
function fetchPage(url) {
  return new Promise((resolve, reject) => {
    const started = Date.now();
    const mod = url.startsWith("https:") ? https : http;
    const req = mod.get(url, { timeout: 10000, headers: { "User-Agent": "BuhoSeoAuditor/1.0 (+white-label audit)" } }, (res) => {
      let html = "";
      res.on("data", (c) => (html += c));
      res.on("end", () => resolve({ status: res.statusCode, headers: res.headers, html, ms: Date.now() - started, finalUrl: url }));
    });
    req.on("timeout", () => { req.destroy(); reject(new Error("timeout")); });
    req.on("error", reject);
  });
}

/* ── extract ── */
function firstMatch(html, re) { const m = html.match(re); return m ? m[1].trim() : null; }
function countMatches(html, re) { return (html.match(re) || []).length; }

function analyze(fetched) {
  const { html, status, headers, ms } = fetched;
  const title = firstMatch(html, /<title[^>]*>([\s\S]*?)<\/title>/i);
  const desc = firstMatch(html, /<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i);
  const viewport = /name=["']viewport["']/i.test(html);
  const lang = firstMatch(html, /<html[^>]+lang=["']([^"']+)["']/i);
  const canonical = firstMatch(html, /<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i);
  const robots = firstMatch(html, /<meta[^>]+name=["']robots["'][^>]+content=["']([^"']*)["']/i);
  const favicon = /rel=["'][^"']*icon[^"']*["']/i.test(html);
  const ogTitle = /property=["']og:title["']/i.test(html);
  const ogDesc = /property=["']og:description["']/i.test(html);
  const ogImg = /property=["']og:image["']/i.test(html);
  const h1s = countMatches(html, /<h1[\s>]/gi);
  const h2s = countMatches(html, /<h2[\s>]/gi);
  const imgs = countMatches(html, /<img[\s>]/gi);
  const imgsAlt = countMatches(html, /<img[^>]+alt=["'][^"']+["']/i);
  const isHttps = fetched.finalUrl.startsWith("https:");
  const compression = /gzip|br|deflate/i.test(String(headers["content-encoding"] || ""));
  const words = html.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<style[\s\S]*?<\/style>/gi, "").replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  const structured = /application\/ld\+json/i.test(html);

  /* ── checks: [label, pass, weight, recommendation] ── */
  const checks = [
    ["Título de página", !!title && title.length >= 15 && title.length <= 65, 12,
      title ? `Ajustá el título a 15–65 caracteres (hoy: ${title.length}).` : "Falta la etiqueta <title>."],
    ["Meta description", !!desc && desc.length >= 70 && desc.length <= 165, 10,
      desc ? `Redactá una description de 70–165 caracteres (hoy: ${desc.length}).` : "Falta la meta description."],
    ["Un solo H1", h1s === 1, 8, h1s === 0 ? "No hay ningún H1 en la página." : `Tenés ${h1s} H1 — dejá uno solo.`],
    ["Vista móvil (viewport)", viewport, 10, "Agregá <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">."],
    ["Idioma declarado", !!lang, 5, 'Declara el idioma: <html lang="es-UY">.'],
    ["URL canónica", !!canonical, 6, "Agrega <link rel=\"canonical\"> para evitar contenido duplicado."],
    ["Open Graph (compartir)", ogTitle && ogDesc && ogImg, 6, "Sumá og:title, og:description y og:image para compartir bien en redes."],
    ["HTTPS", isHttps, 10, "Migrá el sitio a HTTPS y forzá la redirección 301."],
    ["Compresión (gzip/brotli)", compression, 6, "Activá la compresión gzip o brotli en el servidor."],
    ["Imágenes con alt", imgs === 0 || imgsAlt / imgs >= 0.8, 8, `Solo ${imgsAlt}/${imgs} imágenes tienen alt — descriptivo y accesible.`],
    ["Favicon", favicon, 3, "Sumá un favicon para identidad en resultados y pestañas."],
    ["Datos estructurados", structured, 6, "Agrega JSON-LD (schema.org) para rich results."],
    ["Contenido suficiente", words >= 300, 5, `La página tiene ~${words} palabras; apuntá a 300+.`],
    ["Robots meta", robots === null || !/noindex/i.test(robots), 5, "El meta robots contiene noindex — revisá si es intencional."],
  ];

  const totalWeight = checks.reduce((s, c) => s + c[2], 0);
  const gained = checks.reduce((s, c) => s + (c[1] ? c[2] : 0), 0);
  const score = Math.round((gained / totalWeight) * 100);
  return { title, desc, score, checks, stats: { status, ms, words, imgs, imgsAlt, h1s, h2s }, fetched };
}

/* ── report (Spanish, white-label, print-ready) ─ */
function buildReport(brand, url, r) {
  const now = new Date().toLocaleString("es-UY", { dateStyle: "long", timeStyle: "short" });
  const grade = r.score >= 80 ? ["Excelente", "#34D399"] : r.score >= 60 ? ["Aceptable", "#FBBF24"] : ["Necesita trabajo", "#F87171"];
  const rows = r.checks.map(([label, pass, , rec]) => `
    <tr class="${pass ? "ok" : "bad"}">
      <td class="mark">${pass ? "✓" : "✗"}</td>
      <td><b>${label}</b>${pass ? "" : `<p class="rec">${rec}</p>`}</td>
      <td class="st">${pass ? "OK" : "Pendiente"}</td>
    </tr>`).join("");

  return `<!DOCTYPE html>
<html lang="es-UY"><head><meta charset="UTF-8">
<title>Auditoría SEO — ${url}</title>
<style>
  :root { --ink:#1c1526; --muted:#6d637e; --line:#e8e2f2; --violet:#7C3AED; }
  * { margin:0; padding:0; box-sizing:border-box; }
  body { font-family: Georgia, "Times New Roman", serif; color:var(--ink); background:#f7f4fb; }
  .page { max-width: 820px; margin: 40px auto; background:#fff; border:1px solid var(--line); border-radius: 20px; overflow: hidden; }
  .head { background: linear-gradient(120deg, #1c1526, #2d2244); color:#F5EFE6; padding: 44px 48px 36px; }
  .brand { font-size: 13px; letter-spacing: 4px; text-transform: uppercase; color: #B7ADC9; }
  h1 { font-size: 30px; font-weight: 500; margin-top: 10px; }
  .url { color:#B7ADC9; font-size: 14px; margin-top: 6px; font-family: Consolas, monospace; }
  .meta-line { margin-top: 14px; font-size: 12.5px; color:#B7ADC9; }
  .score-wrap { display:flex; gap: 40px; align-items:center; padding: 36px 48px; border-bottom: 1px solid var(--line); }
  .score { font-size: 76px; font-weight: 700; font-family: Georgia, serif; }
  .score small { font-size: 22px; color: var(--muted); }
  .grade b { font-size: 21px; display:block; }
  .grade span { color: var(--muted); font-size: 14px; }
  table { width: 100%; border-collapse: collapse; }
  th { text-align:left; font-size: 11px; letter-spacing:2px; text-transform:uppercase; color:var(--muted); padding: 14px 48px 10px; }
  td { padding: 13px 12px; border-top: 1px solid var(--line); font-size: 14.5px; vertical-align: top; }
  tr:first-child td { border-top: none; }
  td.mark { width: 34px; font-size: 17px; text-align:center; }
  tr.ok .mark { color: #10B981; } tr.bad .mark { color: #EF4444; }
  tr.bad td b { color: #7C2D12; }
  .rec { font-family: -apple-system, "Segoe UI", sans-serif; font-size: 12.5px; color: var(--muted); margin-top: 5px; }
  td.st { width: 90px; text-align:right; font-family: -apple-system, sans-serif; font-size: 12px; color: var(--muted); text-transform: uppercase; letter-spacing: 1px; }
  .stats { display:flex; gap: 34px; padding: 24px 48px 34px; border-top: 1px solid var(--line); }
  .stat b { display:block; font-size: 24px; } .stat span { font-size: 11px; letter-spacing:1.5px; text-transform:uppercase; color:var(--muted); }
  .foot { padding: 22px 48px 34px; color: var(--muted); font-size: 12.5px; border-top: 1px solid var(--line); font-family:-apple-system,"Segoe UI",sans-serif; }
  .foot b { color: var(--ink); }
  @media print { body { background:#fff; } .page { border:none; margin:0; max-width:none; } }
</style></head><body>
<div class="page">
  <div class="head">
    <p class="brand">${brand} · auditoría técnica SEO</p>
    <h1>Informe de estado</h1>
    <p class="url">${url}</p>
    <p class="meta-line">Emitido el ${now} · Herramienta: Búho Auditor v1.0</p>
  </div>
  <div class="score-wrap">
    <div class="score" style="color:${grade[1]}">${r.score}<small>/100</small></div>
    <div class="grade"><b style="color:${grade[1]}">${grade[0]}</b><span>14 controles técnicos revisados · contenido, metadatos, rendimiento y accesibilidad</span></div>
  </div>
  <table>${rows}</table>
  <div class="stats">
    <div class="stat"><b>${r.stats.status}</b><span>código HTTP</span></div>
    <div class="stat"><b>${r.stats.ms} ms</b><span>respuesta</span></div>
    <div class="stat"><b>~${r.stats.words}</b><span>palabras</span></div>
    <div class="stat"><b>${r.stats.imgsAlt}/${r.stats.imgs}</b><span>imgs con alt</span></div>
    <div class="stat"><b>${r.stats.h1s} / ${r.stats.h2s}</b><span>H1 / H2</span></div>
  </div>
  <div class="foot">
    <b>¿Qué sigue?</b> Priorizá los controles marcados como <b>Pendiente</b> — están ordenados por impacto SEO.
    Este informe es de marca blanca: llevá el nombre de ${brand} a tu cliente con un clic (Imprimir → Guardar como PDF).
  </div>
</div>
</body></html>`;
}

/* ── main ── */
(async () => {
  console.log("\n  🦉 Búho Tech SEO Auditor");
  console.log("  → auditando " + target + "\n");
  try {
    const fetched = await fetchPage(target);
    const r = analyze(fetched);
    fs.mkdirSync(OUT_DIR, { recursive: true });
    const stamp = new Date().toISOString().slice(0, 10);
    const file = path.join(OUT_DIR, `auditoria-${stamp}.html`);
    fs.writeFileSync(file, buildReport(BRAND, target, r), "utf8");

    console.log("  Puntaje SEO: " + r.score + "/100");
    r.checks.forEach(([label, pass]) => console.log("   " + (pass ? " ✓ " : " ✗ ") + label));
    console.log("\n  Reporte de marca blanca generado:");
    console.log("  → " + file);
    console.log("  → abrilo en el navegador e imprimí a PDF (Ctrl/Cmd+P)\n");
  } catch (e) {
    console.error("  ✗ No se pudo auditar: " + e.message + "\n");
    process.exit(1);
  }
})();
