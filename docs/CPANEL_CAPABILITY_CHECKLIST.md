# cPanel capabilities to confirm (before PHP RFQ backend)

Do not implement or cut over the production PHP quotation handler until these are answered by the host or control panel.

1. **PHP version** — 8.3+ available (8.1 is end-of-life)? `fileinfo`, `openssl`, `zip`, `pdo_sqlite`, `mbstring`, `curl`, `gd` enabled?
2. **Upload limits** — `upload_max_filesize` and `post_max_size` ≥ 20 MB (+ headroom)?
3. **Outbound mail** — SMTP sockets allowed, or only `mail()`? Can we authenticate as a domain mailbox?
4. **DNS mail auth** — SPF / DKIM / DMARC for the sending domain?
5. **Private storage** — Writable directory **outside** `public_html` for customer uploads?
6. **Cron** — Scheduled job for 30-day retention deletion?
7. **`.htaccess`** — Allowed for HTTPS redirect, cache headers, and blocking script execution?
8. **Malware scanning** — ClamAV or approved external scan API? If neither, approve managed object storage + scan.
9. **Deploy path** — SFTP/rsync (or API) suitable for CI atomic deploys of `out/`?
10. **Node.js** — Setup Node.js App / Passenger available? (Still useful to know; default remains static.)

Related design: [CMS_AND_DEPLOYMENT.md](./CMS_AND_DEPLOYMENT.md).
