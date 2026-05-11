# Production Readiness Audit — PayBoom

## Summary

This repo is primarily a static marketing site (HTML/CSS/JS) plus an optional PHP endpoint that proxies contact-form submissions through reCAPTCHA verification and forwards valid leads to formsubmit.co.

Before production, the biggest gaps are:

- Deployment clarity (static hosting vs. PHP runtime) and a recommended AWS reference architecture.
- Hardening the `/server/lead.php` endpoint (method enforcement, input limits, hostname/action validation, sensitive file exposure, logging hygiene, and rate-limiting storage).
- Moving security controls from “best-effort meta tags” to real HTTP response headers at the edge (CloudFront) and tightening CSP (removing `unsafe-inline`).
- Compliance and privacy posture (cookie consent should actually gate analytics/third-party scripts; log retention/IP handling).
- Basic production hygiene: remove committed operational data (`ratelimit.json`), avoid storing secrets in web root (`.env`), and add missing config example referenced in documentation.

## Current State Analysis (Grounded)

### Frontend

- Static pages: [index.html](file:///workspace/index.html), [styles.css](file:///workspace/styles.css), [script.js](file:///workspace/script.js), internal pages like [tarjetas.html](file:///workspace/tarjetas.html), [terminos.html](file:///workspace/terminos.html), etc.
- Three.js is self-hosted as [three.module.js](file:///workspace/vendor/three.module.js) and loaded via an inline `importmap` in `index.html`.
- A cookie banner stores consent in `localStorage` (`payboom_cookies_v1`), but it does not currently gate analytics / third-party scripts.
- `index.html` contains CSP/permissions/XFO as `<meta http-equiv=...>` fallbacks; these are weaker than real HTTP headers and differ slightly across pages (e.g. `index.html` allows `'unsafe-inline'` in `script-src`).
- Google Tag Manager appears only as the noscript iframe, and it appears twice in `index.html` (once in `<head>`, once in `<body>`). There is no GTM `<script>` snippet visible in the inspected files.

### Backend (Lead proxy)

- [server/lead.php](file:///workspace/server/lead.php) verifies reCAPTCHA v3 via `https://www.google.com/recaptcha/api/siteverify`, rate-limits per IP with a file-backed JSON store, and forwards the sanitized payload to formsubmit.co.
- [server/lead_enterprise.php](file:///workspace/server/lead_enterprise.php) uses Google reCAPTCHA Enterprise via the Google Cloud PHP SDK (Composer-managed).
- `server/README.md` references `config.example.php`, but that file is not present (not found at `/workspace/server/config.example.php`).
- [server/ratelimit.json](file:///workspace/server/ratelimit.json) is committed and contains operational data (IP + timestamps). In production this file also risks being web-accessible if the server serves it.
- `lead.php` attempts to load `../.env` (project-root `.env`). In production, storing `.env` in a web-accessible folder is a common security risk unless the web server explicitly blocks it.
- Both endpoints write `recaptcha.log` into `/server/` (web-accessible directory unless blocked). Logs include IP addresses (privacy + exposure risk).

## Assumptions & Decisions (From User)

- Hosting is on AWS (client already uses AWS).
- Contact form should keep using formsubmit.co as the destination (no CRM/backend migration for now).
- Production reCAPTCHA should be v3 standard (not Enterprise).
- Production primary domain is `payboom.io`.

## Proposed Changes (What/Why/How)

### 1) Deployment Architecture on AWS (Decision-Complete Recommendation)

**Recommended (low ops):**

- Frontend: S3 (static website origin) + CloudFront distribution.
- Contact endpoint: AWS Lambda + API Gateway (or Lambda Function URL) implementing the same behavior as `server/lead.php` (reCAPTCHA verify + forward to formsubmit), behind the same CloudFront domain (via `/api/lead` or similar).

Why:

- Removes the need to run PHP at all; eliminates file-based rate-limit state; reduces attack surface.
- Allows consistent security headers, WAF, bot control, and throttling at the edge.

If you must keep PHP:

- Put `server/` behind an ALB on ECS Fargate (PHP-FPM + nginx) or a minimal EC2/Lightsail instance.
- Ensure web server blocks access to `*.log`, `ratelimit.json`, and any `.env`-like files; store secrets in SSM/Secrets Manager; move mutable files outside docroot.

### 2) Tighten CSP and Security Headers (Frontend + Edge)

**Goal:** enforce real HTTP response headers at CloudFront (Response Headers Policy), not meta tags.

Changes:

- Remove inline `importmap` and replace with direct module import so CSP can drop `script-src 'unsafe-inline'`.
  - Example direction: change [script.js](file:///workspace/script.js) to import Three.js via an explicit path (e.g. `/vendor/three.module.js`) and remove the importmap block from HTML.
- Standardize security headers across all pages:
  - `Content-Security-Policy` (strict, no `unsafe-inline`, include only required origins)
  - `Strict-Transport-Security` (HSTS, preload consideration)
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy` minimized
  - `Cross-Origin-Opener-Policy` / `Cross-Origin-Resource-Policy` if compatible with required embeds

### 3) Cookie Consent That Actually Gates Third-Party Scripts

Currently consent is stored, but third-party scripts (reCAPTCHA / GTM / analytics) are not gated in a policy-driven way.

Changes:

- Load reCAPTCHA only when needed (already partially done), but ensure it is disabled when the user rejects cookies if the policy requires it.
- If GTM/GA is required, load it only after consent and avoid duplicating GTM noscript in `<head>`.
- Align `cookies.html`/`privacidad.html` wording with actual behavior (what runs before/after consent).

### 4) Hardening the Lead Endpoint (If Keeping PHP)

For [server/lead.php](file:///workspace/server/lead.php):

- Enforce `POST` only; reject other methods early.
- Add a request body size cap (server config + app-level guard).
- Validate:
  - `action` returned by reCAPTCHA (`contact_form`) matches expected
  - `hostname` matches `payboom.io` (or allowlisted hostnames)
- Reduce information leakage:
  - Do not return full reCAPTCHA response details to the client.
  - Avoid returning score to clients unless needed.
- Improve rate limiting:
  - Replace file-backed JSON with DynamoDB (IP key + TTL) or at minimum ensure the file is not web-accessible and is not committed.
- Logging:
  - Write logs outside docroot; rotate; define retention; avoid storing raw tokens; consider hashing IPs if not strictly needed.
- Add timeouts to all outgoing HTTP calls (reCAPTCHA and formsubmit) and handle non-2xx responses deterministically.

For [server/lead_enterprise.php](file:///workspace/server/lead_enterprise.php) (if ever used):

- Do not return exception messages to the client (currently returns `$e->getMessage()`); return a generic error ID and log server-side.
- Require and validate `site_key` consistently; consider allowlisting the expected site key(s).

### 5) Repo Hygiene and Missing/Incorrect Artifacts

- Stop committing mutable runtime files:
  - remove `server/ratelimit.json` from version control and add ignore rules.
  - ensure `recaptcha.log` is never committed.
- Add the missing `server/config.example.php` referenced by [server/README.md](file:///workspace/server/README.md), or update the README to match reality.
- Add production essentials for a marketing site:
  - `robots.txt`, `sitemap.xml`, `404.html`
  - `security.txt` (well-known)
  - consistent canonical URLs / OpenGraph / Twitter cards (optional but recommended)

## Implementation Steps (Executor Checklist)

1. Choose AWS topology:
   - Preferred: CloudFront+S3 for static + Lambda endpoint for leads.
   - Alternative: ECS/EC2 for PHP endpoint.
2. Apply frontend changes to remove inline importmap and harden CSP accordingly.
3. Implement consent-gated loading for GTM/analytics (if required) and ensure cookie policy matches behavior.
4. Harden backend (either:
   - implement Lambda lead handler with DynamoDB-based rate limiting; or
   - harden `server/lead.php` and move state/logs out of docroot).
5. Add missing artifacts and repo hygiene updates (ignore runtime files).
6. Configure CloudFront response headers policy and (optionally) AWS WAF rules for bot mitigation/throttling.

## Verification Steps

- Manual:
  - Verify contact form submission succeeds end-to-end and fails safely without leaking details.
  - Verify rate limiting triggers at expected thresholds.
  - Verify reCAPTCHA hostname/action validation works on `payboom.io`.
  - Verify cookies banner choice actually changes whether GTM/analytics scripts load.
- Security checks:
  - Confirm `ratelimit.json` and `recaptcha.log` are not web-accessible.
  - Confirm `.env` is not present in web root (or is blocked by the server) and secrets come from AWS Secrets Manager/SSM.
  - Confirm CSP is enforced as an HTTP header and has no `unsafe-inline`.
- Observability:
  - Confirm logs and metrics exist for lead submissions, failures, and throttling (CloudWatch / ALB logs).

