# CarTyres.ng deployment and compatibility report

17 December 2026 · Hold release. Local Node validation only.

## Isolation and scope

Base main 6e551184be8151486e9c6d3a1359cbd19c5c9c49. Changes confined to codex/hostinger-migration. No DNS, production writes, Lovable settings, server changes or destructive operations. Lovable integration files and default build remain available. Editor sync and production login were not exercised. The local key carlots_hostinger_codex has no matching user SSH config. Multiple known hosts exist. Confirm the authorized account, host, port and key before connecting.

## Build and compatibility

Bun 1.4.5 installed 461 packages from the frozen lock. An early build during installation encountered a Zod resolution error. Completed installation resolved it. Node 24.24.0 on Windows x64 built Nitro 3.0.260603-beta with NITRO_PRESET=node-server. Start with node .output/server/index.mjs. Rebuild on target Linux architecture. The local archive contains public source Supabase configuration and staging flags. Keep offline for inspection and never expose it as staging.

- @lovable.dev/vite-tanstack-config 2.28.0 still supplies build plugins, aliases and Nitro. Node hosting works outside the editor. Full independence from the package registry would require replacing this build dependency.
- @lovable.dev/cloud-auth-js and the generated wrapper remain the default Google flow. VITE_INDEPENDENT_AUTH=true selects direct Supabase OAuth. Email/password already uses Supabase. Configure independent Google credentials, redirect allowlist and SMTP. Preview storage and error hooks remain for Lovable. Keep .lovable metadata.
- AI defaults to Lovable gateway and LOVABLE_API_KEY. Set trusted AI_ENDPOINT, AI_API_KEY and AI_MODEL together for a compatible chat completions endpoint. Validate recommendations and errors before enabling. Cron helper references LOVABLE_CRON_SECRET and LOVABLE_CRON_SECRET_PREVIOUS. Verify schedules separately. Catalogue POST now requires CATALOGUE_IMPORT_KEY even for empty tables, closing the open bootstrap path on this branch.
- 13 managed asset manifests resolved at their original /__l5e/assets-v1/ paths. Three branding files and ten brand logos match expected size and MIME. SHA-256 inventory in deploy/assets.json. Seven ordinary repository images include universal-tyre.png, used because all 585 public products lack image_url. No unique product photos inferred. Check private buckets and unreferenced objects against an authorized inventory.

## Data and Auth rehearsal

Public JSON snapshot from nine paginated GET queries ordered by ID. Counts are 585 products, 79 brands, 303 sizes, 99 makes, 1,516 models, 2,580 fitments, 150 external offers and zero visible fitment variants or product variants. External offers expose only eight authorized columns. Keep them separate from inventory. This snapshot spans separate requests and excludes private rows and source URLs restricted by grants. Never use it as a full restore.

1. Obtain a read-only source service and new isolated Supabase target. Run bash deploy/export-db.sh NEW_DIRECTORY with PGSERVICE on encrypted storage. Review the archive inventory, extensions, functions, triggers, policies, grants and counts. Capture custom roles, provider configuration, SMTP, Edge Functions, schedules, secrets and bucket bytes separately. No Edge Function source directory was present.
2. Compare the five chronological supabase/migrations files and two drizzle/migrations files against the dump. Use one reviewed schema path. Drizzle restricts external offers and adds app_role, has_role, user_roles, variants and audit tables. Verify touch_external_tyre_offers_updated_at and its trigger. Do not replay policy drops or seed data against a populated target.
3. In a matching empty target use a reviewed restore list. Retain target platform schemas and ownership. Import compatible Auth user and identity data preserving UUIDs and password hashes before dependent public rows. Check MFA compatibility, exclude old sessions and tokens, rotate keys and require fresh sign-in. Use masked test identities for staging. Restore foreign keys, sequences, grants, RLS and functions. Copy storage bytes through authorized storage APIs and compare hashes. Do not restore storage metadata alone.
4. Compare counts and key sets, verify constraints and test anon, ordinary user, admin and service roles. Confirm anonymous writes fail, audit data stays private and pricing updates are limited to admins. Test login, reset, OAuth, cart, search, fitment, AI and protected import only on isolated data. Require separate approval for production migration or destructive cleanup.

## Hostinger staging runbook

Inspect OS, architecture, resources, listeners, existing virtual hosts, units, firewall and backups first. Reserve unused loopback ports 39175 and 9443. Adapt templates if occupied. Preserve existing SSH rules and services. No new inbound ports required. Use SSH forwarding to 9443 and a local staging.cartyres.ng mapping. Provision a trusted private staging certificate and bcrypt password file readable by Nginx under /etc/ctstage. Validate nginx -t before reload. Verify anonymous 401, authenticated HTTPS and noindex. Basic auth uses Authorization, so VITE_STAGE_PROXY=true sends staff tokens through X-Stage-Authorization for the proxy to restore. Leave this flag off outside this proxy.

Install Node 24 at /usr/bin/node, Nginx and restic as appropriate. Create dedicated ctstage user and writable /srv/ctstage/releases plus parent for atomic current link. Install deploy/ctstage-release as root-owned executable in /usr/local/bin. Permit only passwordless restart of ctstage.service via sudo. Install unit and stage.conf under a unique ctstage.conf. Keep /etc/ctstage.env root-only with matching isolated SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, SUPABASE_PROJECT_ID and VITE_ equivalents. Use target-only SUPABASE_SERVICE_ROLE_KEY and separate server secrets. Never place private keys in VITE variables.

Configure GitHub environment cartyres-stage with reviewers, variables STAGE_ID, STAGE_HOST, STAGE_PORT and secrets STAGE_PUBLISHABLE_KEY, STAGE_SSH_KEY, STAGE_KNOWN_HOSTS. Pin host keys independently. Only set repository variable CARTYRES_STAGE_ENABLED=true after isolation checks. Workflow builds and tests on Linux using the staging catalogue, streams a release over SSH and switches the staging symlink. Failed sitemap health checks attempt previous release recovery. Verify rollback manually before promotion. No main branch trigger.

Use journalctl -u ctstage and dedicated Nginx logs with rotation. Configure encrypted off-host RESTIC_REPOSITORY and RESTIC_PASSWORD_FILE, schedule deploy/backup.sh nightly and monitor failures. Back up database and storage separately. Rehearse restore into an empty location. No automatic pruning. No server, TLS, firewall, backup, workflow execution or recovery verification has occurred.

## Test evidence

Local HTTP suite covers 18 HTML routes, robots.txt, six XML endpoints, five exact 301 targets and 13 byte-verified assets. Sitemap index lists five categories with 34 page, 79 brand, 585 product, 303 size and 1,615 vehicle entries. Canonical markers were absent in sampled brands directory and product HTML. Compare rendered metadata and JSON-LD with live pages before release. No SEO routes or sitemap origin changed. HTTP checks do not establish browser interaction, complete URL parity, authenticated behavior, provider availability or load capacity. Full acceptance remains pending.
