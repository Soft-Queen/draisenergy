# PHP forms integration (contact, RFQ, secure uploads)

Status: **design — not implemented, not deployed.** Uploads stay disabled until the
cPanel capabilities in [CPANEL_CAPABILITY_CHECKLIST.md](./CPANEL_CAPABILITY_CHECKLIST.md)
are confirmed on the live account. Nothing here is production-ready until it has been
verified on a staging subdomain of the real host.

Related: [CMS_AND_DEPLOYMENT.md](./CMS_AND_DEPLOYMENT.md).

---

## 1. Current contract (must be preserved)

| Endpoint | Body today | Success (200) | Failure |
|---|---|---|---|
| `POST /api/contact` | JSON: `name, email, organisation?, subject, category, message, website` (honeypot) | `{ message, reference, mode }` | `400 { message, fieldErrors }`, `429 { message, code: "rate_limited" }`, `503 { message, code: "not_configured" \| "provider_error" }` |
| `POST /api/request-a-quote` | JSON: `name, email, organisation, phone?, industryOrService, manufacturer?, requirements, quantity?, location?, incoterms?, schedule?, message?, context?, website` | same | same |

Field rules live in `src/lib/validation.ts` (`contactSchema`, `rfqSchema`,
`RFQ_ATTACHMENT_RULES`). PHP must mirror them exactly; treat that file as the
source of truth and update both sides together.

The Vercel/Next routes (`src/app/api/*`) stay unchanged for local and preview
development.

## 2. Routing: same URLs on Vercel and cPanel

The static export has no `/api/*`, so today the forms fall back to a misleading
"Network error". Fix this without changing the frontend URLs: on Apache, rewrite the
same paths to PHP.

```apache
# public_html/.htaccess (excerpt)
RewriteEngine On
RewriteCond %{HTTPS} !=on
RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]

RewriteRule ^api/contact/?$          api/contact.php          [L]
RewriteRule ^api/request-a-quote/?$  api/request-a-quote.php  [L]
RewriteRule ^api/attachment/?$       api/attachment.php       [L]
# Anything else under /api is not public
RewriteRule ^api/ - [R=404,L]

Options -Indexes
<FilesMatch "^\.">
  Require all denied
</FilesMatch>
```

## 3. Recommended structure

Only thin entry stubs live in the document root. All logic, config, secrets and
storage live **outside `public_html`**.

```text
~/drais_forms/                      (outside document root, chmod 700)
  config.php                        secrets + settings (chmod 600, never in git)
  src/
    Bootstrap.php                   error handling, JSON responses, origin check
    Validator.php                   mirrors contactSchema / rfqSchema
    RateLimiter.php                 SQLite (pdo_sqlite), hashed IP keys
    SpamGuard.php                   honeypot, timing, optional Turnstile
    UploadInspector.php             count/size/ext/MIME/magic-byte/OOXML checks
    Scanner.php                     ClamAV (clamd socket / clamdscan) or scan API
    AttachmentStore.php             quarantine → clean store, metadata
    SignedLink.php                  HMAC-SHA256 expiring download links
    Mailer.php                      PHPMailer over authenticated SMTP
  vendor/                           composer (phpmailer/phpmailer)
  storage/
    quarantine/                     unscanned uploads (auto-purged after 24 h)
    attachments/<reference>/        clean files + meta.json (0700 dirs, 0600 files)
    ratelimit.sqlite
    logs/forms.log                  metadata only, no message bodies
  bin/cleanup.php                   cron: retention + quarantine + rate-limit purge

public_html/                        contents of `out/` from `pnpm build:static`
  .htaccess
  api/contact.php                   require '~/drais_forms/src/Bootstrap.php'; handle
  api/request-a-quote.php
  api/attachment.php
```

PHP sources live in the repo under `php/`, outside `public/`, so Next never serves
them. The deploy job copies `php/public/api/*` into the artifact next to `out/`, and
syncs `~/drais_forms/` separately. `rsync --delete` of `out/` must not remove
`api/*.php`. Build one combined artifact so this can't happen.

### Configuration (server-side only)

```php
// ~/drais_forms/config.php (example keys; values set on the server, never committed)
return [
  'recipient'        => 'info@draisenergy.com',
  'from_address'     => 'no-reply@draisenergy.com',
  'smtp'             => ['host' => 'mail.draisenergy.com', 'port' => 587,
                         'secure' => 'tls', 'user' => '...', 'pass' => '...'],
  'link_secret'      => '<64 random bytes, base64>',
  'link_ttl_days'    => 7,
  'retention_days'   => 30,
  'uploads_enabled'  => false,      // flip only after scanning is verified
  'scanner'          => 'clamd',    // clamd | clamdscan | api | none
  'allowed_origins'  => ['https://www.draisenergy.com', 'https://draisenergy.com'],
  'turnstile_secret' => null,
];
```

No credential reaches the browser. The only public value the frontend may need is
an optional Turnstile *site* key.

## 4. Secure RFQ flow

1. **Request gate.** Allow POST only, and only when `Origin`/`Referer` matches `allowed_origins`; otherwise 403.
   If `CONTENT_LENGTH` exceeds `post_max_size`, PHP gives the script an empty
   `$_POST`. Detect that and return `413 { message }` instead of a vague validation error.
2. **Rate limit.** Use `REMOTE_ADDR` only, and trust `X-Forwarded-For` only behind a known proxy. Store SHA-256 of the IP
   salted with the secret. Suggested limits: RFQ 3 per 10 min, contact 5 per 10 min,
   plus a global daily cap. Over the limit, return `429 { code: "rate_limited" }`.
3. **Spam checks.**
   - Honeypot field `website`: if filled, return a plain success with a fake reference and send nothing (same as today).
   - Minimum time to fill the form (render timestamp; a weak signal).
   - Optional **Cloudflare Turnstile**, verified server-side. This adds a third-party script and needs a privacy-policy update.
4. **Field validation.** Mirror the zod rules: lengths, `filter_var(FILTER_VALIDATE_EMAIL)`,
   and a fixed `category` list. Reject CR/LF in any value used in a mail header
   (name, email, subject) to block header injection. Return
   `400 { message, fieldErrors }` with the same keys the form already renders.
5. **File checks.** These run only when `uploads_enabled`; otherwise any file returns `422` with a plain message.
   - At most 3 files, each `UPLOAD_ERR_OK`, `is_uploaded_file()`, non-empty, combined ≤ 20 MB.
   - Extension allowlist `.pdf .docx .xlsx .jpg .jpeg .png`, case-insensitive, last extension only.
     Reject double extensions such as `x.php.pdf`.
   - `finfo` MIME and magic bytes must agree with the extension:
     - PDF: `%PDF-`
     - JPEG: `FF D8 FF`
     - PNG: `89 50 4E 47 0D 0A 1A 0A`
     - DOCX/XLSX: `PK\x03\x04`, then open with `ZipArchive`. `[Content_Types].xml` must declare the matching
       wordprocessingml/spreadsheetml main part. Reject `vbaProject.bin` and macro content types
       (`.docm`/`.xlsm` disguised). Cap entry count and total uncompressed size to stop zip bombs.
   - Optionally re-encode images with GD to strip metadata and embedded payloads.
   - Never use the client filename on disk. Store a random ID, and keep a sanitised
     display name (basename, safe characters, ≤ 100 chars) only in `meta.json`.
6. **Quarantine and scan.** Move each file to `storage/quarantine/` (0600) and scan it.
   - **Fail closed:** an infected file, or a scanner that is missing, times out or errors, returns `422` (infected) or
     `503` (scanner unavailable). Then delete the quarantine copies and send no email.
   - Never "accept now, scan later".
7. **Store.** Move clean files to `storage/attachments/<reference>/` and write
   `meta.json`:
   - `reference`, `created_at`, `expires_at` (`created_at + retention_days`)
   - per file: `id`, `display_name`, `size`, `sha256`, `mime`
8. **Notify.** Send through PHPMailer with authenticated SMTP to `recipient`.
   - `Reply-To` is the validated customer email. `From` is the domain mailbox (needed for SPF/DKIM/DMARC alignment).
   - Plain-text body (plus an escaped HTML part if wanted), with every user value escaped.
   - One link per file:
     `https://…/api/attachment?ref=…&f=…&exp=<unix>&sig=<HMAC-SHA256(ref|f|exp)>`.
     Link TTL is `link_ttl_days`, never longer than retention.
   - Files are not attached to the email, which keeps them out of mailbox backups and forwards.
9. **Confirm.** Return `200 { message, reference, mode: "provider" }` **only after**
   `PHPMailer::send()` returns true.
   - If sending fails: delete the stored attachments, log the error (no PII beyond the reference), and return
     `503 { code: "provider_error", message: "…please email info@draisenergy.com" }`.
   - An optional acknowledgement email to the customer is best-effort. Its failure must not turn a delivered
     enquiry into an error.

The contact flow is steps 1–4, 8 and 9, with no files.

### Protected download (`api/attachment.php`)

- Recompute the HMAC and compare with `hash_equals`. Check that `exp` is still in the future, the
  reference and file exist, and `meta.json` hasn't expired.
- Bad signature or unknown file returns `404`. An expired link returns `410`. Both use a generic body, so the response reveals nothing about which files exist.
- Stream the file with these headers:
  - `Content-Type: application/octet-stream`
  - `Content-Disposition: attachment; filename*=UTF-8''<display_name>`
  - `X-Content-Type-Options: nosniff`
  - `Cache-Control: no-store`
  - `Content-Security-Policy: sandbox`
- Log each access (reference, file id, hashed IP, time).
- Defence in depth (recommended): protect `api/attachment.php` with cPanel Directory Privacy (HTTP auth for
  staff). Then a forwarded email link alone isn't enough to download.

### Retention

Daily cron job: `php ~/drais_forms/bin/cleanup.php`.

- Delete `attachments/<ref>/` where `expires_at < now` (`retention_days`, default 30).
- Delete quarantine files older than 24 h, and rate-limit rows past their window.
- Write a one-line summary to the log. Email an alert if the job fails or finds unreadable entries.

## 5. Frontend changes needed (small; after the backend is approved)

- **RFQ form encoding:** send `multipart/form-data` (`FormData` directly) instead of JSON. The Next route reads
  `request.formData()`. It keeps rejecting files with `422` ("uploads are not enabled on this
  deployment"), so Vercel behaviour stays honest.
- **Upload flag:** gate the attachment input on `NEXT_PUBLIC_UPLOADS_ENABLED`.
  - Off: keep today's behaviour of blocking submission with a clear message, or hide the input.
  - On: remove the block.
  - Never show "attached" for files that were not sent.
- **Non-JSON responses:** handle them (Apache 404/413 HTML pages). Show "We couldn't submit your
  request — please email info@draisenergy.com" rather than "Network error".
- **Customer-facing copy:** replace the current attachment hint, which mentions the "cPanel handler" and the "JSON API",
  with plain wording.
- **Tests:** add a Playwright project that runs the static `out/` behind local Apache+PHP (Docker), alongside the
  existing `next start` project.

## 6. cPanel settings required

| Setting | Value |
|---|---|
| PHP version | **8.3+** (8.1 is end-of-life; 8.2 security support ends Dec 2026) |
| Extensions | `fileinfo`, `openssl`, `zip`, `pdo_sqlite`, `mbstring`, `curl`, `gd` (or `imagick`) |
| `file_uploads` | On |
| `upload_max_filesize` | 20M |
| `post_max_size` | 25M (20 MB files + form fields + multipart overhead) |
| `max_file_uploads` | ≥ 5 (app enforces 3) |
| `max_input_time` / `max_execution_time` | 60 / 60 (scan time) |
| `memory_limit` | 128M minimum (256M if images are re-encoded) |
| `display_errors` / `log_errors` / `expose_php` | Off / On / Off |
| Writable dir outside `public_html` | `~/drais_forms/storage` |
| Cron | Daily job for `bin/cleanup.php` |
| `.htaccess` | `mod_rewrite` + `AllowOverride` sufficient for the rules above |
| SMTP | Authenticated domain mailbox (e.g. `no-reply@`), STARTTLS 587 or SSL 465 |
| DNS | SPF, DKIM (cPanel Email Deliverability), DMARC `p=none` → tighten later. Gmail recipients reject or spam-folder unaligned mail |
| ModSecurity | Confirm it doesn't block multipart uploads to `/api/*`; whitelist rules if it does |
| Scanning | `clamd` socket or `clamdscan` callable from PHP (`proc_open` not disabled), **or** approved scan API |

## 7. Dependencies and blockers

| Item | Why it blocks | Fallback |
|---|---|---|
| **Malware scanning** | Shared cPanel often lacks user-accessible ClamAV. Running `clamscan` per request loads ~1 GB of signatures and usually breaks shared memory/CPU limits. | Scan API with a data-processing agreement (customer documents leave the host — needs sign-off). Otherwise **keep uploads disabled** and accept text-only RFQs. |
| PHP ≥ 8.3 + extensions | Validation, ZIP inspection, SQLite rate limits | Host upgrade, or a different plan |
| SMTP + SPF/DKIM/DMARC | Without these, notifications to the testing Gmail inbox will land in spam or be rejected | Transactional mail API (Postmark, SES) over HTTPS |
| Storage outside docroot | Without it, documents can't be kept private | No uploads |
| Cron | Without it, nothing enforces 30-day retention | No uploads |
| `proc_open` / sockets | Needed by the ClamAV integration | Scan API |
| Account history | `CMS_AND_DEPLOYMENT.md` notes a compromised `.com` history. Audit the account (old WordPress files, cron jobs, mail forwarders) before putting customer documents on it | Fresh account |
| Composer on host | Needed for PHPMailer | Vendor PHPMailer into the deploy artifact |

## 8. Test plan

Run on a **staging subdomain on the real host**. Local Docker covers logic only, not host limits, mail or scanning.

### Valid submissions
- Contact form with all fields, then with only the required fields: 200, reference shown, email received, Reply-To correct.
- RFQ without files: 200, all fields (manufacturer, quantity, Incoterms, message) appear in the email.
- RFQ with 1, 2 and 3 files, one of each type (PDF, DOCX, XLSX, JPG, PNG): each link downloads a byte-identical file (compare SHA-256).
- RFQ at exactly 20 MB combined: accepted.
- Unicode and long (100+ character) filenames: display names are sanitised and the download name is correct.

### Invalid files
- 4 files: 400/422, nothing stored.
- 0-byte file: rejected.
- `.exe` renamed `.pdf`: rejected (magic mismatch).
- HTML renamed `.png`: rejected.
- SVG: rejected.
- `.docm`/`.xlsm` renamed `.docx`/`.xlsx`: rejected (macro content type).
- DOCX containing `vbaProject.bin`: rejected.
- Zip bomb disguised as DOCX: rejected within limits, with no memory exhaustion.
- `invoice.php.pdf`, `../../x.pdf`, filenames containing NUL/CR/LF: rejected or neutralised. Nothing is written outside the store.
- EICAR test file: scanner rejects it, quarantine is emptied, no email is sent.

### Oversized uploads
- 21 MB combined: 413/422 with a friendly message in the form.
- One 30 MB file (over `post_max_size`): server returns 413, and the form shows a readable message, not "Network error".
- Slow upload past `max_input_time`: clean failure, no partial files left in quarantine.

### Malicious input
- `<script>` and HTML in every field: shown escaped in the email and in any HTML response.
- CRLF in name, email or subject: rejected (no header injection; check raw headers).
- Over-length fields: 400 with `fieldErrors`.
- Wrong content type, malformed JSON, GET/PUT requests: 400/405.
- Cross-origin POST from another origin: 403.
- Honeypot filled: 200 with a fake reference, no email, nothing stored.
- 6 contact requests within 10 min: the 6th returns 429. Rate-limit state survives across PHP workers.
- Direct requests to `~/drais_forms/...`, `/api/` listing, `/api/anything-else`, `/.htaccess`: 404/403.

### Email failure
- Wrong SMTP password: 503 `provider_error`, the form shows the error with the fallback address, files are deleted, and the log records the reference.
- SMTP host unreachable or port blocked: same, with the response within timeout (set PHPMailer `Timeout` ≈ 15 s).
- Scanner unavailable (stop clamd or revoke the API key): 503, fail closed, no email.
- Storage not writable or disk full: 503, no false success.
- Customer acknowledgement email fails while the staff notification succeeds: still 200.

### Attachment access
- Valid link within TTL: download works, and the response headers match §4.
- Tampered `sig`, `ref`, `f` or `exp`: 404.
- Link after `exp`: 410.
- Link for a reference purged by cron: 404.
- With Directory Privacy enabled, a request without staff credentials: 401.
- Cron: backdate `expires_at`, run `cleanup.php`, and confirm the directory is gone and the log line is written. Also confirm that quarantine files older than 24 h are removed.

### Regression
- `pnpm build`, `pnpm test:e2e` (Vercel/Next path) still pass.
- `pnpm build:static` plus the Apache+PHP Playwright project: both forms reach PHP and none of the routes 404.

Cutover to the real Drais recipient only after every section passes on staging and
the results are recorded.
