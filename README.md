# Siddharth V.S. — portfolio

A React 19 / TanStack Start portfolio with Tailwind v4, lazy-loaded React Three Fiber, persistent draft/published content, private image storage, administrator content management, enquiries, and consent-based feedback moderation.

## Stack compatibility

This project uses Lovable's supported TanStack Start framework, **not Next.js**. The configured production target is Lovable's edge hosting. Publishing through Lovable is the verified deployment path. A Vercel deployment would require changing the Nitro deployment adapter to a compatible Vercel target, configuring a separately accessible backend and all auth redirect URLs, and testing SSR, server functions, sign-in and storage again. No Vercel deployment or free `vercel.app` URL was created or verified here; do not assume the current deployment configuration is Vercel-ready.

## Run locally

1. Install Bun, clone the repository, and run `bun install`.
2. Copy `.env.example` to a local `.env` and supply your backend environment values. Never commit secrets.
3. Run `bun run dev` (the hosted Lovable workspace runs on port 8080).
4. Run `bun run test` for rule and route tests.
5. `bun run build` creates the configured production output outside this managed editing environment.

Lovable Cloud generates and manages this project's backend connection and runtime secrets. Managed service credentials are not available to copy out of Cloud. For independent self-hosting, provision a backend you control; do not export or expose Cloud service secrets.

## Database and initial content

Applied SQL migrations are in `drizzle/migrations/`; do not edit already-applied migration files or their journal. The migrations create:

- `content_versions`: separate `draft` and `published` JSON documents.
- `portfolio_entries`: real projects/collaborations with tags, optional links, case studies, image paths, display order, publication and featured flags.
- `submissions`: private feedback/enquiries, consent and review status.
- `profiles`, `user_roles`, `admin_allowlist`: private profile data and server-controlled administrator authorization.
- `form_rate_limits`: durable, atomic hourly submission limits.

Initial content lives in `src/lib/portfolio-content.ts`. `bun scripts/seed-content.ts` inserts the supplied initial content only when rows do not already exist. It requires server-side backend credentials in an independent environment; it is never called on page load. It has already been run for the connected Cloud instance. No fake projects, collaborators or testimonials are seeded.

The migration service prohibits data seeding inside schema migrations, so the explicit, idempotent seed script is separate from schema SQL.

## Storage

The `portfolio-media` bucket has already been created through Cloud's storage API as **private**, accepting only JPEG, PNG and WebP, max 5 MB. Workspace policy blocked public buckets. For an independent backend, create a bucket with the same settings through its Storage API before applying the image policies. SQL migrations do not create buckets.

Uploads require an authenticated administrator. Public page reads sign only image paths referenced by published content/entries, with one-hour expiry. Admin-only/draft media paths are not exposed by public functions. Uploads use random filenames; images are not persisted in the app filesystem. Replaced media is retained to avoid breaking drafts; administrators should periodically remove unused objects in Cloud's storage view. Avatar is private admin profile data, separate from the public profile image.

## Deliberate administrator setup

Public signup is disabled. Only the supplied owner email is in the server-controlled allowlist. A setup invitation has been sent to that email. Open the invitation, set a password at `/reset-password`, then sign in at `/auth` or open `/admin`. Password reset is also available from the sign-in page.

For subsequent administrator provisioning:

1. Deliberately add the exact lowercase email to `admin_allowlist` through an authorized database operation.
2. In Lovable **More → Users → Add user**, invite that account using the public `/reset-password` return page, or create the account deliberately.
3. A confirmed allowed user receives the admin role through an Auth lifecycle trigger. Existing confirmed accounts can be granted the role only by an authorized database operation. There is no browser-accessible role-assignment feature.
4. Keep signup disabled; never derive roles from editable profile metadata.
5. In **More → Users → Auth settings → Advanced**, verify that the published origin and `/reset-password` are allowed redirect destinations after publication or a domain change. Preview invitation delivery was accepted by the service, but the owner's inbox delivery, link acceptance and personal password login remain unverified until the owner completes them.

## Managing the website

- **Content**: edit hero, about, impact, training, expertise, work/feedback/contact introduction and empty-state copy, SEO, navigation/section visibility and order, social links, and 3D intensity.
- **Save draft** does not change the public website. **Preview** renders draft text and settings using current published projects/media. Draft image preview is not signed until published. **Publish website** updates public content without redeployment.
- **Projects / Collaborations**: add real entries, upload images, edit tags/case studies, set order/featured flags, publish/unpublish and delete with confirmation.
- **Feedback**: review private messages. Approval is blocked without publication consent. Reject, hide, or delete entries. Public reads expose only names, organization and messages for feedback with both consent and approval; never emails.
- **Enquiries**: review messages, mark read, open an email reply in your mail application, or delete permanently.
- **Profile**: save private admin display name and avatar upload path.

Core public presentation labels (for example form field labels, section-number eyebrows, status messages, decorative scene captions) are currently defined in the source, not in the dashboard. All supplied personal narrative, impact figures, section body content and project/collaboration records are editable. Profile preferences have a persisted column but no preference controls yet. Full editorial control over every UI label and custom per-page SEO overrides would require a follow-up extension.

## Security and spam controls

Every management function validates input and verifies an authenticated database-backed `admin` role. RLS also restricts management and private reads. Public content reads use the publishable client and RLS, not service-role reads. The service client is loaded only inside handlers for trusted public submission persistence and approved media signing.

Public forms use a honeypot, validated length/email rules, and an atomic database rate limit of five messages per hashed source IP per hour. Raw IPs are not stored. In local development, where trusted hosting IP headers are absent, submissions share one `unknown` bucket. This is practical baseline protection, not a substitute for provider-level anti-bot/WAF protection. Login uses Cloud Auth's hosted throttling and leaked-password protection. No custom CAPTCHA or paid API is required. Cross-site server functions are protected by the framework CSRF middleware. No HTML from user content is rendered as executable markup.

`list_public_feedback` is intentionally security-definer with a fixed search path and safe projected fields; it is the only public feedback read function. `has_role` is intentionally callable by authenticated users for authorization/RLS. Rate limits and allowlist intentionally have no public policies.

## SEO, accessibility and performance

Each content route has distinct title/description and Open Graph metadata. `/sitemap.xml` includes visible content routes; `public/robots.txt` excludes administration/auth. The abstract 3D visual is generated locally, not a hosted cover photograph, so no placeholder social image is tagged. Hosting can provide a screenshot-based social preview.

The scene loads only after hydration/WebGL detection, with a static fallback and capped pixel ratio. Reduced-motion preference stops scene animation and removes CSS motion. All page text stays visible without animation. Fonts load with document-head links; body text uses semantic tokens. Mobile navigation has accessible names and expanded states. Forms retain standard labels, validation and keyboard behavior.

## Free-tier and operational considerations

No paid APIs, premium UI libraries or paid domain are required. Lovable Cloud compute/storage/requests and hosting have their own usage/billing allowances; **unlimited free operation is not promised**. External hosting/backend free-tier quotas, inactivity, bandwidth, database size, file storage and auth email limits vary over time. Check each provider's current terms before an independent deployment. Vercel Hobby eligibility and commercial-use terms must be checked for this entrepreneurial portfolio; it is not guaranteed eligible. Never bypass inactivity or usage limits.

Monitor uploaded images, message volume, storage use, auth email delivery and backups. Rate-limit rows are durable but not auto-pruned; no recurring paid background jobs are installed. Public query caching is 30 seconds; mutations invalidate local queries and fresh page loads fetch the newest published content.

## Verified journeys

- Public SSR pages, desktop and mobile 3D rendering, mobile navigation and no horizontal overflow.
- Enquiry and consented feedback submission success states, persisted and read back through dashboard.
- Temporary test-admin access, public content publication/read-back, project creation/read-back/deletion, consent-based feedback approval/public read-back, hiding/removal, enquiry review/deletion, private profile update and logout/protected redirect.
- Rule tests cover supplied impact values, consent/approval gating, email requirement, safe links and image size/type restrictions.

Temporary entries/messages were deleted after tests. Tests ran as a temporary account, **not as the owner**. Owner invitation completion, password recovery email delivery, actual uploaded-image rendering, and Vercel deployment are not yet verified. The site is not yet published.

## Add real material later

- A real profile photograph and private admin avatar.
- Project titles, screenshots, descriptions, links and optional case studies.
- Actual collaborators/workshops, permitted organization images and links.
- Genuine feedback with explicit consent.
- Optional contact email/phone and additional social profiles if you want them public.
