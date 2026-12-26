# Alireza Lotfi Moghaddam — Personal Website & Engineering Portfolio (v5.0.0)

[![Version](https://img.shields.io/badge/Version-5.0.0-blue?style=flat-square)](package.json)
[![Vue 3](https://img.shields.io/badge/Vue-3.5-4FC08D?style=flat-square&logo=vue.js&logoColor=white)](https://vuejs.org/)
[![Vite](https://img.shields.io/badge/Vite-7.x-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![.NET](https://img.shields.io/badge/.NET-C%23-512BD4?style=flat-square&logo=dotnet&logoColor=white)](https://dotnet.microsoft.com/)
[![Website](https://img.shields.io/badge/Live-alirz.ir-38BDF8?style=flat-square&logo=google-chrome&logoColor=white)](https://alirz.ir/)

> **Swiss Editorial Personal Portfolio & Interactive Architecture Showcase.**  
> Built with Vue 3 and Vite with zero third-party UI runtime dependencies. Features a 3-way editorial theme system (Swiss Light / Fidibo Warm Paper / Space Obsidian Dark), interactive isometric architecture simulations (Message Broker FIFO & RS-485/WPF Hardware Bridge), a bilingual Lyra gallery, printable A4 web resume, and pre-rendered static SEO routes.

---

## Highlights

- **3-Way Theme System (`useTheme.js`):**
  - **Swiss Minimalist Light (`#ffffff`)**: High-contrast editorial layout.
  - **Fidibo Warm Paper (`#f8f4ec`)**: Book-reader parchment palette designed to reduce eye strain.
  - **Space Obsidian Dark (`#080d1a`)**: Deep dark slate palette with subtle borders.
- **Interactive System Architecture Labs:**
  - **Message Broker FIFO (`InteractiveMessageBroker.vue`)**: Explorable 3-stage isometric diagram showing asynchronous AMQP binding, FIFO buffering, and ACK delivery.
  - **Hardware-Software Bridge (`InteractiveHardwareBridge.vue`)**: Explorable diagram showing RS-485/Serial packet framing, non-blocking WPF background workers, and thermal ESC/POS printing.
- **Lyra gallery** — Bilingual gallery with nine images, keyboard navigation and a full-screen viewer.
- **Single-Source Data & Deep-Linked SSG (`scripts/generate-static-pages.mjs`):** Unified data store (`src/data/portfolioData.js`) powering the SPA, printable `/resume/` view, JSON endpoints (`public/dynamicData/*.json`), pre-rendered HTML routes, `sitemap.xml`, and `llms.txt`.
- **Zero-Asset Web Audio Feedback (`useAudioSynth.js`):** Optional procedural Web Audio clicks with a persistent Mute toggle in the header.

---

## Project Structure

```plaintext
├── public/
│   ├── dynamicData/       # Synced machine-readable JSON endpoints
│   ├── projects/lyra/     # Lyra store images
│   ├── llms.txt           # Concise AI / LLM discovery context
│   ├── llms-full.txt      # Extended technical profile
│   ├── manifest.json      # PWA manifest
│   └── sw.js              # Offline caching service worker
├── scripts/
│   └── generate-static-pages.mjs  # Post-build SSG pre-renderer & sitemap generator
├── src/
│   ├── components/
│   │   ├── dashboard/
│   │   │   ├── CraftMinimalLayout.vue         # Primary Swiss Editorial layout
│   │   │   ├── InteractiveMessageBroker.vue   # Isometric message broker simulation
│   │   │   ├── InteractiveHardwareBridge.vue  # Isometric RS-485 / WPF simulation
│   │   │   └── DigitalSignature.vue           # Vector footer signature
│   │   └── PrintResumeView.vue                # Printable A4 CV (/resume/)
│   ├── composables/
│   │   ├── useAudioSynth.js                   # Web Audio micro-synth with mute persistence
│   │   ├── useNavigation.js                   # History router & deep-link sync
│   │   ├── usePortfolio.js                    # Reactive portfolio store
│   │   ├── useSEO.js                          # Dynamic meta tags & JSON-LD
│   │   └── useTheme.js                        # 3-way theme controller
│   ├── data/
│   │   └── portfolioData.js                   # Canonical single source of truth
│   ├── App.vue                                # Root shell
│   └── style.css                              # Global tokens, Peyda Variable & print reset
├── tests/e2e/                                 # Playwright E2E & SEO test suites
└── package.json
```

---

## Quick Start

```bash
# Install dependencies
npm install

# Start local dev server (http://localhost:5173)
npm run dev

# Build production bundle & pre-render static SSG routes
npm run build

# Run end-to-end Playwright tests
npm run test:e2e

```

## Deployment and monitoring

Pushes to main run the production build and Playwright suite on GitHub Actions. Only passing builds deploy to Pages. Pull requests run the same checks without deploying. The availability workflow checks the homepage, English version, résumé and sitemap every 30 minutes and after deployment. Check the Actions tab for failures.

The optional Cloudflare beacon loads only after opt-in on alirz.ir. Visitors can change their choice at the bottom of the homepage. Run node scripts/project-cards.mjs with Chrome installed to regenerate the four illustrated previews. Lyra uses its own product image.

---

## Author

**Alireza Lotfi Moghaddam (Damoon)**  
*Software Engineer (.NET / ASP.NET Core / C# / WPF / SQL Server)*

- Website: [alirz.ir](https://alirz.ir)
- GitHub: [@AlirezaLotfiM](https://github.com/AlirezaLotfiM)
- LinkedIn: [alireza-lotfi-moghaddam](https://linkedin.com/in/alireza-lotfi-moghaddam-378a8018a)
- Email: `hi@alirz.ir`

## License

MIT License — see [LICENSE](LICENSE).

### Embedded signature

Place this single element in the project footer.

```html
<iframe src="https://alirz.ir/signature/" title="Damoon" width="310" height="148" style="border:0;max-width:100%" sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox" referrerpolicy="origin"></iframe>
```

Append `?theme=paper&muted=true` to the URL for quiet paper mode. Other themes are light, dark and automatic (default). The previous signature.js tag loads this frame too, but runs its loader in the parent document.

Use exact HTTPS origins in src/data/signature-projects.json. Add or remove a record and publish a fresh npm run build to update the widget and /verify/ pages. The project list is public. Nested frames are unsupported. Browser origin checks discourage reuse of the hosted widget. The public artwork can still be copied. Confirm the listed domain on alirz.ir itself.

After building, open /signature-demo.html on the preview server to test the three themes.
