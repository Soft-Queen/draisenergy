# CMS and deployment architecture (Sanity + cPanel static)

Status: design for implementation — not production-cutover.  
Hosting assumption: **PHP/Apache cPanel without confirmed Node.js** (decision 1C).

## Goals

- Staff edit homepage copy, hero imagery, products, partners, projects, resources, contact and SEO without changing application code.
- Published changes reach the live static site reliably.
- Editing CMS content must **not** be assumed to rewrite HTML by itself.

## Recommended CMS: Sanity

| Criterion | Fit |
|---|---|
| Hosted studio / managed content API | Low ops on cPanel |
| Structured schemas | Maps to `src/content/types.ts` |
| Media CDN | Product/hero/partner assets |
| Roles & permissions | Editors vs publishers |
| Preview + history | Draft review and rollback |

Alternatives (not preferred for this host model): WordPress on the same account (compromised `.com` history), Payload/custom `/admin` (needs Node), Decap-on-Git (requires Git fluency).

## How published changes reach production

Static HTML on cPanel does not auto-update when Sanity content changes. Use a **build → upload** pipeline:

```text
Editor publishes in Sanity
        │
        ▼
Sanity webhook (signed) ──► CI (GitHub Actions / similar)
        │
        ▼
pnpm build:static   (STATIC_EXPORT=1, parks API routes)
        │
        ▼
Artifact: out/
        │
        ▼
Deploy job uploads out/ to cPanel (SFTP/rsync) into a staging dir
        │
        ▼
Atomic swap / rsync --delete into document root
        │
        ▼
Cache purge (host/CDN) + health check of key URLs
```

### Publishing permissions

- **Authors**: draft content only.
- **Publishers**: publish + trigger production deploy (or approve a deploy workflow).
- Never grant editors SSH or direct `public_html` write access.

### Preview

- Sanity Presentation / draft perspective against a **preview** deployment (Vercel Preview or a `staging.` static host).
- Preview uses draft tokens server-side in CI for preview builds only — never bake write tokens into the static site.

### Rollback

1. Re-publish a previous Sanity document revision, **or**
2. Redeploy a previous CI artifact/`out/` tarball to cPanel.

Keep at least N successful `out/` artifacts in CI for rapid rollback.

### Failure handling

| Failure | Response |
|---|---|
| Webhook signature invalid | Reject; alert |
| Build fails | Keep previous live site; notify publishers |
| Upload fails mid-way | Deploy to staging path only; no partial public swap |
| Health check fails after swap | Auto-redeploy last good artifact |

### Deployment security

- Sanity webhook secret verified in CI.
- Deploy credentials (SFTP/API token) stored only in CI secrets.
- No Sanity write tokens in the browser bundle.
- Production static site contains only public CDN asset URLs.

### Interim (before Sanity wiring)

Typed modules in `src/content/*` remain the source of truth. A later adapter layer (`getProducts()`, etc.) can read Sanity at **build time** without changing page components.

## Dual deployment modes (current repo)

| Command | Output | Use |
|---|---|---|
| `pnpm build` | `.next/` Node app | Vercel / local `pnpm start` — keeps `/api/*` |
| `pnpm build:static` | `out/` HTML | cPanel document root — API parked during build |

Do not remove Vercel enquiry APIs until the PHP handler is verified end-to-end.

## Quotation / upload path (planned PHP)

When cPanel capabilities are confirmed:

1. Static form posts `multipart/form-data` to a PHP endpoint outside or beside the Next export (e.g. `/handlers/rfq.php`).
2. PHP validates fields + magic bytes, stores under a path **outside** `public_html`, scans, emails configurable recipient with expiring signed links.
3. Vercel continues using `/api/request-a-quote` (JSON, no files) until cutover.

Environment for PHP (server-only): SMTP or mail API credentials, `QUOTE_RECIPIENT`, retention days (default 30), signing secret for download links, rate-limit store (file or DB).

## cPanel capabilities to confirm before PHP backend work

Ask the host / inspect the account for:

1. **PHP version** (8.1+ preferred) and whether `fileinfo`, `openssl`, and upload features are enabled.
2. **`upload_max_filesize` / `post_max_size`** ≥ 20 MB (plus headroom).
3. **Outbound email**: SMTP sockets allowed, or only `mail()`? DKIM/SPF for the sending domain?
4. **Filesystem outside document root** writable for private uploads (e.g. `~/private_uploads`).
5. **Cron jobs** for 30-day retention deletion.
6. **`.htaccess`** allowed (HTTPS redirect, deny listing, cache headers, block script execution in upload dirs if any public token endpoint exists).
7. **Antivirus / ClamAV** or a supported malware-scanning approach; if none, approve a managed scan API.
8. **SFTP or deploy API** suitable for CI atomic deploys.
9. **SSH** availability for troubleshooting (optional but useful).
10. Explicit confirmation: **Node.js App / Passenger — yes or no** (still preferred to know even if we stay static).

Until items 3–7 are confirmed, do not claim production-ready secure uploads.
