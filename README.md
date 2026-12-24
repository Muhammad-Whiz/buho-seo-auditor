<div align="center">

<img src="docs/banner.svg" alt="Búho Tech SEO Auditor" width="100%"/>

<img src="https://readme-typing-svg.demolab.com?font=Playfair+Display&weight=600&size=22&duration=2600&pause=1100&color=F472B6&center=true&vCenter=true&random=false&width=780&height=40&lines=Un+comando.+Un+informe.+Tu+marca.;White-label+Spanish+SEO+reports%2C+ready+to+print+as+PDF.;Pure+Node.+Zero+dependencies." alt="typing"/>

[![Platform](https://img.shields.io/badge/platform-Linux%20%7C%20macOS%20%7C%20Windows-8B5CF6?style=for-the-badge&logo=github&logoColor=white)](#)
[![Node](https://img.shields.io/badge/node-%3E%3D14-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](#)
[![Deps](https://img.shields.io/badge/npm%20dependencies-zero-success?style=for-the-badge)](#)
[![Locale](https://img.shields.io/badge/locale-es--UY-F472B6?style=for-the-badge)](#)
[![License](https://img.shields.io/badge/license-MIT-F5C04E?style=for-the-badge)](#)

</div>

---

## 🔍 Tech SEO Auditor — one command, a branded report, zero Lighthouse headaches

Sell SEO audits with **your agency's name on the cover**. This CLI fetches a URL, runs 14 technical checks and writes a **Spanish, print-ready HTML report** — open it, `Ctrl+P → Save as PDF`, send it to the client.

### The 14 controls

`Título` · `Meta description` · `Un solo H1` · `Viewport móvil` · `Idioma declarado` · `URL canónica` · `Open Graph` · `HTTPS` · `Compresión gzip/brotli` · `Imágenes con alt` · `Favicon` · `Datos estructurados` · `Contenido suficiente` · `Robots meta`

Weighted into a **0–100 score** with three grades: *Excelente* ≥ 80, *Aceptable* ≥ 60, *Necesita trabajo* below. Every failing control ships with a concrete Spanish recommendation — not a scary metric.

### The report (what your client sees)

- Ink-on-paper aesthetic: Georgia serif, violet gradient header, `Marca Blanca · Auditoría técnica SEO` eyebrow with **your brand name**
- Big score with grade, 14-row verdict table with pass/fail marks and fix instructions
- Stats strip: HTTP code, response time, word count, alt-image ratio, H1/H2 counts
- Footer nudges: *"Imprimir → Guardar como PDF"* — the report *is* the deliverable

### Quickstart

```bash
# Linux / macOS
git clone https://github.com/Muhammad-Whiz/buho-seo-auditor
cd buho-seo-auditor
node auditor.js https://tu-sitio.uy --brand "Búho Studio"
```

```powershell
# Windows
git clone https://github.com/Muhammad-Whiz/buho-seo-auditor
cd buho-seo-auditor
node auditor.js https://tu-sitio.uy --brand "Búho Studio"
```

Reports land in `./reportes/auditoria-<fecha>.html`.

### Structure

```
buho-seo-auditor/
├── auditor.js        # fetcher + analyzer + report writer (~230 lines)
├── docs/banner.svg
├── start.sh          # convenience: runs with help menu
├── start.bat
├── package.json
└── LICENSE           # MIT
```

### Roadmap

- [x] 14 weighted technical checks
- [x] White-label Spanish HTML report → PDF
- [x] `--brand` flag
- [ ] Sitemap crawler (multi-page audits) — planned
- [ ] JSON output for CI — planned

---

<div align="center">

**Part of the [Búho Labs collection](https://github.com/Muhammad-Whiz) — 12 signature products from Montevideo.**

</div>
