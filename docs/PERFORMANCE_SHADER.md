# Enquiry CTA WebGL / Three.js impact (measured)

Date: 2026-11-29  
Next.js: 16.4.6 production build (`pnpm build`)

## Verified measurements

| Item | Result |
|---|---|
| `three` package on disk | ~23 MB (`node_modules`) |
| Client chunk containing shader/Three code | **~1.1 MB** uncompressed (`.next/static/chunks/3q-_0qhrzmqk0.js`) |
| Related small chunk | ~19–20 KB |
| Where used | Homepage `EnquiryCta` → `EnquiryCtaBackdrop` only |
| Loading strategy (before) | `next/dynamic` + `ssr: false` (async, not SSR’d) |
| Loading strategy (after) | Same + **IntersectionObserver** (load only when CTA is ~200px from viewport) |
| Reduced motion | CSS radial gradient fallback (no WebGL) |

## Interpretation

- The 23 MB figure is **install size**, not bytes shipped to every visitor.
- Production still ships a **~1.1 MB JS chunk** when the WebGL backdrop loads — material on mobile networks.
- Dynamic import already prevented SSR of Three; viewport deferral keeps it off first paint and off the path for users who never scroll to the CTA.

## Decision

**Retain** the shader for visual quality, but:

1. Keep CSS fallback for `prefers-reduced-motion`.
2. Defer WebGL until near-viewport (implemented).
3. Revisit removal if Lighthouse/mobile field data still shows CTA jank after cutover.

Not yet measured in this pass: gzip/brotli transfer size over the network, Lighthouse mobile scores, or main-thread long tasks (requires a served page + browser tooling).
