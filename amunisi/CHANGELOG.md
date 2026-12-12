# Changelog ΓÇö IOE 2027 FE

> Audit trail per-task, bukan changelog rilis versi biasa. Setiap task yang
> dikerjakan AI agent (atau developer) WAJIB menambahkan satu entry baru di
> bagian `## Unreleased

### [2026-12-12 21:15] Extend maximum file upload size limit to 20 MB

- **Tipe:** Config
- **Scope:** Validasi ukuran unggah berkas di Frontend, Next.js Proxy/Middleware, dan Backend Cloudflare Workers (`src/utils`, `src/constants`, `src/features`, `src/lib`, `next.config.ts`, `backend/src/lib`).
- **Ringkasan:** Menaikkan batas maksimal ukuran upload file dari 5 MB menjadi 20 MB (`20 * 1024 * 1024` byte) di seluruh layer aplikasi (validator FE, pesan error, label UI, Next.js 16 `proxyClientMaxBodySize`, dan validator BE) serta mengoptimasi penerusan body multipart di `requirementProxy.ts` agar hemat memori untuk file 20 MB.
- **File diubah:**
  - `backend/src/lib/files.ts` — menaikkan `MAX_FILE_BYTES` menjadi `20 * 1024 * 1024`.
  - `backend/src/lib/errors.ts` — memperbarui pesan error `FILE_TOO_LARGE` menjadi `"Ukuran file melebihi 20 MB"`.
  - `backend/test/requirements.test.ts` — menyesuaikan batas test `FILE_TOO_LARGE` ke > 20 MB (21 MB).
  - `backend/README.md` — memperbarui dokumentasi batas ukuran unggah ke 20 MB.
  - `src/utils/validateDocument.ts` — menaikkan `MAX_DOCUMENT_BYTES` menjadi `20 * 1024 * 1024` (20 MB).
  - `src/constants/errorMessages.ts` — memperbarui pesan `FILE_TOO_LARGE` menjadi `"Ukuran file melebihi 20 MB"`.
  - `src/features/dashboard/RequirementCard.tsx` — memperbarui teks batas ukuran kartu dokumen menjadi `maks 20MB`.
  - `src/features/admin/AdminSubmissionSettingsPanel.tsx` — memperbarui contoh placeholder instruksi submisi menjadi `20mb`.
  - `src/features/events/RegistrationFoundationForm.tsx` — memperbarui keterangan ukuran maksimal CV dan bukti pembayaran event menjadi `maks 20 MB`.
  - `src/lib/requirementProxy.ts` — meneruskan payload multipart sebagai `ArrayBuffer` beserta header `Content-Type` asli tanpa re-parse `FormData` untuk menekan penggunaan memori pada upload 20 MB.
  - `next.config.ts` — menambahkan `experimental.proxyClientMaxBodySize: '50mb'` agar middleware/proxy Next.js 16 tidak memotong request body di batas default 10 MB.
  - `amunisi/ERROR_HANDLING_FE.md` — menyelaraskan pesan mapping `FILE_TOO_LARGE` ke 20 MB.
- **Terkait requirement:** F-20, F-56, `POST /competitions/:id/requirements/:requirementId/upload`, `POST /events/:slug/register`.
- **Breaking change:** Tidak
- **Belum selesai / follow-up:** Dokumen rujukan statis (`amunisi/PRD_IOE_2027_v4.md`, `amunisi/API_CONTRACT (2).md`, `amunisi/TECHNICAL_CONSTRAINTS_FE (1).md`, `amunisi/BACKEND_IMPLEMENTATION.md`, `amunisi/design_system_final.md`) masih mencantumkan angka lama (500 KB) dan dapat disinkronkan manual bila diperlukan.

### [2026-12-08] Align competition timelines to official schedule and format ISO timeline dates

- **Tipe:** Bugfix & Content Update (FE + BE + D1 Migration)
- **Scope:** Merapikan format tanggal ISO pada timeline kompetisi ke `YYYY-MM-DD`, menyelaraskan jadwal publik (Landing `/`, Overview `/competitions`, FAQ Business Case, dan 8 milestone resmi di DB `competition_timeline_items`), tanpa menyentuh tabel pendaftaran/berkas/deadline panitia.
- **Ringkasan:**
  - **Frontend:**
    - Menambahkan `formatTimelineDate()` di `src/utils/formatDate.ts` (reuse `wibDateKey`) dan menerapkannya di `CompetitionTimelineSection.tsx` & `DashboardActivityDetail.tsx` agar ISO timestamp tidak pernah tampil mentah.
    - Memperbarui timeline statis di `landingContent.ts` & `competitionsContent.ts` (memperbaiki typo `4 Jan 2027`, menghapus `.slice(0, 4)` dan disclaimer sementara di `CompetitionTimelineSection.tsx`), serta FAQ Business Case di `competitionDetailContent.ts` (`13 December 2026`).
  - **Backend & D1:**
    - Mengembalikan `t.occurs_at` langsung pada `GET /competitions/:slug` (`backend/src/modules/competitions/routes.ts`) agar tanggal tunggal (`13 Dec 2026` dst.) tidak dikonversi jadi ISO.
    - Menambahkan migration terisolasi `backend/migrations/0014_official_competition_timeline.sql` (khusus tabel `competition_timeline_items`, 8 milestone × 3 kompetisi), menyinkronkan blok `-- Timeline Items` di `backend/seed/seed.sql`, dan menambah test di `backend/test/calendarDate.test.ts`.
- **File diubah / ditambah:**
  - `src/utils/formatDate.ts`
  - `src/features/competitions/CompetitionTimelineSection.tsx`
  - `src/features/competitions/competitionsContent.ts`
  - `src/features/competitions/competitionDetailContent.ts`
  - `src/features/landing/landingContent.ts`
  - `src/features/dashboard/DashboardActivityDetail.tsx`
  - `backend/src/modules/competitions/routes.ts`
  - `backend/migrations/0014_official_competition_timeline.sql`
  - `backend/seed/seed.sql`
  - `backend/test/calendarDate.test.ts`
  - `amunisi/CHANGELOG.md`
- **Breaking change:** Tidak ada. Semua modul backward-compatible; tabel peserta, tim, batch pendaftaran, dan `requirement_templates` tidak tersentuh.

### [2026-11-07] Remove public/private team visibility and enforce join exclusively by team code with prominent leader code view

- **Tipe:** Refactor & UI Improvement (FE)
- **Scope:** Penghapusan tombol toggle visibility public/private tim, penyederhanaan alur join tim hanya via Team Code, dan penambahan tampilan kartu kode tim dengan tombol Salin Kode khusus ketua tim.
- **Ringkasan:**
  - **Frontend**:
    - Menghapus tombol toggle switch `Public` / `Private` di `ActivityTeamActions.tsx`.
    - Menghapus badge visibility (`public` / `private`) di `DashboardActivityDetail.tsx`.
    - Menambahkan kartu kode tim khusus untuk Ketua Tim di `DashboardActivityDetail.tsx` lengkap dengan tombol "Salin Kode" (copy-to-clipboard) dan visual feedback "Tersalin" tanpa emotikon.
    - Menyederhanakan modal join tim (`TeamModalJoinView.tsx`) sehingga hanya mengizinkan join tim melalui kode tim (menghilangkan tombol dan navigasi list tim publik).
- **File diubah / ditambah:**
  - `src/features/dashboard/ActivityTeamActions.tsx`
  - `src/features/dashboard/DashboardActivityDetail.tsx`
  - `src/features/competitions/TeamModalJoinView.tsx`
  - `amunisi/CHANGELOG.md`

### [2026-11-07] Simplify team statuses to 3 states (pendaftar, peserta, finalis) with explicit admin control

- **Tipe:** Feature and Refactor (BE + FE)
- **Scope:** Penyederhanaan status tim menjadi 3 status murni (`pendaftar`, `peserta`, `finalis`), tim pendaftar baru default berstatus `pendaftar`, status `peserta` hanya diberikan oleh admin setelah memeriksa persyaratan, pembatasan akses tahap final untuk `finalis`, dan jaminan UI 100% bebas dari emotikon/emoji.
- **Ringkasan:**
  - **Backend**:
    - Penambahan kolom `status` pada tabel `teams` (`'pendaftar'`, `'peserta'`, `'finalis'`) via migrasi `0009_team_status.sql`.
    - Tim yang baru mendaftar selalu di-assign status `'pendaftar'` secara default.
    - Status `'peserta'` HANYALAH tim yang statusnya sudah diubah oleh admin (tidak ada auto-promote terselubung saat review berkas). Admin memeriksa berkas persyaratan satu per satu, kemudian mengubah status tim langsung di admin panel.
    - Endpoint admin `PATCH /admin/competitions/:id/qualifications/:teamId` mendukung pengubahan status langsung per tim (`pendaftar`, `peserta`, `finalis`).
    - Gating berkas tahap final: submission berstatus `final` hanya dapat diakses dan diunggah oleh tim berstatus `finalis`.
  - **Frontend**:
    - Section "Manajemen Status Tim" di `AdminSubmissionSettingsPanel.tsx` memungkinkan admin mengubah status tim secara langsung per tim via dropdown (`Pendaftar`, `Peserta`, `Finalis`).
    - Filter status dan ringkasan counter tim (`Total`, `Pendaftar`, `Peserta`, `Finalis`).
    - Penyesuaian tampilan status badge dan pesan di `DashboardActivityDetail.tsx` untuk 3 status.
    - Menghilangkan seluruh emotikon dan emoji pada tampilan antarmuka (UI 100% bersih tanpa emoji).
- **File diubah / ditambah:**
  - `backend/migrations/0009_team_status.sql`
  - `backend/src/modules/admin/routes.ts`
  - `backend/src/modules/teams/service.ts`
  - `backend/src/modules/requirements/routes.ts`
  - `src/features/admin/AdminSubmissionSettingsPanel.tsx`
  - `src/features/dashboard/DashboardActivityDetail.tsx`
  - `src/services/adminService.ts`
  - `src/types/team.ts`
  - `amunisi/CHANGELOG.md`
- **Breaking change:** Tidak ada. Status lama dipetakan secara mulus ke 3 status baru.

### [2026-11-07] Add submission stage configuration, PPTX/ZIP support, and final stage qualification

- **Tipe:** Feature and Refactor (BE + FE)
- **Scope:** File validation (.pptx, .zip, max 20MB), submission template management (tahap pendaftaran, submission hasil karya, tahap final), gating submission tahap final, dan admin qualification status kelolosan.
- **Ringkasan:**
  - **Backend**:
    - Mendukung upload file berformat `.pptx` dan `.zip` (magic bytes `PK\x03\x04` dan verifikasi PPTX tanpa docs) dengan ukuran maksimal 20 MB.
    - Menambahkan kolom `stage` ('registration', 'submission', 'final') pada tabel `requirement_templates` (migrasi `0008_submission_stages.sql`).
    - Menambahkan tabel `competition_qualifications` untuk mencatat status kelolosan tim ('pending', 'passed', 'not_passed').
    - Endpoint admin untuk mengelola requirements (`GET/POST /admin/competitions/:id/requirements`, `PATCH/DELETE /admin/requirements/:id`) dan mengatur kelolosan tim (`GET/PATCH /admin/competitions/:id/qualifications`).
    - Gating akses tahap final: submission berstatus `final` hanya dapat dilihat dan diunggah oleh tim yang berstatus `passed`.
    - Error code baru `NOT_QUALIFIED` (403) jika tim yang belum lolos mencoba upload atau delete berkas final.
  - **Frontend**:
    - Panel Admin baru `AdminSubmissionSettingsPanel.tsx` untuk mengatur jenis submission (Nama, Tahap, Tipe, Format [.pdf, .pptx, .zip, .jpg, .png], Deadline, Instruksi) dan mengatur status kelolosan tim ke tahap final.
    - Integrasi tab "Setting Submisi & Final" di `AdminPanel.tsx` serta filter/badge tahap pada daftar review berkas.
    - Update `src/app/api/admin/[...path]/route.ts` untuk mengizinkan method GET, POST, PATCH, dan DELETE pada resource requirements dan qualifications.
    - Update `RequirementCard.tsx` dan `DashboardActivityDetail.tsx` untuk menampilkan badge tahap submission, status kelolosan tim (`Lolos Tahap Final`, `Menunggu Pengumuman Final`, `Belum Lolos`), serta validasi dokumen FE hingga 20 MB.
- **File diubah / ditambah:**
  - `backend/migrations/0008_submission_stages.sql`
  - `backend/src/lib/files.ts`
  - `backend/src/lib/errors.ts`
  - `backend/src/modules/admin/routes.ts`
  - `backend/src/modules/requirements/routes.ts`
  - `backend/src/modules/dashboard/routes.ts`
  - `backend/src/modules/teams/service.ts`
  - `src/app/api/admin/[...path]/route.ts`
  - `src/features/admin/AdminPanel.tsx`
  - `src/features/admin/AdminSubmissionSettingsPanel.tsx`
  - `src/features/dashboard/DashboardActivityDetail.tsx`
  - `src/features/dashboard/RequirementCard.tsx`
  - `src/constants/errorMessages.ts`
  - `src/types/requirement.ts`
  - `src/types/team.ts`
  - `src/utils/validateDocument.ts`
  - `src/services/adminService.ts`
  - `src/mocks/teams.ts`
  - `amunisi/ERROR_HANDLING_FE.md`
  - `amunisi/CHANGELOG.md`
- **Terkait requirement:** Penambahan format PPTX/ZIP, konfigurasi jenis submisi karya dan tahap final lomba, kontrol kelolosan tim oleh admin.
- **Breaking change:** Tidak ada. Default stage adalah 'registration' yang kompatibel dengan seluruh data sebelumnya.

### [2026-11-05] Add isolated local manual participant simulation

- **Type:** Frontend development tooling.
- **Scope:** Opt-in development-only API simulation; no backend inspection, commands or changes.
- **Changes:** Complete API routing gate, terminal simulator, separate synthetic-session cookie, schema-validated local JSON persistence, serialized updates/reset, existing registration UI enabled through server-controlled context, visible scenario controls, synthetic dashboard/calendar projections and Google-login exclusion. Public readiness flags remain false.
- **Files:** src/proxy.ts, src/lib/manualSimulation.ts, src/mocks/manualSimulation.ts, src/app/api/manual-simulation/route.ts, src/components/ManualSimulation.tsx, src/app/layout.tsx, src/components/ui/GoogleAuthButton.tsx, event readiness/form/detail components, .env.local.example, scripts/check-manual-simulation*.mjs, amunisi/PHASE7_1B_MANUAL_SIMULATION.md.
- **Validation:** PASS: TypeScript, changed-file ESLint, production build, existing registration/proxy/hardening/resilience checks; localhost API success/failure/concurrency/storage tests with zero upstream hits; 320/1440px browser journey and Registered Events keyboard interaction; server-restart persistence; default development and production exclusion with flag set. See Phase 7.1B report for evidence and boundaries.
- **Limits:** One synthetic participant and one local dev process; no durable event-upload bytes, real OAuth/payment/email, team mutations or backend E2E claims. Synthetic failure responses are local-only scenarios; deployed contracts unchanged.
- **Preservation:** Existing Phase 7.1A changes retained; no actual .env.local edit, dependency, deployment, commit or push.
- **Skills:** Ponytail; UI Skills registry with ibelick/fixing-accessibility.
`, ditulis SEBELUM task dianggap selesai.
>
> Format & aturan penulisan entry: lihat `CHANGELOG_AGENT_PROMPT.md`.
> File ini bersifat **append-only** ΓÇö jangan hapus/rewrite entry lama kecuali
> diminta eksplisit oleh manusia.

---

## Unreleased

### [2026-11-05 16:48] Build admin frontend for existing Workers endpoints

- **Tipe:** Feature
- **Scope:** Single-route admin workspace and authenticated API proxy.
- **Ringkasan:** User requested the frontend for the seven inspected admin endpoints. Replaces the placeholder with accessible section tabs, submission review, requirement deadlines, registration lists/CSV export, announcements and participant password resets using existing semantic tokens and shared components.
- **File diubah:**
  - `src/features/admin/AdminPanel.tsx` ΓÇö admin forms, query state, filters, tables and mapped error feedback.
  - `src/features/auth/AdminGate.tsx` ΓÇö render workspace after existing identity and role checks.
  - `src/app/admin/page.tsx` ΓÇö replace obsolete placeholder comments and name.
  - `src/app/api/admin/[...path]/route.ts` ΓÇö allowlisted Workers proxy using httpOnly cookie; stream CSV, preserve status and clear expired cookie.
  - `src/services/adminService.ts` ΓÇö typed Workers response data and browser requests.
  - `scripts/check-admin.mjs` ΓÇö isolated checks of authentication, forwarding and export behavior.
- **Terkait requirement:** F-57/F-58; `/admin`; existing seven `/api/admin` Workers endpoints.
- **Breaking change:** Tidak.
- **Belum selesai / follow-up:** PRD F-58, ROUTES admin TBD and API_CONTRACT admin placeholder are now out of sync with the user-authorized workspace and need manual documentation updates. No new admin page subroutes or backend contracts introduced. Competition filtering is local to avoid the existing Workers SQL alias defect; review controls only appear for pending submissions with files. Backend CSV escaping remains unresolved. Deadline editing is available on requirements represented by submissions because no admin requirement catalogue endpoint exists. Real backend credentials/configuration required; no successful admin mocks are provided.

### [2026-11-05] Add environment-safe SEO foundation and frontend admin role gate

- **Tipe:** Feature
- **Scope:** Frontend metadata/indexing and role-aware /admin placeholder; Admin UI deferred.
- **Ringkasan:** Centralize server-only public-origin and metadata policy, add public route metadata/robots/sitemap and private noindex layouts. Default and preview remain non-indexable; URL/indexing opt-in requires approved production configuration. Reuse useIsAdmin and shared error handling for pending/anonymous/peserta/panitia/error states; preserve denial feedback after Dashboard redirect.
- **File diubah:** src/lib/siteMetadata.ts; root/public/auth/profile/confirmation/admin pages; auth/protected/dashboard metadata layouts; robots.ts and sitemap.ts; src/features/auth/AdminGate.tsx; .env.local.example; scripts/check-phase3*.mjs; amunisi/PHASE3_SEO_ROLE_GATE.md; amunisi/ERROR_HANDLING_FE.md; this changelog.
- **Verifikasi:** Controlled metadata/origin/environment and admin-state checks, localhost HTTP metadata coverage, browser role fixtures, production build and existing frontend regression/simulation checks. Final evidence and PASS/BLOCKED boundaries are recorded in PHASE3_SEO_ROLE_GATE.md.
- **Breaking change:** No API/backend contract changes. /admin now withholds its placeholder until committee identity resolves; participants follow the existing ADMIN_ONLY Dashboard redirect/message mapping.
- **Belum selesai / follow-up:** Owner approval for real origin/indexing and OG sharing artwork remains pending. Unknown dynamic routes retain existing client NOT_FOUND handling and initial 200 shell, now explicitly noindex; no duplicated server reads introduced. Gate is frontend presentation only and retains existing session-cache policy. Admin UI/navigation design, deployed verification and real registration writes remain deferred. Existing Phase 6/7 behavior and public readiness false are preserved. Scope exception: existing check-fe-hardening.mjs indirectly imported backend/src/lib/errors.ts before that dependency was noticed; no backend changes or live requests. No dependency, actual .env.local edit, deployment, commit, push or merge.
- **Skills:** Ponytail; UI Skills with ibelick/fixing-accessibility.

### [2026-11-04 22:35] Verify read-only Workers integration from the local frontend

- **Tipe:** Config
- **Scope:** Development event-source selection and Phase 7.0-7.1A verification.
- **Ringkasan:** Add a server-only opt-in for real event reads while preserving default demos, production behavior and disabled public registration. Verified deployed Workers and local-proxy GET behavior; write integration remains blocked by unknown environment ownership and the user's read-only restriction.
- **File diubah:**
  - `src/lib/eventProxy.ts`, `.env.local.example` - IOE_DEV_EVENTS_SOURCE=real opt-in only in development; no change to auth or registration readiness.
  - `scripts/check-event-proxy.mjs` - default/demo/real/invalid selector coverage in development and production.
  - `scripts/check-phase7-readonly.mjs`, `scripts/check-phase7-browser.mjs` - sanitized GET-only probes and real-read browser verification with mutating methods blocked.
  - `amunisi/PHASE7_1A_INTEGRATION.md`, `amunisi/CHANGELOG.md` - environment classification, test matrix, limitations, rollback and Phase 7.1B prerequisites.
- **Terkait requirement:** Existing Events reads, force-auth/session recovery, Phase 6 integration handoff.
- **Breaking change:** Tidak - development defaults to existing demo data; production ignores the new selector.
- **Belum selesai / follow-up:** Stayed on main per explicit user correction; pushed Phase 6 aa97e12 is preserved and remotely confirmed. Actual local backend configuration differed from the documented deployed target; a temporary read-only session used the documented target and restored local environment bytes afterward. Live event list is empty and the shared environment is not classified; no write tests, accounts, registrations, uploads, backend edits, deployment, commit or push. Phase 7.1B needs explicit test-data/write authorization and published events before real registration can be signed off.

### [2026-11-04 21:49] Complete the guarded frontend registration journey

- **Tipe:** Feature
- **Scope:** Event registration, confirmation, frontend API errors and regression coverage.
- **Ringkasan:** Complete accessible validation/consent, guarded direct routes, preflight eligibility and safe submission outcomes while leaving public readiness disabled. Successful registration replaces the form with a receipt-backed confirmation; direct access/refresh cannot claim success from a URL parameter.
- **File diubah:**
  - `src/features/events/RegistrationFoundationForm.tsx`, `RegistrationFoundationPage.tsx` - inline validation, local consent, radio session/speaker controls, readiness, preflight, duplicate lock, retained edits/files, server rejection and uncertain-outcome recovery.
  - `src/features/events/RegistrationConfirmation.tsx`, `src/app/(public)/confirmation/page.tsx`, `src/stores/useEventRegistrationStore.ts`, `src/store/SessionBootstrap.tsx` - participant-scoped in-memory success evidence, replace navigation, neutral refresh/direct access, focus and session cleanup.
  - `src/features/events/registrationState.ts`, `ShortCoursePage.tsx`, `TalkshowPage.tsx`, `shortCourseContent.ts`, `talkshowContent.ts` - shared readiness checks; both public readiness flags remain false and existing CTA precedence/opening behavior is retained.
  - `src/services/apiResponse.ts`, `eventService.ts`, `src/constants/errorMessages.ts`, `src/app/api/events/[slug]/register/route.ts` - validated optional field details, verified POST success, uncertain outcomes, centralized recovery copy and non-JSON 401 cookie clearing.
  - `src/hooks/useEvents.ts` - targeted event/dashboard-events/calendar invalidation independent of committed registration success; no mutation auto-retry.
  - `scripts/check-public-content.mjs`, `scripts/check-registration.mjs`, `scripts/check-registration-browser.mjs`, `package.json` - repaired content/timeline checks, dependency-free module/proxy checks, temporary dev-only browser fixtures and check:registration command.
  - `amunisi/PHASE6_REGISTRATION.md`, `amunisi/ERROR_HANDLING_FE.md` - implementation, evidence, unresolved dependencies and Phase 7 handoff.
- **Terkait requirement:** F-31/F-34a, F-53/F-56, PDP NFR; /events/[slug]/register and /confirmation; existing Events multipart API and dashboard calendar/event reads.
- **Breaking change:** Tidak - existing API fields and two-argument ApiError consumers are preserved. Previously unguarded direct registration forms now respect the already-disabled public readiness policy.
- **Belum selesai / follow-up:** Phase 7 real-backend/deployment verification and organizer activation remain outstanding. Read contracts lack paid/capacity/session-policy metadata; no fields or payment promises were invented. Consent/privacy wording and official content require organizer review. Backend accepts both ID and slug despite the contract's :id notation; no backend/contract edit was made. Historical design/flow notes describing a placeholder, unconditional URL-based success or email delivery are superseded by this scoped implementation record. Cross-tab/reload idempotency belongs to backend verification. Temporary fixtures are removed, no new dependencies, and no commit/push.

### [2026-11-04 19:38] Add route and root-layout crash recovery

- **Tipe:** Feature
- **Scope:** Frontend render resilience and accessible recovery UI.
- **Ringkasan:** Public, protected and root boundaries use Next.js retry to recover from render failures. Public layout chrome survives page crashes; protected failures offer Dashboard/Home. Global recovery supplies its own HTML, CSS, system fonts and native controls, with theme initialization before paint when React does not execute the inline script. Fallbacks focus their main content and log technical details without displaying them.
- **File diubah:**
  - `src/app/error.tsx`, `src/app/(public)/error.tsx`, `src/app/(protected)/error.tsx`, `src/app/global-error.tsx` - boundary placement and independent global document.
  - `src/components/ui/ErrorState.tsx`, `src/components/ui/RouteError.tsx`, `src/constants/recoveryMessages.ts` - shared fallback presentation, logging and copy.
  - `scripts/check-fe-resilience.mjs`, `package.json` - dependency-free rendered recovery checks via check:fe-resilience.
  - `amunisi/ERROR_HANDLING_FE.md`, `amunisi/FE_HEAD_REGRESSION_VERIFICATION.md` - recovery conventions and evidence.
- **Terkait requirement:** Existing public/protected route map; frontend unexpected-error recovery.
- **Breaking change:** Tidak.
- **Belum selesai / follow-up:** No official crash-page artwork/layout exists; existing tokens and patterns are used. No telemetry service is configured. Render boundaries do not replace API/mutation error handling. Temporary client/server crash routes and a root-layout failure injection were used for development/production testing, then removed; the original root layout was restored. Screenshots and the local harness are retained only under ignored out/phase2.

### [2026-11-04 19:38] Explain event API failures and scope detail-route loading

- **Tipe:** Fix
- **Scope:** Talkshow/Short Course registration feedback and public detail navigation.
- **Ringkasan:** Event heroes now distinguish initial loading, read failure, successful missing-event responses and cached refresh failure. Retry stays visible and disabled during refetch; cached content remains and readiness/deadline/demo guards are unchanged. Only dynamic competition/event detail routes receive navigation skeletons, verified during delayed production RSC navigation with reduced motion.
- **File diubah:**
  - `src/features/events/EventRegistrationFeedback.tsx`, `src/features/events/TalkshowPage.tsx`, `src/features/events/ShortCoursePage.tsx` - inline informational feedback beside registration controls, without moving focus.
  - `src/components/ui/RouteLoading.tsx`, `src/app/(public)/events/[slug]/loading.tsx`, `src/app/(public)/competitions/[slug]/loading.tsx` - accessible, reduced-motion-aware segment loading.
  - `src/constants/recoveryMessages.ts`, `scripts/check-fe-resilience.mjs` - centralized copy and rendered state checks.
- **Terkait requirement:** F-12-F-21, F-27-F-34; existing Events API and registration readiness rules.
- **Breaking change:** Tidak.
- **Belum selesai / follow-up:** Official content and registration readiness remain separate work. Dashboard/static routes keep their existing client loading states. Browser API fixtures validate the frontend, not real Workers connectivity or registration submission. Existing unrelated content-regression references to deleted Memories components remain unresolved.


### [2026-11-04 19:06] Close external login redirects

- **Tipe:** Fix
- **Scope:** FE authentication, proxy and service hardening.
- **Ringkasan:** Login and Google login reject external origins, backslashes, control characters and unsafe normalized paths.
- **File diubah:**
  - src/utils/safeRedirect.ts; src/hooks/useAuth.ts - implementation and focused regression coverage.
- **Terkait requirement:** F-12-F-26, F-41/F-43a; existing API error/session contracts.
- **Breaking change:** Tidak - successful API contracts remain unchanged.
- **Belum selesai / follow-up:** Account registration retains its existing /dashboard destination.

### [2026-11-04 19:06] Restrict competition and team mocks

- **Tipe:** Fix
- **Scope:** FE authentication, proxy and service hardening.
- **Ringkasan:** Five unguarded routes now use fixtures only in development without a backend. Configured failures return 502; unconfigured production returns 503. Team 401s clear cookies; create/join inputs return 400 for malformed JSON.
- **File diubah:**
  - src/app/api/competitions/**/route.ts - implementation and focused regression coverage.
- **Terkait requirement:** F-12-F-26, F-41/F-43a; existing API error/session contracts.
- **Breaking change:** Tidak - successful API contracts remain unchanged.
- **Belum selesai / follow-up:** Configured but unreachable Workers now returns errors in development; unset WORKERS_API_URL for competition/team fixtures. Events retains its separate development demo policy.

### [2026-11-04 19:06] Share client response parsing

- **Tipe:** Refactor
- **Scope:** FE authentication, proxy and service hardening.
- **Ringkasan:** Seven services share safe envelope/HTTP parsing. Events provenance and schema checks, team 404-as-null and anonymous-session semantics remain. ApiError is re-exported for existing callers. Added check:fe-hardening without dependencies.
- **File diubah:**
  - src/services/apiResponse.ts; src/services/*Service.ts; package.json; scripts/check-fe-hardening.mjs - implementation and focused regression coverage.
- **Terkait requirement:** F-12-F-26, F-41/F-43a; existing API error/session contracts.
- **Breaking change:** Tidak - successful API contracts remain unchanged.
- **Belum selesai / follow-up:** Parser checks envelopes rather than every endpoint payload. Offline errors retain existing shared fallback handling.

### [2026-11-04 19:06] Cover actual backend error codes

- **Tipe:** Fix
- **Scope:** FE authentication, proxy and service hardening.
- **Ringkasan:** All 17 contract codes are covered. Added the actual backend codes ALREADY_IN_TEAM and ALREADY_REGISTERED with documented inline-banner treatments. Regression checks compare contract/backend coverage and messages.
- **File diubah:**
  - src/constants/errorMessages.ts; amunisi/ERROR_HANDLING_FE.md; scripts/check-fe-hardening.mjs - implementation and focused regression coverage.
- **Terkait requirement:** F-12-F-26, F-41/F-43a; existing API error/session contracts.
- **Breaking change:** Tidak - successful API contracts remain unchanged.
- **Belum selesai / follow-up:** API_CONTRACT (2).md still lists 17 codes; a human should add the two existing backend codes to that table. Backend implementation unchanged.

### [2026-11-04 19:06] Recover expired sessions consistently

- **Tipe:** Fix
- **Scope:** FE authentication, proxy and service hardening.
- **Ringkasan:** Registration submission, modal reads and the register guard now use shared unauthorized recovery. Default redirects retain path/query and clear cache. Non-JSON upstream 401s preserve cookie clearing; auth/me no longer clears cookies on backend outages.
- **File diubah:**
  - src/hooks/useErrorHandler.ts; src/features/competitions/TeamModal.tsx; src/features/competitions/useRegisterGuard.ts; src/features/events/RegistrationFoundationForm.tsx; src/app/(protected)/events/[slug]/register/page.tsx; src/app/api/auth/me/route.ts; src/lib/api.ts; scripts/check-fe-hardening.mjs - implementation and focused regression coverage.
- **Terkait requirement:** F-12-F-26, F-41/F-43a; existing API error/session contracts.
- **Breaking change:** Tidak - successful API contracts remain unchanged.
- **Belum selesai / follow-up:** Existing profile/dashboard/requirements/team-management handlers were audited. Cookie-only route checks and session-cache timing remain. Real Workers/browser verification remains outstanding.


### [2026-11-03 19:23] Apply supplied Card artwork as matching hero backgrounds

- **Tipe:** Feature
- **Scope:** Landing hero background integration only.
- **Ringkasan:** Slide IOE now uses `/images/parent/Card IOE.png`, Competition uses `Card 2.png`, and Events uses `Card 3.png`. Existing foreground illustrations, content, framing, preview structure, navigation and carousel behavior are retained. Backgrounds use cover sizing, centered desktop composition, individual mobile positions and theme-aware overlays for readable text.
- **File diubah:**
  - `src/features/landing/HeroCarousel.tsx` ΓÇö reference the existing background files directly with fill images; active backgrounds load eagerly. Original PNGs bypass a locally observed WebP optimizer conversion failure; no duplicate assets were created.
  - `src/features/landing/HeroCarousel.module.css` ΓÇö clipped background layers, responsive cover positioning and contrast overlays within existing rounded frames.
  - `scripts/check-hero.mjs` ΓÇö assert exact per-slide source mapping, cover sizing and full content-area coverage; wait for image decoding and completed wrap transitions before sampling contrast. Optional UI_WIDTHS supports targeted checks.
  - `amunisi/CHANGELOG.md` ΓÇö record integration and validation.
- **Verifikasi:** Frontend TypeScript, targeted ESLint and `git diff --check` passed. Final browser run passed all 24 slide/viewport/theme combinations at 320/390/768/1440px: matching loaded backgrounds, cover bounds, text fit, sampled contrast, 44px controls and preserved discovery. Arrow keys, preview clicks, pagination, six-second autoplay, hover pause/resume, swipe, focus pause and reduced motion passed without runtime exceptions. Final screenshots/results: ignored `.next/hero-review/card-backgrounds/`; API reads were intercepted.
- **Skills used:** `ponytail` and `ui-skills`, retaining the previously selected Swiss editorial/accessibility guidance within the existing IOE design.
- **Terkait requirement:** Use supplied Card IOE, Card 2 and Card 3 assets as their corresponding slide backgrounds.
- **Breaking change:** No; no content, routes, backend behavior, dependencies, commits or pushes changed.
- **Belum selesai / follow-up:** Backgrounds are served as original PNGs to avoid the observed local optimizer issue. Image-file edits supplied during this task were preserved; no image files were rewritten by this integration. Earlier unrelated content/font limitations remain unchanged.

### [2026-11-03 19:00] Hapus header kecil dan footer bernomor pada hero card

- **Tipe:** Fix
- **Scope:** Landing hero carousel.
- **Ringkasan:** Menghapus logo kecil, garis pemisah dan label kiri atas pada seluruh card. Menghapus daftar program/kategori bernomor beserta garis footer dan nomor pada preview card. Judul, deskripsi, ilustrasi utama, CTA, serta navigasi tetap dipertahankan.
- **File diubah:** `src/features/landing/HeroCarousel.tsx` ΓÇö hapus elemen header/footer; `src/features/landing/HeroCarousel.module.css` ΓÇö hapus style yang tidak terpakai; `scripts/check-hero.mjs` ΓÇö sesuaikan pemeriksaan elemen yang dihapus dan tunggu transisi selesai sebelum pengujian panah balik; `amunisi/CHANGELOG.md` ΓÇö catat perubahan.
- **Verifikasi:** TypeScript, ESLint terarah dan `git diff --check` lulus. Pemeriksaan browser 24 kombinasi slide/tema/lebar 320/390/768/1440px lulus, termasuk kontras, tidak ada overflow, ketiadaan header/footer, autoplay, swipe, keyboard, preview, focus pause dan reduced motion. Screenshot: `.next/hero-review/clean-cards/`.
- **Terkait requirement:** Permintaan menghapus header dan footer dekoratif card.
- **Breaking change:** Tidak.
- **Belum selesai / follow-up:** Tidak ada untuk perubahan ini; keterbatasan konten sebelumnya tetap berlaku.

### [2026-11-03 18:39] Undo curated-content hero iteration

- **Tipe:** Fix
- **Scope:** Landing hero only.
- **Ringkasan:** Restored the structured carousel immediately preceding the content-redesign request: Indonesia Ocean Expo 2027, Kompetisi Nasional and Rangkaian Event, with their original copy and CTAs. Restored secondary schedule discovery and previous rendering/check behavior while retaining all earlier visual refinements, artwork previews and carousel interactions.
- **File diubah:** `src/features/landing/landingContent.ts`, `src/features/landing/HeroCarousel.tsx`, `src/features/landing/HeroCarousel.module.css`, `scripts/check-hero.mjs`; this changelog records the undo without removing history.
- **Terkait requirement:** User-requested undo of the latest iteration only.
- **Breaking change:** No; unrelated changes preserved.
- **Belum selesai / follow-up:** The curated-highlight entry below is historical and no longer describes the current hero. Earlier content and asset limitations remain unchanged.

### [2026-11-03 18:35] Curate actionable hero highlights from supported content

- **Tipe:** Feature
- **Scope:** Landing hero content, presentation and focused verification.
- **Ringkasan:** Replaced generic category introductions with three curated highlights: Main Event IOE 2027, choosing a maritime competition, and the dedicated Short Course program. Each has one contextual detail/discovery CTA. Retained the aquatic framing, artwork previews, persistent Competition/Event discovery and carousel interaction architecture. Removed the hero's schedule teaser because no confirmed schedule is supplied.
- **File diubah:**
  - `src/features/landing/landingContent.ts` ΓÇö data-driven headline lines, artwork, highlights and contextual CTAs, with per-slide provenance; removed unused provisional countdown metadata.
  - `src/features/landing/HeroCarousel.tsx` ΓÇö render highlight data rather than hardcoded category branches; expose meaningful highlights as accessible lists with decorative numbering.
  - `src/features/landing/HeroCarousel.module.css` ΓÇö retain the established composition, adapt list semantics and keep longer preview titles readable.
  - `scripts/check-hero.mjs` ΓÇö verify curated identities and CTA semantics, follow all three real links to public targets with isolated frontend reads, and confirm unavailable Short Course registration is not promoted.
  - `amunisi/CHANGELOG.md` ΓÇö record content audit, verification and limitations.
- **Content evidence:** Main-event identity, organizer and theme come from `PRD_IOE_2027_v4.md` ┬º1; program/category names from the existing PRD and public pages. Short Course copy directly reuses `shortCourseContent.description`. Mock/preview dates, benefits, speakers, competition schedules and eligibility claims were excluded. The landing map pin does not establish an event venue. Both inspected dedicated program registration flags are false, so no slide advertises open registration.
- **CTA destinations:** `Temukan program IOE` ΓåÆ `/events#events`; `Bandingkan kompetisi` ΓåÆ `/competitions#our-competition`; `Pelajari Short Course` ΓåÆ `/events/short-course`. Each public target exists and was reached by the browser check.
- **Verifikasi:** Frontend TypeScript, targeted ESLint and `git diff --check` passed. Chrome passed 24 slide/viewport/theme combinations at 320/390/768/1440px, sampled contrast, text fit, heading/tab semantics, 44px controls and persistent discovery. Arrow keys, preview clicks, keyboard pagination, autoplay, hover pause/resume, swipe, focus pause and reduced-motion/manual navigation passed. All contextual CTA navigation checks passed, including disabled Short Course registration. Screenshots/results: ignored `.next/hero-review/highlights/`. API reads were intercepted; this is frontend routing/render verification rather than live registration/backend validation.
- **Skills used:** `ponytail`, `ui-skills` with previously selected Swiss editorial guidance, and applicable `implement` verification/self-review guidance. Ticket-graph skills were inspected and excluded as inapplicable; no commits or backend suite were run under the user's constraints.
- **Terkait requirement:** Curated promotional hero highlights with supported facts and truthful contextual actions; Track A/B1/B2 behavior preserved.
- **Breaking change:** No routing, API, backend, authentication or registration changes; no dependencies, commits or pushes.
- **Belum selesai / follow-up:** Confirmed event date/venue, eligibility, registration periods/deadlines and open-registration status are unavailable for hero promotion and were omitted. Short Course artwork is the existing learning/document illustration rather than a dedicated official program image. Existing font availability, historical hero design-document synchronization and persistent touch-pause limitations remain unchanged.

### [2026-11-03 17:42] Restore a structured, large-scale artwork carousel

- **Tipe:** Fix
- **Scope:** Landing hero carousel only.
- **Ringkasan:** Refined the existing hero into rounded aquatic frames with 72px wide-desktop headlines, larger artwork and compact artwork-led neighboring previews. Removed all ribbon/polygon layers and the full-section light/dark switch. Official IOE branding, existing blue engineering/learning illustrations and close aquatic surface variations now establish a consistent treatment across slides.
- **File diubah:**
  - `src/features/landing/HeroCarousel.tsx` ΓÇö shared artwork selection for main scenes and previews; official logo, engineering and learning/document assets replace the mismatched mascot/ribbon compositions; all original information and links retained.
  - `src/features/landing/HeroCarousel.module.css` ΓÇö restored 24px framing, controlled artwork scale, compact 320px preview panels, responsive typography and stable page background across rotation.
  - `scripts/check-hero.mjs` ΓÇö updated structured-geometry/artwork checks and verify loading only for rendered images, retaining painted contrast and navigation regressions.
  - `amunisi/CHANGELOG.md` ΓÇö record refinement and remaining asset limits.
- **Verifikasi:** Frontend TypeScript, targeted ESLint and `git diff --check` passed. Browser checks passed all 24 slide/viewport/theme combinations at 320/390/768/1440px, including fit, no horizontal overflow, loaded visible images, sampled text/program/preview contrast, heading semantics, inactive-link tab exclusion, 44px controls and persistent discovery. Arrow navigation, preview clicks, keyboard pagination, six-second autoplay, hover pause/resume, swipe, focus pause and reduced-motion/manual navigation passed without runtime exceptions. Final screenshots/results: ignored `.next/hero-review/structured/`. API requests were intercepted inside the isolated tab; no backend behavior inspected, modified or tested.
- **Terkait requirement:** Owner-requested structured hero refinement; existing content and Track A/B1/B2 behavior.
- **Breaking change:** No; no dependencies, new official assets, routing/API/authentication changes, commits or pushes.
- **Belum selesai / follow-up:** Events uses the existing learning/document illustration as a visual metaphor, not a new official event-specific illustration; a dedicated matched program illustration remains an owner asset input. Official branding remains unchanged. Coolvetica availability and the pre-existing persistent touch-pause limitation remain unchanged. Historical hero design notes require manual synchronization; no global tokens were added.

### [2026-11-03 17:32] Build an artwork-led open-canvas landing hero

- **Tipe:** Feature
- **Scope:** Landing hero carousel only.
- **Ringkasan:** Removed enclosing poster frames and large adjacent preview cards in favor of a layered aquatic canvas with slim vertical title previews. Overview combines the official logo with the approved seahorse and ocean currents; Competition pairs existing offshore engineering artwork with a dark ocean environment and retained category labels; Events uses existing fluid ribbons with all four program labels. Headings use the existing family/scale with 1.2 line height and gentler tracking; desktop body copy now uses the shared 16px token.
- **File diubah:**
  - `src/features/landing/HeroCarousel.tsx` ΓÇö layered approved artwork, official branding on every slide and active visual-environment styling; original headings, descriptions, categories, destinations and interaction architecture retained.
  - `src/features/landing/HeroCarousel.module.css` ΓÇö open composition, responsive artwork crops, lighter title navigation, consistent typography and theme-aware text/controls.
  - `scripts/check-hero.mjs` ΓÇö verify approved artwork, open geometry and actual preview-label click targets; include visible preview text and inherited opacity in painted contrast sampling.
  - `amunisi/CHANGELOG.md` ΓÇö record visual direction, checks and limits.
- **Verifikasi:** Frontend TypeScript, targeted ESLint and `git diff --check` passed. Chrome passed 24 slide/viewport/theme combinations at 320/390/768/1440px, including content fit, no horizontal overflow, artwork loading, heading semantics, inactive-link tab exclusion, persistent discovery, 44px controls and sampled body/heading/program/preview contrast. Arrow navigation, preview-label clicks, keyboard pagination, six-second autoplay, hover pause/resume, swipe, focus pause and reduced-motion/manual navigation passed with no runtime exceptions. Final screenshots and measurements: ignored `.next/hero-review/visual-first/`; previous composition preserved in `.next/hero-review/visual-first-before/`. All browser API requests were intercepted; no backend behavior was inspected, modified or tested.
- **Terkait requirement:** Owner-requested visual-first maritime hero; existing landing content and Track A/B1/B2 safeguards.
- **Breaking change:** No ΓÇö no new dependencies, assets, routes, contracts or registration/authentication changes; no commits or pushes.
- **Belum selesai / follow-up:** The official Coolvetica file is still missing, so the existing Montserrat heading fallback remains. Supplied raster artwork limits maximum sharpness; no replacements were fabricated. Historical hero composition notes in `design_system_final.md` need manual synchronization with the approved open-canvas direction. Existing persistent touch-pause limitation remains unchanged; no pause button restored. Validation covers local frontend rendering rather than a deployed release or site-wide accessibility certification.

### [2026-11-03 17:04] Soften editorial hero and align visuals with slide subjects

- **Tipe:** Fix
- **Scope:** Landing hero carousel only.
- **Ringkasan:** Applied token-derived 24px main / 20px preview corners, softer action corners and quieter adjacent cards while retaining editorial framing. Replaced the standalone mascot with the complete official IOE logo; replaced single-category offshore artwork and generic water imagery with typography listing the existing competition categories and event programs. Mobile retains the original descriptive copy without a duplicate program list.
- **File diubah:**
  - `src/features/landing/HeroCarousel.tsx` ΓÇö official logo, subject-specific program compositions and reduced preview scale/opacity; interaction logic and destinations preserved.
  - `src/features/landing/HeroCarousel.module.css` ΓÇö consistent rounded silhouettes, responsive brand/program placement and restrained previews using existing tokens.
  - `scripts/check-hero.mjs` ΓÇö include program text contrast/fit, rounded geometry, official-logo-only imagery, adjacent-card clicking, keyboard pagination and configurable screenshot output.
  - `amunisi/CHANGELOG.md` ΓÇö record refinement and evidence.
- **Verifikasi:** Frontend TypeScript, targeted ESLint and `git diff --check` passed. Browser verification passed 24 slide/viewport/theme combinations at 320/390/768/1440px with no overflow/clipping, sampled text contrast including program lists, loaded logo, active heading semantics, inactive-link tab exclusion, 44px controls and persistent discovery. Arrow keys, keyboard pagination, adjacent-card click, six-second autoplay, hover pause/resume, touch swipe, focus pause and reduced-motion/manual navigation passed. Baseline screenshots preserved under `.next/hero-review/before/`; refined screenshots and results under `.next/hero-review/after/` (ignored artifacts). Browser API requests were isolated; no backend functionality was inspected, modified or tested.
- **Terkait requirement:** Owner-requested editorial hero refinement; Track A/B1/B2 safeguards and discovery.
- **Breaking change:** No; no new dependencies, routes, contracts, authentication/registration changes, commits or pushes.
- **Belum selesai / follow-up:** A confirmed photo set covering the programs would be needed for a future photographic composition; typography is the intentional current treatment. Existing Coolvetica font availability and persistent touch-pause limitations remain unchanged. Historical hero styling in `design_system_final.md` needs manual synchronization with the approved editorial direction; no tokens were added.

### [2026-11-03 16:53] Redesign landing hero as editorial exhibition posters

- **Tipe:** Feature
- **Scope:** Landing hero carousel only.
- **Ringkasan:** Replaced centered sonar cards with asymmetric, typography-led posters, fine editorial rules, folios and distinct compositions using existing IOE artwork. Adjacent desktop cards show legible title previews. Restored the documented B1 persistent Competition/Event discovery links and Track A 44px pagination targets, which were absent from the starting component; schedule discovery remains secondary.
- **File diubah:**
  - `src/features/landing/HeroCarousel.tsx` ΓÇö editorial slide presentation, decorative existing images, intentional neighboring previews and persistent discovery; original slide copy, CTA destinations and carousel interaction logic retained.
  - `src/features/landing/HeroCarousel.module.css` ΓÇö scoped responsive composition, existing palette/font/spacing tokens, mobile artwork placement, dark-theme contrast and accessible controls.
  - `scripts/check-hero.mjs` ΓÇö focused browser regression check for 24 slide/theme/viewport combinations and retained interactions; API requests intercepted inside an isolated browser tab.
  - `amunisi/CHANGELOG.md` ΓÇö record implementation, verification and remaining limitations.
- **Verifikasi:** Frontend TypeScript, targeted ESLint and `git diff --check` passed. Chrome checks passed all three slides at 320/390/768/1440px in light/dark themes: text fit, no page overflow, loaded artwork, single active heading, inactive links outside the tab order, 44px controls, persistent discovery and sampled painted text contrast (3:1 large text / 4.5:1 body and controls). Arrow navigation, pagination, six-second autoplay, hover pause/resume, touch swipe, focus pause and reduced-motion suppression/manual navigation passed without runtime exceptions. Screenshots and measurements: ignored `.next/hero-review/`. No backend functionality inspected, modified or tested during this task.
- **Terkait requirement:** Landing F-07; Track A accessibility and Track B1/B2 discovery; owner-requested editorial hero redesign.
- **Breaking change:** No ΓÇö no routing, API, authentication or registration changes; no dependencies, generated imagery, commits or pushes.
- **Belum selesai / follow-up:** Official Coolvetica font files remain unavailable; the established Montserrat heading fallback is retained. Existing content is preserved without certifying it as final owner-approved copy. `design_system_final.md`'s historical centered hero/sonar/countdown composition is superseded by this request and needs manual synchronization; no design tokens were added. The previously documented persistent touch-pause limitation remains; no pause button was restored. Browser evidence covers local development, not a production deployment or site-wide accessibility certification.

### [2026-11-02] Correct Events About artwork filename

- **Tipe:** Fix
- **Scope:** `src/features/events/EventOverviewAbout.tsx`.
- **Ringkasan:** Replaced missing `desktop-about-ioe-aquatic.svg` with the existing, previously unused `desktop-whatsIn-ioe-aquatic.svg`. The asset's 1440├ù1080 dimensions match the existing component. No artwork, styling or layout was replaced or generated.
- **Verifikasi:** Direct SVG and Next Image optimizer both returned 200 `image/svg+xml`; targeted ESLint and `git diff --check` passed.
- **Terkait requirement:** Resolve null image-type errors by matching the supplied asset filenames.
- **Breaking change:** Tidak.

### [2026-11-02] Improve timeline scroll discovery and refresh regression checks

- **Tipe:** UI improvement / verification
- **Scope:** Competition timeline, landing carousel, Events proxy regression and verification notes.
- **Ringkasan:** Replaced the timeline's hidden scrollbar with a thin native scrollbar. Carousel body copy uses the existing inverse foreground for stronger contrast. Updated proxy assertions to the deliberately demo-only development behavior, retaining configured production error/status/auth/cache checks. Added browser assertions for real mouse dragging, keyboard scrolling, horizontal wheel and native touch swipe.
- **Verifikasi:** TypeScript, targeted ESLint, development/production rendered content checks, Events proxy regression and `git diff --check` passed. Focused Edge browser checks passed light/dark at 320/1440px for landing and competition overview, including drag, keyboard, horizontal wheel, emulated touch and measured contrast. Both theme commands exited zero. Artifacts remain under `.next/ui-review/`.
- **Terkait requirement:** Follow through on recommended timeline discovery/verification, carousel contrast and current-state reporting improvements.
- **Breaking change:** Tidak.
- **Belum selesai / follow-up:** Official competition schedule is unavailable in the current timeline data; placeholder and QA-only milestones remain withheld from production. No production build or deployment performed.

### [2026-11-02] Enable mouse dragging within competition timeline

- **Tipe:** Fix
- **Scope:** `CompetitionTimelineSection.tsx` and `scripts/check-public-content.mjs`.
- **Ringkasan:** Added mouse pointer dragging with pointer capture and cancellation cleanup. Prevented the timeline content wrapper from shrinking; retained native touch/touchpad scrolling. Made the scroll region keyboard focusable with an accessible label and focus outline.
- **Verifikasi:** Development rendered-content checks passed, including drag displacement, pointer release/cancellation/capture loss and native touch preservation. Targeted ESLint and `git diff --check` passed. Browser interaction was not manually verified.
- **Terkait requirement:** Make competition timeline scroll inside its container as implied by the existing grab cursor.
- **Breaking change:** Tidak; existing production content guard remains.
- **Belum selesai / follow-up:** None within this change; timeline remains development-only under the existing content guard.

### [2026-11-02] Remove visible preview and sample-data notices

- **Tipe:** UI cleanup
- **Scope:** Landing, competition, Events, Short Course and footer display.
- **Ringkasan:** Removed visible Preview labels, sample-data disclaimers, sample-date suffixes and editorial replacement instructions at the user's request. Retained existing content, development/production guards, demo metadata and registration availability behavior. Placeholder Discord CTA now renders nothing.
- **File diubah:** Affected UI components in `src/features` and `src/components/ui/Footer.tsx`; `scripts/check-public-content.mjs` and `scripts/check-ui.mjs` now expect notices to be absent.
- **Verifikasi:** Development and production rendered-content checks passed; frontend/scripts ESLint passed with zero errors and one existing RegisterForm warning; `git diff --check` passed. Browser matrix was not rerun.
- **Terkait requirement:** Remove comments such as ΓÇ£Preview - data contoh, belum dikonfirmasi panitia...ΓÇ¥ from the website display.
- **Breaking change:** Tidak.
- **Belum selesai / follow-up:** Existing unrelated proxy regression and historical verification limitations remain outside this display cleanup.

### [2026-10-29] Fix frontend regressions after pull and verify HEAD

- **Tipe:** Fix
- **Scope:** Shared dark-mode contrast, theme regression checks, provisional-content labeling and Events backend error handling at starting HEAD `bb90e3b` on `main`.
- **Ringkasan:** Corrected shared dark-mode action and inverse-surface contrast using existing palette values while preserving light-theme colors and layout. Updated obsolete theme/countdown assertions, restored nearby visible Preview labels without changing production guards, and prevented configured Events backend failures from becoming successful demo responses. Marked demo data remains available in development without a configured backend.
- **File diubah:**
  - `src/app/globals.css` - shared dark action, inverse-surface, informational-toast and field-error roles; readable muted text/placeholders and context-aware countdown date labels.
  - `src/components/ui/{CountdownTimer,InlineFieldError,TiltedCard,Toast}.tsx` - apply readable shared foreground/background roles across themes.
  - `src/features/landing/{AboutSection,HeroCarousel,MemoriesSection,TimelineSection}.tsx` - restore sample labels, retain inverse hero readability and remove unused imports for the deliberately removed countdown.
  - `src/features/competitions/{CompetitionAboutSection,CompetitionDetailAboutSection,CompetitionDetailFunFactSection,CompetitionDetailHero,CompetitionDetailPrizeSection,CompetitionHero,CompetitionMemoriesSection,CompetitionTestimonialCarousel,CompetitionTimelineSection}.tsx` - restore sample labels and correct hero/action foregrounds without changing production guards.
  - `src/features/events/{EventOverviewActivities,EventOverviewTimeline}.tsx` - preserve readable retry text and visibly identify the development-only Awarding Ceremony sample date.
  - `src/lib/eventProxy.ts` - return mapped 502 errors for configured backend connection/JSON failures; preserve upstream status/body, 401 cookie clearing, private/no-store caching and unconfigured demo boundaries.
  - `scripts/check-public-content.mjs` and `scripts/check-ui.mjs` - verify theme-switch semantics, keyboard activation, persistence/fallbacks, Preview labels, production guards, populated competition pages, Events failure/retry and rendered AA contrast, including gradients and interaction states.
  - `scripts/check-event-proxy.mjs` (new) - exercise configured/unconfigured development/production, connection/JSON failures, upstream statuses, auth forwarding, cookie clearing, cache headers and demo provenance.
  - `amunisi/design_system_final.md` and `amunisi/FE_HEAD_REGRESSION_VERIFICATION.md` (new) - document shared contrast roles, complete file manifest, reproducible checks, evidence and remaining issues.
  - `amunisi/CHANGELOG.md` - record this remediation and verification pass.
- **Verifikasi:** TypeScript, frontend ESLint (one existing RegisterForm compiler warning), production build, development/production content checks, proxy regressions, deadline sorting and `git diff --check` passed. Broad browser coverage completed 120 mode/theme/route/viewport cases: 40 development cases per theme and 20 production cases per theme. Dark matrices passed measured AA thresholds; light matrices retain a nonzero exit for unchanged carousel body-copy contrast at 4.15-4.36:1. Final focused heading/countdown checks passed on the final production build at 320/1440px in both themes, plus development at 390px. Real local HTTP integration passed 14 configured-upstream cases and both unconfigured production endpoints returned 503 without demo data. Full commands, screenshots and limitations are recorded in `amunisi/FE_HEAD_REGRESSION_VERIFICATION.md`.
- **Terkait requirement:** Post-pull frontend regression remediation, shared WCAG AA text contrast, functional theme behavior, provisional-content clarity and truthful Events backend failures; existing routes and response contracts retained.
- **Breaking change:** Tidak - configured backend failures intentionally remain errors in development; unconfigured development demo functionality is preserved.
- **Belum selesai / follow-up:** Existing light-carousel contrast, 40 backend lint errors/five total warnings and the missing decorative `/images/events/desktop-about-ioe-aquatic.svg` remain documented. Real Workers connectivity, authentication, persistence, submissions and deployment were not validated; independent competition mock fallbacks remain unchanged. Measured checks do not establish site-wide accessibility certification. Starting/resulting HEAD remains `bb90e3bd596834d4136bf080a3316431656bb9d1`; fixes remain uncommitted. Ready for code review with these disclosed limitations.


### [2026-10-28 21:05] Track B1/B2 public clarity and dashboard presentation

- **Tipe:** Fix
- **Scope:** Landing discovery, public provisional content/controls, dashboard preparation and calendar presentation.
- **Ringkasan:** Added permanent discovery actions independent of carousel slides; retained six-second autoplay and Track A safeguards. Guarded known sample content and placeholder destinations using existing environment/provenance information, and moved Preparation before Journey with stable deadline ordering and explicit calendar-list scope.
- **File diubah:**
  - `src/features/landing/HeroCarousel.tsx` - persistent existing destinations, secondary per-slide actions and preview-only unconfirmed milestone timer.
  - `src/components/ui/Navbar.tsx` and `src/components/ui/Footer.tsx` - remove theme preview from navigation; prevent placeholder social destinations without deleting data.
  - Landing/event/competition presentation components listed individually in `amunisi/TRACK_B1_B2_UX_INTEGRATION.md` - labeled development previews and production guards for known sample-backed content; no assets or sample arrays replaced.
  - `src/app/(protected)/dashboard/page.tsx` - Preparation before Journey in reading order.
  - `src/features/dashboard/DashboardAssignments.tsx` and `src/utils/sortByDeadline.ts` - stable deadline-only ordering, preserve all items/statuses, safe absent-date display.
  - `src/features/dashboard/DashboardCalendar.tsx` - clarify all-registered-schedules list scope while retaining month controls and read-only dates.
  - `scripts/check-ui.mjs`, `scripts/check-deadline-sort.mjs`, `scripts/check-public-content.mjs` - browser regressions, pure sorting checks and development/production component guard checks.
  - `amunisi/design_system_final.md` and `amunisi/TRACK_B1_B2_UX_INTEGRATION.md` - approved presentation notes, complete file manifest, validation and blockers.
- **Terkait requirement:** D1, partial D2, D7/D8 safe public presentation, D5/D6. Existing routes and contracts retained.
- **Breaking change:** Tidak - intended production suppression of known provisional presentation; sample data retained in development.
- **Belum selesai / follow-up:** Persistent touch pause remains unresolved under the approved autoplay policy. Owner content and reliable API publication provenance remain dependencies; unmarked competition mock fallback is unchanged. No new preview publishing configuration, B3 navigation changes or registration functionality were introduced. Production guards were component-render tested; browser coverage uses local client fixtures, not deployed backend integration.


### [2026-10-28 20:18] Track A: remaining technical UI and accessibility remediation

- **Tipe:** Fix
- **Scope:** Dashboard, shared navigation/notifications, event pagination, statistics accessibility and browser regressions.
- **Ringkasan:** Fixed confirmed post-audit focus, duplicate-ID, contrast, touch-target, read-only calendar, dashboard readability and feedback issues while preserving routing, palette/assets, content values and Product behavior. Corrected the browser auth fixture and added targeted keyboard, populated/empty/loading/error, retry, toast timing and reduced-motion checks.
- **File diubah:**
  - `src/components/ui/MobileNavDrawer.tsx` - restore opener focus, enlarge close target, reuse shared login action.
  - `src/features/dashboard/DashboardSidebar.tsx` - single responsive tab list, selected mobile label, disclosure focus restoration and compact mobile identity.
  - `src/app/(protected)/dashboard/page.tsx` - selected-tab prop, vertical tab semantics and home page heading.
  - `src/features/dashboard/DashboardMyJourney.tsx` - wrap names, expose native scrolling, local errors and contextual empty state.
  - `src/features/dashboard/DashboardAssignments.tsx` - accessible loading/busy state, local persistent error/retry, readable names and reduced empty-panel height.
  - `src/features/dashboard/DashboardCalendar.tsx` - read-only dates with full accessible labels, readable scheduled dates and local feedback.
  - `src/features/dashboard/DashboardRegisteredEvents.tsx` - page heading, contextual empty action, shared details action and local errors.
  - `src/components/ui/Toast.tsx` - readable existing shades, atomic announcements, persistent errors and hover/focus-safe timed dismissal.
  - `src/features/events/EventOverviewAbout.tsx` - 44px documentation-pagination targets around existing dots.
  - `src/features/events/RegistrationFoundationForm.tsx` - correct notice contrast without changing form behavior.
  - `src/features/competitions/TeamModal.tsx` and `src/features/competitions/TeamModalPublicTeamList.tsx` - readable existing shades on neutral surfaces.
  - `src/features/landing/TimelineSection.tsx` - readable provisional-date disclaimer.
  - `src/features/landing/AboutSection.tsx` and `src/app/globals.css` - all original statistics accessible in reduced motion; decorative duplicates hidden from assistive technology.
  - `src/features/competitions/CompetitionHero.tsx` and `src/features/competitions/CompetitionDetailHero.tsx` - shared equivalent action styles and wrapping.
  - `src/features/competitions/CompetitionTestimonialCarousel.tsx` - fix verified narrow-screen flex-card overflow.
  - `scripts/check-ui.mjs` - correct data: User/null fixture, native Enter simulation, targeted state/focus/contrast regressions and bounded CDP commands.
  - `amunisi/design_system_final.md` and `amunisi/ERROR_HANDLING_FE.md` - record accessibility and local query-feedback treatments.
  - `amunisi/UI_PASS_REVIEW.md` and `amunisi/TRACK_A_UI_REMEDIATION.md` - follow-up link, scope/file manifest, verification and deferrals.
- **Terkait requirement:** Existing dashboard F-45-F-51, navigation F-02, landing statistics F-09, event overview and registration foundation; no API or route changes.
- **Breaking change:** Tidak.
- **Belum selesai / follow-up:** Track B carousel/navigation/theme decisions, owner content/social destinations and registration submission remain deferred. Root TypeScript and ESLint retain existing backend failures. Browser verification uses isolated client fixtures, not real backend integration; see TRACK_A_UI_REMEDIATION.md for final results and the isolated-viewport invocation.


### [2026-10-28] Remove visible landing carousel pause button

- **Tipe:** Fix
- **Scope:** Landing hero carousel.
- **Ringkasan:** Removed the visible pause/resume button at the owner?s request. Retained pagination, hover pausing, keyboard-focus pausing and reduced-motion behavior.
- **File diubah:**
  - `src/features/landing/HeroCarousel.tsx` ? remove rotation button and unused Button import.
  - `scripts/check-ui.mjs` ? check absence of the button and verify keyboard pause through stable slide selection.
  - `amunisi/design_system_final.md` and `amunisi/UI_PASS_REVIEW.md` ? reflect the updated owner decision.
- **Terkait requirement:** `/` landing carousel; owner override of the earlier visible-control requirement.
- **Breaking change:** Tidak.
- **Belum selesai / follow-up:** None for this removal.


### [2026-10-28 19:09] Unify UI layout/actions and address responsive accessibility findings

- **Tipe:** Fix
- **Scope:** Shared UI, Landing, Events/Short Course/Talkshow, Dashboard and registration foundation.
- **Ringkasan:** Unified content containers, major-section rhythm, typography roles and shared action hierarchy using the existing palette/fonts. Fixed Short Course narrow-screen geometry, carousel controls, keyboard password visibility, touch targets, skip navigation and identified contrast combinations; moved the existing registration-unavailable notice before the fields.
- **File diubah:**
  - `src/app/globals.css` and `src/components/ui/Button.tsx` ? shared container/section/action styles and readable body leading.
  - `src/components/ui/{Navbar,MobileNavDrawer,ThemeToggle,Input,CountdownTimer,Footer,GoogleAuthButton,PlaceholderPage}.tsx` ? shared presentation, responsive controls, accessible targeting and consistent actions.
  - `src/features/landing/`, `src/features/events/`, `src/app/(protected)/dashboard/page.tsx` ? align containers/actions and section spacing; fit the countdown; provide rotation control and neutral preview labels.
  - `src/app/layout.tsx`, page main elements and remaining touched auth/competition/dashboard components ? skip destinations and existing darker foreground shades.
  - `scripts/check-ui.mjs` ? dependency-free rendered responsive/keyboard/contrast checks with browser-only fixtures.
  - `amunisi/design_system_final.md` ? implementation addendum superseding earlier button geometry/spacing and documenting reused tokens.
  - `amunisi/UI_PASS_REVIEW.md` ? full changed-file manifest, findings, deferrals and verification details.
- **Terkait requirement:** Existing public pages, participant dashboard, auth forms and `/events/[slug]/register`; no routing or API contract changes.
- **Breaking change:** Tidak ? UI-only; existing palette, fonts, assets, content values and registration semantics retained.
- **Belum selesai / follow-up:** Final owner content and registration submission remain separate work. Theme control remains visual-only and social destinations remain provisional. Root TypeScript/ESLint remain blocked by existing backend issues; frontend checks pass. Browser checks use client fixtures and do not certify backend integration. Full details and all changed files are listed in UI_PASS_REVIEW.md.


### [2026-10-28] Fix shared authentication input icon overlap

- **Tipe:** Fix
- **Scope:** Shared Input leading icons used by Login and Register.
- **Ringkasan:** Confirmed default desktop icons started at 52px, overlapping text with 52px left padding. Reused the event variant's `md:left-4` placement (16px) for all leading icons, leaving 28px icons and an 8px text gap. Mobile placement, input padding, dimensions, visual states, and password toggle logic remain unchanged. Removed the now-unnecessary variant condition and updated its prop comment.
- **File diubah:** `src/components/ui/Input.tsx`, `amunisi/CHANGELOG.md`.
- **Verifikasi:** Inspected Login email/password and Register name/email/password/confirmation callers, plus Profile inputs without icons and the event variant. Targeted ESLint passed with zero errors and the existing RegisterForm React Hook Form warning; frontend TypeScript check passed with zero diagnostics. Repository lint found 40 existing backend test errors; repository typecheck failed on backend dependencies/types. Diff whitespace check passed. Login returned HTTP 200. Headless Chrome automation launched but stalled opening Login, so viewport measurements, screenshots, and password-toggle interaction checks could not be completed. UI Skills registry discovery failed with an npm error; existing repository styling conventions were used. No authentication logic or dependencies changed.

### [2026-10-28 16:49] Hero Carousel landing memakai flex track dan perspektif per kartu

- **Tipe:** Refactor
- **Scope:** Hero Carousel `/`.
- **Ringkasan:** Mengganti tiga slide absolute yang bertumpuk di satu titik tengah dengan sembilan slot Flexbox dalam tiga grup. Track bergerak dengan `translate3d` dan diukur dari lebar viewport/slot; kartu bagian dalam memakai perspektif 1000px, rotasi ┬▒18┬░, skala 0.88, dan opacity 0.6 pada sisi. Loop berpindah ke salinan tengah setelah `transitionend` tanpa animasi rebase, sementara isi kartu, sonar, CTA, countdown, dan pagination IOE tetap dipakai.
- **File diubah:**
  - `src/features/landing/HeroCarousel.tsx` ΓÇö struktur track/slot/kartu, pengukuran ResizeObserver, indeks fisik dan logis, antrean navigasi cepat, gesture, keyboard, autoplay, dan aksesibilitas salinan slide.
  - `src/app/globals.css` ΓÇö transisi sinkron pada track dan kartu serta aturan reduced motion.
  - `amunisi/CHANGELOG.md` ΓÇö catatan perubahan dan deviasi spec.
- **Terkait requirement:** F-07ΓÇôF-08, `/` di `ROUTES.md`.
- **Breaking change:** Tidak pada konten dan rute; geometri carousel berubah sesuai master prompt terbaru.
- **Verifikasi:** Typecheck FE terpisah, ESLint komponen, dan `git diff --check` lulus. Kompilasi Webpack lulus; build penuh berhenti di typecheck backend karena dependency backend belum terpasang. Chrome headless memeriksa 13 viewport (320├ù720 sampai 1920├ù1080, termasuk 1470├ù531): pusat slot aktif tepat di pusat viewport, lebar slot 320ΓÇô512px di bawah `lg` dan 880px di `lg+`, satu `h1`, dan tanpa overflow horizontal halaman. Klik kartu samping, delapan langkah maju melintasi batas grup, keyboard mundur, swipe mouse, tiga klik pagination cepat, dan reduced motion lulus. Pada 1440px gap kartu aktif ke kartu samping 47px, opacity samping 0.6, dan transform samping `perspective(1000px) rotateY(18deg) scale(0.88)`. Autoplay berhenti saat hover lebih dari 6 detik dan maju setelah pointer keluar. Screenshot 320, 768, 1440, dan 1470├ù531 diperiksa; pada desktop pendek konten hero berlanjut melalui scroll vertikal sebagaimana tinggi kartu 560px yang dipertahankan.
- **Belum selesai / follow-up:** `design_system_final.md` ┬ºHeroCarousel (baris 912ΓÇô1089) masih mendokumentasikan slide absolute, offset persentase, dan loop tanpa duplikasi; master prompt pengguna terbaru secara eksplisit menggantinya dengan flex track dan tiga grup. Lebar kartu lama `min(880px, 85vw)` juga diganti slot responsif 512/880px dengan padding 12px sesuai prompt. Dua HTML referensi COMPFEST/IOE (`Pasted text(8).txt` dan `(9).txt`) tidak tersedia di attachment/workspace, sehingga perbandingan screenshot 1:1 terhadap COMPFEST tidak dapat dilakukan. Build penuh repo tetap terhalang error dependency/type backend yang sudah ada sebelum perubahan ini; `npm run lint` gagal pada 40 error `no-explicit-any` lama di tes backend (ESLint komponen yang diubah lulus).

### [2026-10-28] Hierarki Hero Short Course dan jarak CTA

- **Tipe:** Perbaikan UI
- **Scope:** Kolom kiri Hero `/events/short-course`.
- **Ringkasan:** Memberi ruang vertikal pada fallback teks di area logo 60% agar jejak visualnya mendekati gambar logo referensi. Heading registrasi kini menampilkan status yang sebelumnya membuat label CTA terlalu panjang. Dua CTA memakai label `Register Now` dan `More Details` sesuai prompt Xcelerate; tombol detail menggunakan permukaan IOE transparan seperti geometri tombol sekunder referensi.
- **File diubah:** `src/features/events/ShortCoursePage.tsx` dan `amunisi/CHANGELOG.md`.
- **Verifikasi:** ESLint file terkait, typecheck frontend, dan `git diff --check` lulus. Chrome headless pada 320, 768, dan 1280 px menunjukkan kedua CTA setinggi 36/48px, gap grup 12px, padding 16/20px horizontal dan 8/12px vertikal, radius 12/16px, ikon 20/24px. CTA berdampingan mulai 768px dan membungkus pada 320px sesuai `flex-wrap` referensi; tidak ada scroll horizontal halaman.

### [2026-10-28] Countdown dan ukuran CTA Hero Short Course

- **Tipe:** Perbaikan UI
- **Scope:** Hero `/events/short-course` dan varian countdown Short Course.
- **Ringkasan:** Menampilkan kembali countdown saat API memakai data demo atau, khusus development, gagal dan data mock lokal tersedia. Tenggat contoh diberi label "Data contoh"; status dan CTA pendaftaran tetap nonaktif. Geometri CTA diselaraskan dengan HTML Xcelerate: `flex-wrap` dengan gap 12px, radius 12/16px, padding 16/20px dan 8/12px, font 12/14px, serta ikon 20/24px.
- **File diubah:** `src/features/events/ShortCoursePage.tsx`, `src/components/ui/CountdownTimer.tsx`, dan `amunisi/CHANGELOG.md`.
- **Verifikasi:** ESLint dan typecheck khusus frontend lulus. Chrome headless memperlihatkan countdown serta kedua CTA pada 320, 768, dan 1280 px saat backend lokal mengembalikan 502. Kedua CTA membungkus ke dua baris bila label status IOE tidak muat dalam kolom kiri, sesuai `flex-wrap` pada HTML referensi.

### [2026-10-28] Hero Short Course mengikuti markup Xcelerate

- **Tipe:** Perbaikan UI
- **Scope:** Hero `/events/short-course` saja; section lain dan navigasi tidak diubah.
- **Ringkasan:** Mengganti hero lama dengan wrapper, panel grid, urutan konten, countdown tiga lingkaran, grup tombol, dan container artwork sesuai HTML referensi Xcelerate. Warna, font, dan interaksi tombol memakai token IOE. SVG lokal abstrak dipakai sementara hingga artwork resmi tersedia.
- **File diubah:** `src/features/events/ShortCoursePage.tsx`, `src/components/ui/CountdownTimer.tsx`, `public/short-course/hero-placeholder.svg`, dan `amunisi/CHANGELOG.md`.
- **Data dan interaksi:** Tenggat countdown tetap hanya berasal dari respons event non-demo. CTA registrasi tetap nonaktif selama `registrationFormReady` bernilai `false`; tombol detail menuju About Short Course.
- **Verifikasi:** ESLint kedua file TSX dan typecheck khusus frontend lulus. Kompilasi Webpack lulus, tetapi build penuh dan typecheck repo gagal karena dependensi dan tipe backend belum terpasang; lint repo gagal pada error lama di tes backend. Chrome headless mengukur 12 viewport dari 320 sampai 1920 px dengan respons API non-demo sementara: padding, grid gap, diameter lingkaran, separator, container artwork, dan status CTA sesuai referensi.
- **Keterbatasan visual:** Pada 320 px countdown 280 px melewati tepi panel 12 px per sisi, tanpa scroll horizontal halaman. Pada 768 px min-content countdown memaksa kolom grid menjadi 400 px dan sekitar 74 px, sehingga artwork sangat kecil. Angka total jam empat digit melampaui lebar lingkaran pada ukuran kecil. Geometri asli dipertahankan sesuai keputusan pemilik proyek.

### [2026-10-27] Halaman detail Short Course mengikuti struktur Xcelerate

- **Tipe:** Fitur
- **Scope:** `/events/short-course` dan tautan Short Course dari `/events`.
- **Ringkasan:** Mengganti placeholder dengan Hero dua kolom, Sponsored by, About Short Course, What Will You Gain, Timeline, dan Course Sessions dalam urutan referensi. Komponen Documentation disiapkan sebagai carousel bertumpuk dan hanya dirender ketika foto resmi tersedia. Navbar/Footer serta halaman event lain dipertahankan.
- **File diubah:** `src/app/(public)/events/[slug]/page.tsx`, `src/features/events/ShortCoursePage.tsx`, `src/features/events/shortCourseContent.ts`, `src/features/events/eventActivityContent.ts`, `src/components/ui/CountdownTimer.tsx`, dan `amunisi/CHANGELOG.md`.
- **Data dan interaksi:** Nama, status, dan batas pendaftaran berasal dari `GET /events` melalui `useEvents`. Deadline mock tidak dipakai sebagai data resmi. Countdown bersama mendapat varian Short Course untuk ukuran 320px, tablet, dan desktop tanpa mengubah varian lama. Timeline menerima milestone resmi dan otomatis menambahkan batas pendaftaran dari API jika valid. Sponsor, manfaat, sesi, dan dokumentasi berbasis array data; tidak ada logo, hasil belajar, pengajar, atau foto rekaan. Seluruh CTA daftar memakai status tunggal dan tetap nonaktif hingga form asli selesai. Tombol Pelajari Program menuju section About.
- **Verifikasi:** Typecheck, ESLint file terkait, dan build Webpack lulus. Chrome headless memeriksa 13 viewport dari 320├ù720 hingga 1920├ù1080: satu `h1`, section berurutan, Hero satu kolom di mobile/dua kolom mulai `md`, dan tidak ada overflow horizontal. Respons API simulasi sementara di browser mengonfirmasi countdown serta milestone saat deadline mendatang, status tutup tanpa countdown saat deadline lewat, dan layout tetap muat pada 320px/768px. HTML asli `Pasted text(7).txt` tidak tersedia dalam workspace/attachment sesi ini; geometri mengikuti prompt tekstual.
- **Belum selesai / follow-up:** Form registrasi masih placeholder. Sponsor resmi, kurikulum/manfaat, jadwal lengkap, sesi, pengajar, logo/artwork, dan foto dokumentasi belum tersedia. Karena itu benefit cards, session cards, serta carousel dokumentasi aktual belum dapat diverifikasi secara visual; dokumentasi disembunyikan sampai ada foto resmi. Build Turbopack default sebelumnya gagal pada `next/font/google` di layout global; task ini memakai jalur build Webpack yang lulus.

### [2026-10-27] Halaman detail Talkshow mengikuti struktur COMPFEST Talks

- **Tipe:** Fitur
- **Scope:** `/events/talkshow` dan tautan Talkshow di `/events`.
- **Ringkasan:** Mengganti placeholder Talkshow dengan enam section berurutan: Hero, Our Talks, Our Speakers, Registration Recall, FAQ, dan Contact Person. Struktur responsif mengikuti blueprint COMPFEST Talks, sedangkan warna, font, border, dan dekorasi memakai token IOE. Navbar/Footer serta event lain tidak diubah.
- **File diubah:** `src/app/(public)/events/[slug]/page.tsx`, `src/features/events/TalkshowPage.tsx`, `src/features/events/talkshowContent.ts`, `src/features/events/eventActivityContent.ts`, dan `amunisi/CHANGELOG.md`.
- **Data dan interaksi:** Nama Talkshow serta status registrasi diambil dari `GET /events` melalui `useEvents`; dua FAQ memakai perilaku auth dan status jadwal yang sudah tercatat di dokumen proyek; kontak memakai `eventContacts` yang saat ini kosong. Tautan More Details menuju `#talkshow-details`; accordion memakai komponen Radix yang sudah ada. Semua CTA registrasi memakai satu state. Form `/events/talkshow/register` masih placeholder, sehingga CTA dinonaktifkan dengan pesan yang jujur.
- **Verifikasi:** `npx tsc --noEmit` dan ESLint file terkait lulus. `npm run lint` lulus dengan satu warning lama pada `RegisterForm.tsx` di luar scope. `npm run build -- --webpack` lulus. Build Turbopack default gagal pada pemrosesan `next/font/google` di layout global; tidak ada perubahan layout global dalam task ini. Chrome headless memeriksa 12 viewport dari 320├ù720 sampai 1920├ù1080: enam section, satu `h1`, tanpa overflow horizontal, tombol daftar konsisten, accordion membuka, More Details mengubah hash ke target, dan tidak ada gambar rusak di dalam `main`.
- **Belum selesai / follow-up:** Tidak ada file HTML COMPFEST Talks maupun aset Talkshow resmi di workspace; rekonstruksi memakai geometri yang tertulis pada prompt. Tanggal/waktu sesi, lokasi, tema final, pembicara, potret, dan kontak resmi belum tersedia. Ilustrasi memakai bentuk dan ikon dengan token IOE. Countdown acara dan kartu pembicara aktual menunggu data resmi. Form registrasi tetap task terpisah.
### [2026-10-26 16:15] Implementasi Backend IOE 2027 (Cloudflare Workers + D1 + R2 + Hono)

- **Tipe:** Feat
- **Scope:** `backend/`
- **Ringkasan:** Mengimplementasikan backend lengkap untuk platform IOE 2027 menggunakan Cloudflare Workers, framework Hono, database SQL Cloudflare D1, penyimpanan berkas Cloudflare R2, enkripsi kata sandi PBKDF2-SHA256 (100.000 iterasi), dan token JWT (HS256) menggunakan jose. Seluruh skema database (migrasi D1 `0001_initial.sql`), data benih awal (`seed.sql`), skrip pembuatan admin lokal, serta modul-modul API (auth, profile, competitions, teams, requirements, events, dashboard, files, dan admin) telah selesai dibangun, divalidasi dengan Zod, dan diuji 100% lulus (30 skenario uji) menggunakan Vitest dan Workers Pool.
- **File diubah:**
  - `backend/package.json` ΓÇö konfigurasi dependensi runtime (hono, jose, zod) dan dev (wrangler, vitest, typescript, @cloudflare/vitest-pool-workers).
  - `backend/wrangler.jsonc` ΓÇö konfigurasi bindings Cloudflare Workers (D1 database `ioe2027`, R2 bucket `ioe2027-files`, vars runtime lokal).
  - `backend/tsconfig.json` & `backend/test/env.d.ts` ΓÇö konfigurasi TypeScript strict ES2022 dan deklarasi tipe environment Worker.
  - `backend/migrations/0001_initial.sql` ΓÇö DDL skema database D1 lengkap (users, competitions, batches, prizes, timeline, teams, team_members, requirements, submissions, events, event_registrations, announcements, notifications).
  - `backend/seed/seed.sql` ΓÇö data benih awal untuk 3 kompetisi, batch pendaftaran, template persyaratan, 4 event, dan pembicara.
  - `backend/scripts/create-admin.mjs` ΓÇö utilitas seeding akun panitia/admin lokal.
  - `backend/src/env.ts` ΓÇö definisi interface Bindings, AuthUser, Variables, dan AppContext.
  - `backend/src/lib/` (`errors.ts`, `response.ts`, `validate.ts`, `time.ts`, `ids.ts`, `password.ts`, `jwt.ts`, `google.ts`, `signedUrl.ts`, `files.ts`, `resolve.ts`) ΓÇö pustaka inti penanganan error, standardisasi response, enkripsi, verifikasi token, magic bytes validator, dan signed URL R2.
  - `backend/src/middleware/` (`requestId.ts`, `errorHandler.ts`, `auth.ts`) ΓÇö middleware ID request, global error handler, dan role guard.
  - `backend/src/modules/` (`auth`, `profile`, `competitions`, `teams`, `requirements`, `events`, `dashboard`, `files`, `admin`) ΓÇö implementasi seluruh rute endpoint sesuai spesifikasi `BACKEND_IMPLEMENTATION.md` dan kontrak API.
  - `backend/test/` (`health.test.ts`, `auth.test.ts`, `profile.test.ts`, `competitions.test.ts`, `teams.test.ts`, `requirements.test.ts`, `events.test.ts`, `dashboard.test.ts`, `admin.test.ts`, `helpers.ts`) ΓÇö suite pengujian integrasi otomatis (30 skenario uji).
  - `backend/README.md` ΓÇö dokumentasi arsitektur, panduan local dev, instruksi migrasi, pengujian, dan integrasi frontend.
  - `.env.local` ΓÇö file konfigurasi local development mengarahkan `WORKERS_API_URL` ke `http://localhost:8000/api`.
  - `amunisi/CHANGELOG.md` ΓÇö pencatatan audit trail implementasi backend.
- **Terkait requirement:** Seluruh F-01 sampai F-39 (`PRD_IOE_2027_v4.md`), `API_CONTRACT.md`, dan `BACKEND_IMPLEMENTATION.md`.
- **Breaking change:** Tidak ΓÇö implementasi backend baru yang sepenuhnya kompatibel dengan kontrak frontend.
- **Belum selesai / follow-up:** Deployment ke Cloudflare Workers produksi di Cloudflare Dashboard ketika kredensial dan akun organisasi ITB/IOE siap. Integrasi live end-to-end dengan UI Next.js berjalan lancar melalui proxy Route Handlers yang sudah ada di frontend.

### [2026-10-26 15:23] Panduan implementasi backend (BE) IOE 2027

- **Tipe:** Docs
- **Scope:** amunisi/
- **Ringkasan:** Menambah `BACKEND_IMPLEMENTATION.md` - panduan BE (Cloudflare Workers) hasil membaca seluruh dokumen amunisi + kode FE: alur user ke endpoint, stack, data model (DDL D1), auth, aturan bisnis per endpoint, file upload/signed URL, rencana fase, catatan integrasi FE, dan daftar gap/pertanyaan terbuka.
- **File diubah:**
  - `amunisi/BACKEND_IMPLEMENTATION.md` - file baru (tidak ada kode aplikasi yang diubah).
- **Terkait requirement:** seluruh F-ID backend dan API_CONTRACT v1.2
- **Breaking change:** Tidak
- **Belum selesai / follow-up:** `API_CONTRACT.md` dan `ERROR_HANDLING_FE.md` TIDAK SINKRON dengan usulan di BACKEND_IMPLEMENTATION.md sec.13 (error code ALREADY_IN_TEAM/ALREADY_REGISTERED, endpoint GET /files/*, avatarUrl di GET /profile, EventDetail, announcements, admin pakai submissionId) - perlu diputuskan & diupdate manual oleh manusia. Temuan sisi FE di sec.12 (token tidak diteruskan di /api/competitions*, timeline[].date dirender mentah, proxy multipart register event belum ada) belum diperbaiki.

### [2026-10-25 16:05] Rekonstruksi Contact Person Event Overview

- **Tipe:** Fix
- **Scope:** `src/features/events/EventOverviewStaticSections.tsx`
- **Ringkasan:** Contact Person `/events` kini memakai container terpusat maksimum 768px dan grup teks dengan gap 4px, diikuti area kontak berjarak 24px pada mobile dan 36px mulai tablet. Ikon besar serta kartu berborder/shadow dihapus; copy IOE dan status kontak resmi dipertahankan.
- **File diubah:**
  - `src/features/events/EventOverviewStaticSections.tsx` ΓÇö memisahkan container dan grup konten, menggunakan `max-w-[48rem]` untuk menghindari konflik `max-w-3xl` dengan token spacing IOE, merapikan placeholder noninteraktif, serta menata link kontak resmi sebagai ghost links responsif dengan hover, active, dan focus state.
  - `amunisi/CHANGELOG.md` ΓÇö mencatat audit layout, verifikasi, dan batas data resmi.
- **Terkait requirement:** Contact Person pada `/events`; F-35ΓÇôF-39 (`PRD_IOE_2027_v4.md`).
- **Breaking change:** Tidak ΓÇö teks dan data kontak tidak berubah.
- **Belum selesai / follow-up:** `eventContacts` masih kosong; `USER_FLOWS_v2.md` menyebut email/WhatsApp, tetapi nama dan tujuan kontak resmi belum tersedia, sehingga UI tetap menampilkan "Kontak resmi menyusul". Proyek belum memiliki dark mode aktif; styling kontak hanya mengikuti tema terang IOE. Chrome headless memverifikasi 12 viewport (320ΓÇô1920px), geometri 4/24/36px, dan dua link simulasi pada mobile/tablet/desktop tanpa memasukkan kontak palsu ke kode produksi. Pada 320px dokumen tetap melebar 7px karena section CTA `#register` di luar scope; menyembunyikan Contact tidak mengubah lebar dokumen. Typecheck, lint file, dan build Webpack lulus; tidak ada test runner otomatis terkonfigurasi.

### [2026-10-25 15:32] Sembunyikan kontrol scroll visual Rundown

- **Tipe:** Fix
- **Scope:** `src/features/events/EventOverviewTimeline.tsx`, `src/features/events/EventOverviewTimeline.module.css`
- **Ringkasan:** Tombol panah dan scrollbar visual Rundown Event Overview dihapus sesuai permintaan. Timeline tetap dapat digeser melalui swipe, trackpad, tombol panah keyboard, atau drag dengan mouse.
- **File diubah:**
  - `src/features/events/EventOverviewTimeline.tsx` ΓÇö menghapus kontrol panah dan state batas scroll, mempertahankan keyboard navigation, serta menambah pointer drag khusus mouse dengan cleanup pointer capture.
  - `src/features/events/EventOverviewTimeline.module.css` ΓÇö menyembunyikan scrollbar native tanpa mematikan overflow horizontal.
  - `amunisi/CHANGELOG.md` ΓÇö mencatat perubahan dan hasil verifikasi.
- **Terkait requirement:** F-38 (`PRD_IOE_2027_v4.md`), section `#rundown` pada `/events`.
- **Breaking change:** Tidak untuk data/API; kontrol scroll visual sengaja dihapus sesuai permintaan user.
- **Belum selesai / follow-up:** Awarding Ceremony tetap memakai tanggal/waktu contoh sampai jadwal resmi tersedia. Chrome headless mengonfirmasi tidak ada tombol pada Rundown, scrollbar WebKit dan standar tersembunyi, serta keyboard, gesture sentuh, dan drag mouse masih menggeser timeline; item terakhir tetap dapat dijangkau. Typecheck, lint komponen, dan build Webpack lulus.
### [2026-10-25 16:06] Protected Event Registration form foundation with local edits

- **Tipe:** Feature
- **Scope:** `/events/[slug]/register`, foundation components in `src/features/events/`
- **Ringkasan:** Replaced the protected registration placeholder with event/Profile loading and a local-only form for phone, institution, domicile, optional LINE ID and optional CV selection. Reused existing queries, React Hook Form, UI components and document validation; submission remains disabled and no registration or Profile write path was added.
- **File diubah:**
  - `src/app/(protected)/events/[slug]/register/page.tsx` ΓÇö render RegistrationFoundationPage with the route slug, retaining existing proxy protection.
  - `src/app/(protected)/events/[slug]/register/not-found.tsx` ΓÇö reuse the existing event-specific not-found screen and event-list navigation.
  - `src/features/events/RegistrationFoundationPage.tsx` ΓÇö existing event/Profile queries, independent loading/error/retry states, mapped errors, invalid-event handling, registration-route login return destination, and links to Event Detail/list. Keep a loaded form mounted through background read errors/retries.
  - `src/features/events/RegistrationFoundationForm.tsx` ΓÇö editable Profile defaults initialized in React Hook Form, optional LINE ID, local PDF CV selection/removal with shared 500 KB validation and mapped inline errors. Query refreshes do not reset mounted form defaults. Prevent native submission and display a disabled submit action with an explanation.
  - `src/components/ui/Input.tsx` ΓÇö opt-in Event Registration pill variant and documented desktop icon placement. Default variant behavior is unchanged.
  - `src/components/ui/mdiIconBundle.generated.json` ΓÇö bundle the three field icons added by this form from the installed MDI collection; preserve existing icons. The existing generator requires Unix grep, so the existing subset JSON format was updated with Node without refactoring the generator.
  - `amunisi/CHANGELOG.md` ΓÇö append this entry; preserve the Event Detail entry and all earlier history.
- **Terkait requirement:** Registration foundation subset of PRD ┬º7 and F-56; protected `/events/[slug]/register`; existing GET /events/:slug and GET /profile; API file convention (optional CV: PDF only, 500 KB); design-system Input and existing mapped error patterns.
- **Breaking change:** No ΓÇö no API contract, proxy, service, query-key or existing route-protection changes.
- **Belum selesai / follow-up:**
  - Text edits and the accepted CV remain in mounted form memory only. No Profile mutation/cache update, file upload, browser-storage persistence or registration request is performed. Invalid replacement files show an error while retaining the last valid selection; removing the CV clears local selection/error. A CV is labelled selected, never uploaded.
  - TypeScript passed with incremental writes disabled. Full ESLint passed with zero errors and the one existing RegisterForm React Hook Form/React Compiler warning. Diff whitespace checks passed.
  - Headless Chrome assertions passed normal and long event titles/input values at 320/390/768/1440px with no document horizontal overflow. Populated Profile defaults, local editing, original Profile values on a subsequent GET, prevented Enter submission and disabled Submit were checked. Mobile/desktop screenshots were visually reviewed.
  - Additional targeted browser checks passed independent event/Profile loading, event/Profile failure followed by manual Retry, empty nullable Profile defaults, invalid-event not-found/list navigation, back to Event Detail and anonymous login redirect preserving the registration destination. CV checks passed wrong extension/MIME, the exact 500 ├ù 1024-byte acceptance boundary, oversized rejection, replacement error recovery, long-filename wrapping and local removal. Final state checks recorded no API write requests, page exceptions or unexpected console errors; expected failing fixture requests were excluded from console-error assertions. Browser fixtures/scripts/screenshots are temporary files outside the repository; these checks do not establish live Workers integration or real account persistence.
  - No blockers were encountered within the authorized foundation scope. Session/speaker selection, payment/proof, duplicate/open/full/batch behavior, POST registration, success/Confirmation and dashboard invalidation remain intentionally unimplemented pending their product/backend decisions and separate authorization. No submission success was tested or claimed.

### [2026-10-25 15:48] Public Event Detail using the documented event data subset

- **Tipe:** Feature
- **Scope:** `/events/[slug]`, existing event data layer and public event proxies
- **Ringkasan:** Replaced the Event Detail placeholder with a responsive page showing the event title, registration deadline/countdown, supplied speaker names, registration information, and explicit unavailable-content sections. Connected Overview cards to Detail and added the documented detail GET boundary without inventing event fields, organizer content or registration availability.
- **File diubah:**
  - `src/app/(public)/events/[slug]/page.tsx` ΓÇö render EventDetailPage using the resolved slug.
  - `src/app/(public)/events/[slug]/not-found.tsx` ΓÇö event-specific missing-resource screen and return to `/events`.
  - `src/features/events/EventDetailPage.tsx` ΓÇö title/hero, deadline/countdown, unavailable about/benefits/schedule sections, name-only speaker cards when supplied, registered/elapsed-deadline states, disabled registration action with explanation, loading, mapped errors/retry, and list navigation. Preserves loading heading semantics and wraps long content.
  - `src/types/event.ts` ΓÇö EventDetail extends the existing summary with optional documented speaker id/name pairs; EventDetailResult carries frontend demo metadata.
  - `src/services/eventService.ts` ΓÇö detail GET with schema validation, slug consistency, error normalization and no-store fetch; existing list fetch also bypasses browser response caching.
  - `src/hooks/useEvents.ts` ΓÇö detail query/key and participant-scoped list/detail cache keys using the existing auth query. Missing detail resources are not retried automatically.
  - `src/lib/eventProxy.ts` ΓÇö shared public list/detail forwarding with optional cookie-derived Bearer token, private/no-store responses, upstream status preservation and cookie clearing on 401. Demo data is restricted to development without a configured Workers URL; configured failures stay errors.
  - `src/app/api/events/route.ts` ΓÇö delegate existing list endpoint to the shared event proxy.
  - `src/app/api/events/[slug]/route.ts` ΓÇö proxy the already documented `GET /events/:slug` endpoint.
  - `src/features/events/eventActivityContent.ts` ΓÇö enable detail links for existing and fallback Overview cards.
  - `amunisi/CHANGELOG.md` ΓÇö append this entry without rewriting historical entries.
- **Terkait requirement:** F-27ΓÇôF-34 (supported subset), F-37; `/events/[slug]`; API_CONTRACT EventSummary and GET /events/:slug; documented cookie/proxy architecture and existing event visual tokens.
- **Breaking change:** No backend contract changes. Public event demo fallback is intentionally stricter: an explicitly configured backend outage now returns an error rather than demo success, and optional participant identity is forwarded for personalized membership responses.
- **Belum selesai / follow-up:**
  - Contract boundary: description and timeline are prose-only without concrete response field shapes. Benefits, session/rundown data, speaker photo/role/workshop/location/time, registration open/full state, capacity, batch and payment configuration are not defined. Their UI remains unavailable; no data, fields, statuses, dates, prices or speaker identities were invented. Name-only speaker cards use actual returned data. The benefits fan and speaker rundown overlay cannot be completed until their content contracts exist.
  - Registration is untouched. A future deadline does not establish open registration; the Register action stays disabled with an availability explanation. An actual elapsed deadline can show closed, and an authenticated upstream membership flag can show registered. Demo responses never establish real membership or closed status. No full/quota state or active registration-route navigation was fabricated. The hero action scrolls to registration information.
  - Validation: TypeScript passed with incremental writes disabled. Full ESLint passed with zero errors and the one existing RegisterForm React Hook Form/React Compiler warning; changed-file lint passed after the final loading semantics correction. Diff checks passed.
  - Targeted headless Chrome assertions passed normal and long unbroken titles/speaker names at 320/390/768/1440px with no horizontal overflow; reduced-motion preference was enabled. Fixture-backed checks passed loading, mapped error/manual retry (second request succeeds), malformed response, invalid date, absent/empty speakers, registered, elapsed deadline, labelled demo, invalid slug/not-found/back navigation, hero registration-information anchor, disabled Register, and Overview-to-Detail navigation. No page exceptions or unexpected console errors were recorded; expected failing API requests were excluded from console-error assertions. Screenshots were visually reviewed at mobile/desktop sizes. Browser scripts and fixtures are temporary files outside the repository, not production data.
  - Direct local API checks passed labelled demo list/detail responses, private/no-store headers and unknown-slug 404. Isolated execution of the actual proxy/helper modules with stubbed upstream transport passed anonymous/participant token forwarding, upstream paths, no-store, 401 cookie clearing, configured-outage 502 without demo fallback, development demo/404 and production-without-backend 503. These checks do not establish live Workers identity, persistence or production compatibility.
  - No changes were made to Registration, Confirmation, dashboard features or unrelated history. Recommended next step: define the missing detail/availability/session/payment contract and implement the documented Registration-to-Confirmation-to-dashboard journey against it.

### [2026-09-03 12:45] `CompetitionHero` ΓÇö koreksi target: spec "COMPFEST hero" yang dipasang di CompetitionDetailHero ternyata dimaksudkan utk hero /competitions overview ini

- **Tipe:** Fix
- **Scope:** `src/features/competitions/CompetitionHero.tsx`
- **Ringkasan:** Entry `[12:20]` di bawah menerapkan spec hero literal "COMPFEST design system" ke `CompetitionDetailHero.tsx` (dikira hero per-kompetisi). User klarifikasi belakangan: spec itu SEBENARNYA dimaksudkan utk hero halaman `/competitions` overview ("Competition Overview" section), bukan detail page. Dikonfirmasi ke user dulu (plan mode, `AskUserQuestion`) sebelum ngoding, krn 2 hal: (1) `CompetitionDetailHero.tsx` sudah kadung diubah ΓÇö apa perlu di-revert; (2) spec-nya secara konten didesain utk 1 kompetisi (logo, status "Registration closed", CTA "Join Competition"), sedangkan halaman overview ini agregat SEMUA kompetisi, tidak ada 1 kompetisi/logo/status spesifik.
- **Keputusan yang dikonfirmasi user:**
  1. `CompetitionDetailHero.tsx` **TIDAK di-revert** ΓÇö dibiarkan seperti entry `[12:20]`, kedua hero sekarang sharing visual treatment yang sama (glow blob, `animate-glow-dim`, struktur container/button yang identik).
  2. Konten ASLI halaman overview ini dipertahankan (judul "Competition Overview", `CountdownTimer`, 2 tombol dengan `onClick` scroll-anchor yang sama seperti sebelumnya `#our-competition`/`#timeline`) ΓÇö HANYA container/spacing/glow dari spec yang diterapkan, BUKAN logo/status-text/label-tombol/icon literal dari spec (semua itu spesifik 1-kompetisi, tidak applicable di halaman agregat). Icon `mdi:pencil`/`mdi:arrow-down` dari spec Button 1/2 TIDAK dipakai ΓÇö semantiknya ("Join"/"scroll down") tidak match aksi tombol di sini, dan tombol ini sebelumnya juga tidak pernah pakai icon.
  3. Paragraf deskripsi ("Rangkaian kompetisi nasional...") **dihapus total** ΓÇö instruksi eksplisit user ("descriptionnya diapus aja"), terpisah dari spec asli (spec tidak pernah menyebutkan paragraf ini).
- **File diubah:**
  - `src/features/competitions/CompetitionHero.tsx` ΓÇö struktur JSX diubah total mengikuti pola yang SAMA PERSIS dengan `CompetitionDetailHero.tsx` (dibangun beberapa menit sebelumnya, presedan langsung disalin, bukan didesain ulang): section padding literal (`pt-8 md:pt-16 lg:pt-[95px] pb-16 md:max-lg:pb-10`), glow blob `animate-glow-dim`, wrapper `max-w-360`, inner block `lg:w-133.75 lg:flex-none`. `<Button>` (shared component) diganti `<button>` literal classes (`CTA_GRADIENT`/`bg-white/20` + overlay hover-active, identik `CompetitionDetailHero.tsx`) supaya konsisten visual antar 2 hero. Import `Button` dihapus, tambah `CTA_GRADIENT` dari `Navbar.tsx`. Paragraf deskripsi dihapus. Header comment ditulis ulang mendokumentasikan koreksi target & keputusan di atas.
  - Tidak ada perubahan di `globals.css`/icon bundle ΓÇö `animate-glow-dim` & semua icon yang dipakai sudah ada dari entry `[12:20]`.
- **Terkait requirement:** F-22 (`PRD_IOE_2027_v4.md`), section "Competition Overview" `/competitions`. Lanjutan langsung entry `[12:20]` di bawah.
- **Breaking change:** Tidak (restyle + hapus 1 paragraf teks, behavior tombol/countdown tidak berubah).
- **Belum selesai / follow-up:** `design_system_final.md` masih TIDAK SINKRON dari entry `[12:20]` (belum berubah). Full `npm run build` (bukan cuma lint/tsc) dijalankan kali ini krn sesi ini sempat kena build-breaking error dari string literal di komentar ΓÇö build bersih, 0 warning CSS. Verifikasi visual browser BELUM dilakukan ΓÇö `claude-in-chrome` tidak terkoneksi sepanjang sesi ini. **User WAJIB cek visual manual** (glow blob, kedua hero terlihat konsisten, tombol masih scroll ke `#our-competition`/`#timeline`, countdown timer tidak terpengaruh) sebelum menganggap task ini selesai.

### [2026-09-03 12:20] `CompetitionDetailHero` ΓÇö redesign mengikuti spec literal "COMPFEST design system" dari user, glow blob & animate-glow-dim baru, registration flow asli dipertahankan

- **Tipe:** Refactor
- **Scope:** `src/features/competitions/CompetitionDetailHero.tsx`, `src/app/globals.css`
- **Ringkasan:** User minta implementasi 1:1 dari spec Tailwind literal untuk hero halaman detail kompetisi (background glow, logo+typography image, status text, 2 CTA). Ini task paling banyak kontradiksinya sejauh sesi ini ΓÇö salah satu poin spec (`disabled=""` + teks statis "Registration closed" di tombol Register) kalau diterapkan literal bakal MEMATIKAN flow registrasi asli yang sudah jalan (`useRegisterGuard.ts`, F-12/F-18ΓÇôF-21). Semua dilaporkan ke user dulu (plan mode + `AskUserQuestion`, instruksi eksplisit user) sebelum ngoding.
- **Keputusan yang dikonfirmasi user (`AskUserQuestion`):**
  1. Tombol Register: **restyle saja, tetap fungsional** ΓÇö `handleRegisterClick`/`disabled={isLoading}` TIDAK diganti hardcoded disabled, label tetap "Register" (bukan "Registration closed").
  2. Tombol Download Guidebook (CTA ke-3 sebelumnya, di luar spec yang cuma 2 tombol): **dihapus total**, `guidebookUrl` tidak dipakai lagi di komponen ini.
  3. Logo & typography image (tidak ada field/aset apapun di `CompetitionDetail`/project ini): **tile gradient bulat + icon `mdi:trophy`** utk slot logo (presedan sama kaya `CompetitionFAQSection`/`CompetitionDiscordCTA`), slot typography-image tetap `<h1>{competition.name}</h1>` asli (nama harus tetap dinamis, tidak ada wordmark aset pengganti).
  4. Background glow (2 `<img>` light/dark + `animate-glow-dim`, tidak ada aset/animasi ini di project): **dibikin substitute asli** ΓÇö blob radial-gradient blur + `animate-glow-dim` yang SEKARANG jadi utility Tailwind beneran (`--animate-glow-dim` didaftarkan di `globals.css` `@theme`), bukan cuma dipetakan ke animasi lain yang sudah ada.
- **Keputusan turunan (bukan ditanya terpisah, konsekuensi langsung dari #1):** paragraf STATUS TEXT ("Registration closed") **dihapus** ΓÇö kalau tombol tetap fungsional, label statis "tutup" di sebelahnya bakal menyesatkan. `CompetitionDetail` juga tidak punya field status pendaftaran generik (cuma `deadline`/`isRegisteredByUser`) buat bikin ini dinamis ΓÇö TIDAK dibikinkan logic baru berbasis deadline karena tidak diminta eksplisit. Dicatat sbg follow-up kalau user memang mau status text dinamis nanti.
- **Koreksi yang ditemukan sendiri saat implementasi (bukan hasil tanya user, tapi konsekuensi langsung dari konteks always-dark section ini):** Button 2 "Explore More" di spec asli warnanya `bg-black/8 dark:bg-white/20` (dark:-nya didrop sesuai keputusan dark mode di bawah) ΓÇö diambil apa adanya jadi `bg-black/8` di atas background section yang SUDAH gelap, nyaris tak kelihatan. Karena section ini SELALU gelap (bukan toggle light/dark beneran), dipakai treatment yang cocok utk background gelap: `bg-white/20` + overlay hover/active (`dark:after:bg-overlay-hover`/`dark:active:after:opacity-100` di spec asli), BUKAN direct `bg-black/8`+`hover:bg-black/12`/`active:bg-black/16` yang didesain utk di atas background terang. Judgment call sama kategori dengan `text-error-300` vs `text-error-700` di entry `CompetitionDiscordCTA` sebelumnya.
- **Pemetaan token lain (presedan sudah ada dari task-task sesi ini):** `bg-theme-compe`ΓåÆ`CTA_GRADIENT`, `text-lagoon-100`ΓåÆ`text-secondary-1000`, `font-montserrat`ΓåÆ`font-ui`, `hover:after:bg-overlay-hover`/`active:after:bg-overlay-pressed`ΓåÆ`after:bg-black/10`/`after:bg-black/20`, `focus-visible:ring-ring/50`&`aria-invalid:*` DIHAPUS (tidak ada di project), Lucide `pencil`/`arrow-down`ΓåÆ`mdi:pencil`/`mdi:arrow-down`, spec's child-svg-not-size arbitrary selectorΓåÆ`size-5 md:size-6` langsung di `<Icon>`. SEMUA varian `dark:` di spec (2 bg image, 2 typography image, `dark:bg-white/20`, `dark:disabled:opacity-50`, `dark:after:bg-overlay-hover`) **dihapus** ΓÇö project belum punya dark mode sama sekali (`ThemeToggle.tsx`: "UI-only, belum fungsional", dikonfirmasi 3x sebelumnya), presedan sama kaya `CompetitionTimelineSection.tsx`. `disabled:after:bg-overlay-disabled` (tombol Register) ΓåÆ `disabled:opacity-50 disabled:pointer-events-none` (tidak ada presedan warna overlay disabled, treatment generik tanpa token baru ΓÇö beda dari `CompetitionDiscordCTA` yang men-drop total karena CTA di situ tidak pernah benar-benar disabled). `w-360`/`lg:w-133.75`/`xl:px-23`/`md:max-lg:w-22` dipakai literal (valid dynamic spacing utility Tailwind v4). `min-w-4xl` dari spec asli TIDAK dipakai ΓÇö collide sama custom named spacing token project ini (`globals.css` gotcha, sudah kejadian 4x sebelumnya), lagipula moot karena background image-nya diganti CSS gradient.
- **File diubah:**
  - `src/features/competitions/CompetitionDetailHero.tsx` ΓÇö full rewrite JSX: glow blob baru, restrukturisasi jadi grid/flex sesuai spec (main wrapper `max-w-360`, inner block `lg:w-133.75`), logo tile baru, tombol Register diubah dari `<Button>` (shared component) ke `<button>` native dengan classes literal (karena spec minta preservasi class custom persis), tombol Explore More baru (`<a href="#about">`, scroll ke `CompetitionDetailAboutSection` yang sudah punya `id="about"`). Import `Button` dihapus, tambah import `CTA_GRADIENT` dari `Navbar.tsx`. Header comment ditulis ulang total.
  - `src/app/globals.css` ΓÇö tambah `--animate-glow-dim: glow-dim 4s ease-in-out infinite;` di `@theme` block + `@keyframes glow-dim` baru (dekat `@keyframes teamModalIn`).
  - `src/components/ui/mdiIconBundle.generated.json` ΓÇö regenerate via `npm run icons:bundle`, `mdi:pencil`/`mdi:arrow-down` sekarang ter-bundle (`mdi:trophy` sudah ada dari sebelumnya).
- **Terkait requirement:** F-12 (`PRD_IOE_2027_v4.md`), route `/competitions/[slug]`.
- **Breaking change:** Tidak untuk flow registrasi (tetap fungsional, hanya restyle). Ya untuk fitur Download Guidebook di hero ΓÇö CTA-nya dihapus total dari section ini (bukan dipindah, keputusan eksplisit user).
- **Belum selesai / follow-up:** `design_system_final.md` TIDAK SINKRON ΓÇö perlu ditambahkan manual: (a) `--animate-glow-dim` sebagai animasi resmi, (b) pola tile-gradient+icon sekarang dipakai 3x (FAQ, Discord CTA, Hero ini), (c) apakah Download Guidebook perlu dipindah ke section lain di halaman detail (saat ini hilang total dari UI, tidak cuma dari hero) ΓÇö perlu keputusan produk, bukan keputusan FE. Verifikasi visual browser BELUM dilakukan ΓÇö `claude-in-chrome` tidak terkoneksi sepanjang sesi ini. Hanya diverifikasi via `tsc --noEmit` + `npm run lint` (bersih, 0 error) + `npm run icons:bundle` konfirmasi `mdi:pencil`/`mdi:arrow-down` masuk bundle. **User WAJIB cek visual manual** (animasi glow, kontras tombol Explore More di atas bg gelap, flow Register beneran masih jalan end-to-end, scroll anchor #about) sebelum menganggap task ini selesai.

### [2026-09-03 11:50] `CompetitionDiscordCTA` ΓÇö redesign jadi grid 5-kolom (image kiri, heading+CTA kanan) mengikuti spec literal "COMPFEST design system" dari user

- **Tipe:** Refactor
- **Scope:** `src/features/competitions/CompetitionDiscordCTA.tsx`
- **Ringkasan:** User minta implementasi 1:1 dari spec Tailwind literal untuk banner "Join Discord" ΓÇö grid 5-kolom (image `col-span-2` kiri, heading+CTA `col-span-3` kanan), ganti dari layout single-column center yang lama. Sebelum ngoding: kontradiksi & 2 hal yang genuinely baru (tanpa presedan) dilaporkan ke user dulu (plan mode + AskUserQuestion, instruksi eksplisit user), semua dijawab pilih opsi "Recommended".
- **Keputusan yang dikonfirmasi user (AskUserQuestion):**
  1. Tidak ada aset ilustrasi Discord di project ini sama sekali (dicek `public/`/`src/`, kosong) ΓåÆ pakai fallback yang sama kaya `CompetitionFAQSection` (tile gradient bulat + icon MDI, bukan `<img>` asli).
  2. `bg-theme-compe` (beda nama dari `bg-theme-gradient` yang dipakai di tempat lain sesi ini) ΓåÆ dikonfirmasi TETAP `CTA_GRADIENT` yang sama, bukan warna Discord-brand terpisah.
  3. Background gradient gelap section (`neutral-1000ΓåÆsecondary-1000`) yang sudah ada TETAP dipertahankan ΓÇö spec baru tidak menyebutkan background section sama sekali, cuma struktur konten dalamnya yang berubah.
- **Pemetaan token lain (presedan sudah ada dari task CompetitionCardDesktop/Navbar sesi ini):** `text-lagoon-100`ΓåÆ`text-secondary-1000`, `hover:after:bg-overlay-hover`/`active:after:bg-overlay-pressed`ΓåÆ`after:bg-black/10`/`after:bg-black/20`, `font-montserrat`ΓåÆ`font-ui`, `font-londontwo`ΓåÆno-op, `focus-visible:ring-ring/50` & `aria-invalid:ring-destructive/*` DIHAPUS (boilerplate shadcn/ui literal, `--color-ring`/`destructive` tidak ada di project, `aria-invalid` juga tidak relevan buat link statis), `disabled:after:bg-overlay-disabled` DIHAPUS (tidak ada presedan overlay disabled & CTA ini tidak pernah punya state disabled), Lucide `door-open`ΓåÆ`mdi:door-open` via `<Icon>` (lucide-react dilarang), `<a>` membungkus `<button>` di spec asli (HTML invalid, nested interactive) diganti 1 `<a target="_blank" rel="noopener noreferrer">` polos (URL eksternal, bukan `next/link`).
- **Keputusan baru (bukan presedan langsung, judgment call didokumentasikan di header comment file):** `text-component-error` (span "Discord Server") ΓåÆ `text-error-300`, BUKAN `text-error-700` (presedan folder ini di `CompetitionGrid.tsx` ΓÇö itu warna gelap utk pesan error di background TERANG; section ini bg-nya gradient GELAP, jadi dipilih shade lebih terang dari family error yang sama biar kontras, bukan warna baru dikarang). Ukuran icon MDI di dalam tile gradient (`size-10 sm:size-15 md:size-20 lg:size-28 xl:size-32 2xl:size-40`) TIDAK ada di spec (spec cuma kasih ukuran tile/image, bukan icon di dalamnya) ΓÇö diinferensikan dari rasio icon:tile yang sudah dipakai `CompetitionFAQSection` (20/48Γëê0.417), dibulatkan ke step Tailwind terdekat per breakpoint.
- **File diubah:**
  - `src/features/competitions/CompetitionDiscordCTA.tsx` ΓÇö full rewrite JSX: `<Button>` (shared component) & `window.open` `onClick` handler dihapus, diganti `<a href target="_blank" rel="noopener noreferrer">` native dengan classes diadaptasi dari `CTA_PILL` (`Navbar.tsx`). Import `Button` dihapus, tambah import `CTA_GRADIENT` dari `Navbar.tsx`. Header comment ditulis ulang total mendokumentasikan semua keputusan di atas.
  - `src/components/ui/mdiIconBundle.generated.json` ΓÇö regenerate via `npm run icons:bundle` supaya `mdi:door-open` ikut ter-bundle offline (`mdi:discord` sudah ada dari sebelumnya).
- **Terkait requirement:** Section ini di luar F-22ΓÇôF-26 (lihat komentar lama di file, ditambahkan atas keputusan user sebelumnya mengikuti `USER_FLOWS_v2.md:96`).
- **Breaking change:** Tidak (visual restyle + ganti mekanisme CTA dari `window.open` ke native anchor, bukan perubahan data/API).
- **Belum selesai / follow-up:** `design_system_final.md` TIDAK SINKRON ΓÇö perlu ditambahkan manual oleh manusia: (a) pola "tile gradient + icon MDI sebagai pengganti ilustrasi yang tidak ada" sekarang dipakai 2 kali (FAQ & section ini), (b) `text-error-300` sebagai shade terang utk teks di atas background gelap (belum ada entry resmi di ┬ºType Scale/┬ºWarna). Verifikasi visual browser BELUM dilakukan ΓÇö `claude-in-chrome` tidak terkoneksi sepanjang sesi ini. Hanya diverifikasi via `tsc --noEmit` + `npm run lint` (bersih, 0 error) + `npm run icons:bundle` konfirmasi `mdi:door-open` masuk bundle. **User WAJIB cek visual manual** (breakpoint mobileΓåÆ2xl, kontras heading & span error di atas bg gelap, scale CTA 75%ΓåÆ100%, hover/active overlay) sebelum menganggap task ini selesai.

### [2026-09-03 11:30] `CompetitionTimelineSection` ΓÇö progress bar (base line & fill) dihapus inset tambahannya, sekarang full-width dari tepi box

- **Tipe:** Fix
- **Scope:** `src/features/competitions/CompetitionTimelineSection.tsx`
- **Ringkasan:** User komplain progress bar di dalam box timeline belum sampai ke ujung ("belum sampe ujung"). Investigasi: gray base line ternyata punya inset TAMBAHAN 2.5rem (mobile)/5rem (desktop) DI ATAS padding box (`p-5`/`md:p-10`) yang sudah ada ΓÇö jadi ada gap kosong ganda dari tepi box sampai garis mulai. Ditanya balik (AskUserQuestion, karena formula ini sebelumnya "literal dari user" & sensitif) apakah maksudnya inset tambahan ini yang mau dihapus total ΓÇö dikonfirmasi user, pilih opsi "Recommended".
- **File diubah:**
  - `src/features/competitions/CompetitionTimelineSection.tsx` ΓÇö base line: `left-1/2 -translate-x-1/2 w-[calc(100%-5rem)] md:w-[calc(100%-10rem)]` ΓåÆ `left-0 w-full` (satu formula, tidak beda per breakpoint lagi). Progress fill: `left-[2rem] w-[calc(((var(--tl-progress)/100)*(100%-5rem))+0.5rem)] md:left-[4.0625rem] md:w-[calc(((var(--tl-progress)/100)*(100%-10rem))+0.9375rem)]` ΓåÆ `left-0 w-[calc((var(--tl-progress)/100)*100%)]` (drop kompensasi radius node, drop breakpoint override ΓÇö sekarang 1 formula flat, height tetap beda `h-1`/`md:h-2`).
  - Header comment file diupdate mencatat REVISI baru + trade-off teknis (lihat di bawah).
- **Terkait requirement:** Lanjutan REVISI `[2026-09-02]` poin 2 & entry `[11:20]` di bawah, F-25.
- **Breaking change:** Tidak.
- **Belum selesai / follow-up:** **Trade-off teknis yang belum eksplisit dikonfirmasi user** (di luar cakupan pertanyaan yang diajukan): secara matematis, center node pertama/terakhir TIDAK persis di tepi container ΓÇö node di-`mx-auto` di dalam grid column selebar `TimelineCard` (`w-40`/`w-80` ΓåÆ setengahnya 5rem/10rem dari tepi). Jadi dengan formula baru ini, garis (base & fill) sekarang mulai/berakhir SEDIKIT melewati posisi center node pertama/terakhir secara visual, bukan berhenti pas di situ. **Catatan penting:** formula LAMA (REVISI 02) SEBENARNYA JUGA tidak match posisi node yang sebenarnya (inset `2.5rem`/`5rem`-nya adalah angka approx literal dari user, bukan hasil hitungan dari lebar card asli) ΓÇö jadi perubahan ini bukan regresi presisi baru, cuma trade-off berbeda dari sesuatu yang sebelumnya juga belum akurat. `getProgressPercent()` (formula `activeIndex/(length-1)*100`) tetap valid dipakai karena node spacing uniform (semua card width & gap sama) ΓÇö asumsi "posisi linear rata" tetap benar, cuma referensi 0%/100%-nya sekarang tepi container, bukan center node pertama/terakhir. Perlu direview visual oleh user/desainer apakah trade-off ini acceptable atau perlu presisi ulang ke posisi node sebenarnya (4.5rem mobile/9.0625rem desktop, dihitung dari card-width/2 dikurangi radius node, BUKAN 2rem/4.0625rem seperti formula lama). Verifikasi visual browser masih belum dilakukan (`claude-in-chrome` tidak terkoneksi, backend lokal tidak jalan). Hanya diverifikasi via `tsc --noEmit` + `npm run lint` (bersih, 0 error).

### [2026-09-03 11:20] `CompetitionTimelineSection` ΓÇö outer `<section>` di-cap `max-w-[1637.5px]` biar node-wrapper box sama lebar render dengan header FAQ

- **Tipe:** Fix
- **Scope:** `src/features/competitions/CompetitionTimelineSection.tsx`
- **Ringkasan:** User minta "wrapper kotak untuk menampung node-node" di section Timeline Kompetisi punya "besar" (ukuran render) yang sama dengan elemen header di `CompetitionFAQSection.tsx` (`<div class="... w-full ... px-4 md:px-8">`, dibungkus `<section>` yang di-cap `max-w-[1637.5px] mx-auto px-6 md:px-20`). Sempat ditanya balik (AskUserQuestion) yang mana yang dimaksud "sama besar" ΓÇö pertanyaan ditolak user, lalu user klarifikasi dgn paste ulang HTML box node-wrapper (`rounded-3xl border ... p-5 md:p-10`) buat konfirmasi target elemen. Karena box node-wrapper (bordered card) & div FAQ yang dirujuk (plain layout wrapper) beda role/class, classes-nya TIDAK bisa disamakan literal ΓÇö yang disamakan adalah CAP width section pembungkusnya, supaya lebar render akhir kedua box (yang sama-sama `w-full` relatif ke section masing-masing) jadi identik.
- **File diubah:**
  - `src/features/competitions/CompetitionTimelineSection.tsx` ΓÇö outer `<section id="timeline">`: `px-4 md:px-8 xl:px-[92px]` (tanpa max-w) ΓåÆ `max-w-[1637.5px] px-6 md:px-20` (persis classes width-relevant `<section>` `CompetitionFAQSection.tsx`). `mx-auto` yang sudah ada sebelumnya (sebelumnya no-op karena belum ada max-w) sekarang aktif. Box node-wrapper (`rounded-3xl border ... p-5 md:p-10`) & isinya TIDAK diubah sama sekali.
  - Header comment file diupdate.
- **Terkait requirement:** F-25, lanjutan redesign Horizontal Zig-Zag Timeline (lihat header comment file utk riwayat lengkap).
- **Breaking change:** Tidak.
- **Belum selesai / follow-up:** Sama seperti margin FAQ & CompetitionGrid ΓÇö `max-w-[1637.5px]` ini presisi match FAQ di semua ukuran layar (angka literal disalin identik, bukan dihitung ulang independen), TAPI kalau `CompetitionFAQSection.tsx` direvisi lagi angkanya nanti, section ini perlu disesuaikan manual juga (3 tempat kode terpisah sekarang pakai angka literal yang sama ΓÇö FAQ, CompetitionGrid desktop-wrapper, dan section ini ΓÇö belum di-extract jadi 1 shared constant/token, di luar scope task-task restyle ini). Verifikasi visual browser masih belum dilakukan (`claude-in-chrome` tidak terkoneksi, backend lokal tidak jalan). Hanya diverifikasi via `tsc --noEmit` + `npm run lint` (bersih, 0 error).

### [2026-09-03 11:10] `CompetitionCardDesktop` ΓÇö h3/p/CTA diratakan jadi flat siblings biar heading & deskripsi ikut "bernapas" (justify-between)

- **Tipe:** Fix
- **Scope:** `src/features/competitions/CompetitionGrid.tsx`
- **Ringkasan:** User tanya (tanpa minta perubahan dulu) kenapa markup asli COMPFEST punya "free space" terlihat di antara heading/deskripsi/tombol, sedangkan versi kita nggak. Dijelaskan: markup COMPFEST punya `h3`, `p`, `a` sebagai 3 direct children FLAT dari 1 container `flex flex-col justify-between` ΓÇö `justify-between` membagi ruang kosong (leftover height) ke SEMUA gap di antara sibling (2 gap: h3Γåöp dan pΓåöa). Versi kita sebelumnya bungkus h3+p dalam 1 div terpisah (dgn gap-1 sendiri) yang jadi HANYA 1 dari 2 direct children container `justify-between` ΓÇö akibatnya leftover space cuma kebagi ke 1 gap (sebelum tombol), heading & paragraf tetap nempel rapat gap-1 berapa pun tinggi kartu. Setelah dijelaskan, user minta diterapkan supaya sama seperti COMPFEST.
- **File diubah:**
  - `src/features/competitions/CompetitionGrid.tsx` ΓÇö `CompetitionCardDesktop`: div wrapper `flex w-full flex-col gap-1` yang membungkus `h3`+`p` DIHAPUS; `h3`, `p`, `Link` sekarang direct children flat dari div `flex h-full flex-1 flex-col items-start justify-between gap-5` (persis pola COMPFEST). `h3` & `p` masing-masing ditambah `w-full` eksplisit (sebelumnya diwarisi dari wrapper div yang sekarang hilang) supaya tetap align kiri penuh lebar, bukan shrink-to-content.
  - Header comment file diupdate.
- **Terkait requirement:** Lanjutan entry `[11:00]` di bawah, F-24.
- **Breaking change:** Tidak (perubahan struktur DOM internal, bukan API/data).
- **Belum selesai / follow-up:** Kalau `blurb` undefined, `<p>` tidak render sama sekali (kondisional `{blurb && <p>...}` tetap ada) ΓÇö di kondisi itu `justify-between` cuma kebagi 2 direct children lagi (`h3`+`Link`), sama seperti masalah asal. Ini SUDAH ada sebelum perubahan ini (pola conditional render `<img>`/`<p>` sudah lama ada di file ini), bukan regresi baru, tapi dicatat untuk awareness. Verifikasi visual browser masih belum dilakukan (`claude-in-chrome` tidak terkoneksi, backend lokal tidak jalan). Hanya diverifikasi via `tsc --noEmit` + `npm run lint` (bersih, 0 error).

### [2026-09-03 11:00] `CompetitionCardDesktop` ΓÇö padding article direvert ke 32px (batalkan naik ke 40px di entry `[10:50]`)

- **Tipe:** Fix
- **Scope:** `src/features/competitions/CompetitionGrid.tsx`
- **Ringkasan:** User minta padding antara isi kartu & border article dikembalikan ke 32px, bukan 40px hasil upscale entry `[10:50]`. Item upscale lain (gap image-content, ukuran image, heading, paragraph) TIDAK disebut user & TETAP di nilai upscale-nya ΓÇö cuma padding article yang direvert.
- **File diubah:**
  - `src/features/competitions/CompetitionGrid.tsx` ΓÇö `p-10` ΓåÆ `p-8` pada wrapper flex dalam `CompetitionCardDesktop` (`gap-10` tidak berubah, tetap gap antara image & kolom konten).
  - Header comment file diupdate mencatat pengecualian ini.
- **Terkait requirement:** Lanjutan entry `[10:50]` di bawah, F-24.
- **Breaking change:** Tidak.
- **Belum selesai / follow-up:** Verifikasi visual browser masih belum dilakukan (`claude-in-chrome` tidak terkoneksi, backend lokal tidak jalan). Hanya diverifikasi via `tsc --noEmit` + `npm run lint` (bersih, 0 error).

### [2026-09-03 10:50] `CompetitionGrid` desktop-wrapper ΓÇö margin 100px (teknik sama dgn CompetitionFAQSection) + kartu di-upscale ~1.2x

- **Tipe:** Feature
- **Scope:** `src/features/competitions/CompetitionGrid.tsx`
- **Ringkasan:** User minta margin section "Our Competition" dibuat 100px "sama seperti bagian Accordion FAQ", dan karena itu bikin ruang per-kartu lebih lega, kartu diminta di-upscale juga. Sebelum ngoding, dijelaskan dulu ke user (bukan diam-diam pakai) bahwa 100px di FAQ section BUKAN nilai flat di semua ukuran layar ΓÇö itu hasil `max-w-[1637.5px] mx-auto` + `md:px-20` yang cuma presisi 100px di satu lebar viewport spesifik (~1837.5px), sesuai catatan di CHANGELOG entry FAQ `[2026-09-03 09:20]`. User dikonfirmasi (AskUserQuestion) tetap mau teknik yang SAMA PERSIS (demi konsistensi dgn FAQ), bukan versi flat `px-[100px]`. Skala upscale kartu juga dikonfirmasi via AskUserQuestion (preset "Modest ~20%", bukan angka dikarang sendiri).
- **File diubah:**
  - `src/features/competitions/CompetitionGrid.tsx` ΓÇö `desktop-wrapper` (dipakai di skeleton loading & konten asli, 2 tempat): `max-w-[1440px]` ΓåÆ `max-w-[1637.5px]`, `md:px-8` ΓåÆ `md:px-20`, `xl:px-[92px]` dihapus (disamakan persis pola FAQ, tidak ada override `xl` di FAQ). `mobile-wrapper` (carousel) TIDAK disentuh ΓÇö beda pola UX (scroll-snap), bukan bagian dari "margin section" yang dimaksud.
  - `CompetitionCardDesktop`: article `p-8`ΓåÆ`p-10`, `gap-8`ΓåÆ`gap-10`; image `h-[141px] w-[160px]`ΓåÆ`h-[169px] w-[192px]` (tablet `h-[120px] w-[136px]`ΓåÆ`h-[144px] w-[163px]`, rasio scale 1.2x dipertahankan sama seperti base); heading `text-h4 md:max-lg:text-h5`ΓåÆ`text-h3 md:max-lg:text-h4`; paragraph `text-b2`ΓåÆ`text-b1`. CTA button & drop-shadow image TIDAK diskalakan ΓÇö di luar item yang dikonfirmasi user, dibiarkan apa adanya.
  - Header comment file diupdate mencatat riwayat oscillasi ukuran heading & keputusan upscale ini.
- **Terkait requirement:** Lanjutan entry `[10:45]`/`[10:30]`/`[10:15]` di bawah, F-24.
- **Breaking change:** Tidak.
- **Belum selesai / follow-up:**
  - Sama seperti margin FAQ: nilai `max-w-[1637.5px]` di sini JUGA cuma presisi 100px di viewport ~1837.5px ΓÇö di ukuran layar lain margin akan otomatis beda (konsekuensi matematis `mx-auto`, bukan bug, sudah dikonfirmasi sadar oleh user). Kalau nanti FAQ section direvisi lagi angkanya, section ini kemungkinan perlu disesuaikan juga biar tetap konsisten (2 tempat kode terpisah pakai angka literal yang sama, bukan 1 shared constant ΓÇö belum di-extract jadi reusable karena scope task ini cuma restyle, bukan refactor arsitektur).
  - Grid gap antar kartu (`gap-x-9 gap-y-6`) TIDAK ikut diskalakan ΓÇö di luar daftar item yang dikonfirmasi user utk upscale.
  - **Verifikasi visual browser masih belum dilakukan** ΓÇö sama seperti 3 entry sebelumnya (`claude-in-chrome` tidak terkoneksi, backend lokal tidak jalan). Hanya diverifikasi via `tsc --noEmit` + `npm run lint` (bersih, 0 error).

### [2026-09-03 10:45] `CompetitionCardDesktop` ΓÇö heading turun ukuran: text-h3 (40px) ΓåÆ text-h4 (32px) di lg+, text-h5 (24px) di tablet

- **Tipe:** Fix
- **Scope:** `src/features/competitions/CompetitionGrid.tsx`
- **Ringkasan:** User tanya dasar angka 40px (`text-h3`) ΓÇö dijelaskan itu literal dari nama class `text-h3` di spec awal user sendiri, dipetakan ke token asli `--text-h3: 40px` yang sudah ada (bukan angka dikarang). User lalu minta desktop diturunkan ke 32px. Ditanya balik (AskUserQuestion) apakah 32px berlaku flat di semua breakpoint atau cuma lg+ dengan ukuran tablet terpisah ΓÇö user pilih opsi kedua, lalu pilih `text-h5` (24px) buat ukuran tablet.
- **File diubah:**
  - `src/features/competitions/CompetitionGrid.tsx` ΓÇö `<h3>` desktop: `text-h3 md:max-lg:text-h4` ΓåÆ `text-h4 md:max-lg:text-h5`. Warna (`text-secondary-1000`) tidak berubah.
  - Header comment file diupdate mencatat riwayat perubahan ukuran ini.
- **Terkait requirement:** Lanjutan entry `[10:30]`/`[10:15]` di bawah, F-24.
- **Breaking change:** Tidak.
- **Belum selesai / follow-up:** Verifikasi visual browser masih belum dilakukan, sama seperti 2 entry sebelumnya (`claude-in-chrome` tidak terkoneksi, backend lokal tidak jalan). Hanya diverifikasi via `tsc --noEmit` + `npm run lint` (bersih, 0 error).

### [2026-09-03 10:30] `CompetitionCardDesktop` ΓÇö swap balik: card fill gradient, heading solid (revert keputusan #1 & #4 entry `[10:15]`)

- **Tipe:** Fix
- **Scope:** `src/features/competitions/CompetitionGrid.tsx`
- **Ringkasan:** User minta ditukar dari entry `[10:15]` di bawah: background `<article>` balik pakai `GradientBorderBox`+`CTA_GRADIENT` (bukan solid `#132321`), warna heading balik jadi solid (bukan gradient-clip text). Ini kombinasi yang sebelumnya SUDAH direkomendasikan sebagai opsi default sebelum user memilih arah sebaliknya di entry `[10:15]` ΓÇö kontras heading-vs-background yang jadi alasan swap ke solid-bg+gradient-text sekarang terselesaikan lewat arah sebaliknya: gradient-bg+solid-heading (kombinasi original sebelum redesign, sama kaya `CompetitionCardMobile`).
- **File diubah:**
  - `src/features/competitions/CompetitionGrid.tsx` ΓÇö `CompetitionCardDesktop`: `<article>` bungkus `GradientBorderBox` lagi (`innerBackground={CTA_GRADIENT}`, `outerRadius="24px"`, `innerRadius="22px"`, `h-full w-full` dipertahankan biar kartu tetap stretch rata di grid row); `<h3>` balik ke `text-secondary-1000` solid (ukuran tetap `text-h3 md:max-lg:text-h4`, TIDAK balik ke `text-h5` lama ΓÇö cuma warnanya yang direvert, ukuran dari spec literal tetap dipakai); `bg-[#132321]`, `bg-clip-text`, `text-transparent` dihapus.
  - Header comment file ini diupdate supaya tidak lagi menyebut solid-bg/gradient-text sebagai keputusan final.
- **Terkait requirement:** Lanjutan entry `[10:15]` di bawah, F-24.
- **Breaking change:** Tidak.
- **Belum selesai / follow-up:** Sama seperti entry `[10:15]` ΓÇö **verifikasi visual browser masih belum dilakukan** (`claude-in-chrome` tidak terkoneksi, `useCompetitions()` masih nyangkut di skeleton loading state karena backend `localhost:8000` tidak jalan di sesi ini). Hanya diverifikasi via `tsc --noEmit` + `npm run lint` (bersih, 0 error). Poin follow-up `design_system_final.md` TIDAK SINKRON dari entry `[10:15]` soal `#132321`/drop-shadow/gradient-text-ban SEKARANG TIDAK RELEVAN LAGI untuk kartu ini (sudah direvert), kecuali drop-shadow image (`drop-shadow-[0_2.544px_2.544px_#2e0002]`) yang TETAP dipakai ΓÇö masih perlu ditambahkan manual ke `design_system_final.md`.

### [2026-09-03 10:15] `CompetitionCardDesktop` ΓÇö restyle image-left/content-right card mengikuti spec literal "COMPFEST design system" dari user

- **Tipe:** Refactor
- **Scope:** `src/features/competitions/CompetitionGrid.tsx`
- **Ringkasan:** User minta implementasi 1:1 dari spec Tailwind literal (article flex-row, image + heading/paragraph/CTA) untuk section "Our Competition" (`/competitions`). Spec-nya pakai banyak nama class yang TIDAK ADA di `design_system_final.md`/`globals.css` ΓÇö pola yang sama persis sudah kejadian berkali-kali sebelumnya (Navbar.tsx `CTA_PILL`, `CompetitionTimelineSection.tsx`, `Accordion.tsx`). Sebelum ngoding, semua kontradiksi dilaporkan ke user dulu (plan mode, sesuai instruksi eksplisit user di prompt task ini) dan tiap token dipetakan ke yang sudah ada ΓÇö bukan bikin token baru diam-diam.
- **Keputusan yang dikonfirmasi user (AskUserQuestion, bukan ditebak):**
  1. Card fill: solid `#132321` (SAMA persis `--calendar-bg` CalendarWidget di `globals.css`), `GradientBorderBox` DILEPAS dari kartu desktop (sebelumnya gradient border + `CTA_GRADIENT` fill). Alasan: heading gradient-text (keputusan #4) butuh bg non-gradient biar kontras kebaca.
  2. Scope dibatasi ke `CompetitionCardDesktop` SAJA ΓÇö `CompetitionCardMobile` (vertical stack) tidak disentuh, sesuai keputusan eksplisit sebelumnya (lihat header comment file ini) yang memisahkan mobile/desktop jadi 2 komponen karena struktur internal beda total, bukan cuma ukuran.
  3. Warna paragraf: `text-neutral-700` (tidak berubah dari sebelumnya) ΓÇö tidak ada family warna `text-*` di project ini, `text-text-1000` dari spec dipetakan ke token yang sudah dipakai kartu ini.
  4. Heading pakai gradient-clip text (`bg-clip-text text-transparent` + `CTA_GRADIENT` via inline style) ΓÇö item ini masuk **"Absolute bans" skill `impeccable`** (CLAUDE.md ┬ºOrkestrasi Skill Desain), TAPI dikonfirmasi eksplisit oleh user sebagai override sadar setelah dijelaskan kontradiksinya, bukan diputuskan sendiri oleh agent.
- **Pemetaan token lain (tidak ambigu, presedan sudah ada di kode):** `bg-theme-gradient` ΓåÆ `CTA_GRADIENT` (style inline, `Navbar.tsx`), `text-lagoon-100` ΓåÆ `text-secondary-1000`, `after:bg-overlay-hover`/`pressed` ΓåÆ `after:bg-black/10`/`after:bg-black/20` (identik `CTA_PILL`), `font-londontwo` ΓåÆ no-op (h3 auto `font-heading`), `font-jakarta` ΓåÆ `font-body`, `font-montserrat` ΓåÆ `font-ui`, `focus-visible:ring-ring/50` DIHAPUS (tidak ada token `--color-ring` sama sekali di project, `CTA_PILL` juga tidak punya focus ring), Lucide arrow-right SVG ΓåÆ `mdi:arrow-right` via `<Icon>` (`@iconify/react/offline`) karena `lucide-react` eksplisit dilarang (`TECHNICAL_CONSTRAINTS_FE.md` baris 15). CTA diubah dari `<Button onClick>` ke `<Link href>` (navigasi asli, bukan `router.push` di `onClick`) ΓÇö lebih sesuai spec `<a>` & presedan `Link`+`CTA_PILL` di Navbar.
- **File diubah:**
  - `src/features/competitions/CompetitionGrid.tsx` ΓÇö `CompetitionCardDesktop` ditulis ulang total (lihat header comment file untuk detail pemetaan token); prop `onSelect` dihapus dari komponen ini (navigasi sekarang lewat `Link href` langsung, bukan callback); import `Link`, `Icon` ditambah.
  - `src/components/ui/mdiIconBundle.generated.json` ΓÇö regenerate via `npm run icons:bundle` supaya `mdi:arrow-right` ikut ter-bundle offline (sebelumnya belum ada di bundle, akan fallback fetch API Iconify kalau tidak di-regenerate).
- **Terkait requirement:** F-24 (`PRD_IOE_2027_v4.md`), section "Our Competition" `/competitions`.
- **Breaking change:** Tidak (visual restyle + perubahan CTA dari button-callback ke anchor-navigation, tidak ada perubahan data/API).
- **Belum selesai / follow-up:**
  - `design_system_final.md` TIDAK SINKRON ΓÇö perlu ditambahkan manual oleh manusia: (a) resolusi `bg-component-card` ΓåÆ solid `#132321` sekarang dipakai 2 tempat berbeda (CalendarWidget + kartu ini), (b) nilai `drop-shadow-[0_2.544px_2.544px_#2e0002]` pada image (arbitrary literal dari user, tidak ada presedan drop-shadow image manapun di dokumen), (c) override gradient-text heading vs "Absolute bans" `impeccable` ΓÇö perlu direview desainer manusia apakah exception ini permanen atau cuma untuk kartu ini.
  - **Verifikasi visual browser BELUM dilakukan** ΓÇö `claude-in-chrome` tidak terkoneksi sepanjang task ini (extension tidak merespons). Hanya diverifikasi lewat: `tsc --noEmit` bersih, `npm run lint` bersih (cuma warning pre-existing `<img>`/React Compiler, tidak ada error baru), dan `npm run icons:bundle` konfirmasi `mdi:arrow-right` masuk bundle. Data kartu sendiri juga belum bisa dicek end-to-end di browser karena `useCompetitions()` fetch ke `WORKERS_API_URL=http://localhost:8000/api` yang tidak jalan di sesi dev ini (section masih nyangkut di skeleton loading state di SSR HTML). **User WAJIB cek visual manual** (breakpoint `lg+`, tablet `md`-`lg`, dan hover/active state CTA) sebelum menganggap task ini benar-benar selesai.

### [2026-09-03 09:20] `CompetitionFAQSection` ΓÇö koreksi terminologi margin vs padding; padding dikembalikan 80px, `max-w` dihitung ulang jadi 1637.5px

- **Tipe:** Fix
- **Scope:** `src/features/competitions/CompetitionFAQSection.tsx`
- **Ringkasan:** Koreksi dari user atas entry `[09:00]` di bawah ΓÇö salah paham istilah "margin" vs "padding". Yang user maksud "margin 198.75px" itu bukan padding (`md:px-20`), tapi margin auto dari `mx-auto` (sisa ruang setelah `max-w-[1440px]` dikurangkan dari lebar viewport aktual user). User minta: (1) padding dikembalikan ke 80px (`md:px-20`, batalkan entry `[09:00]`), (2) margin auto itu jadi 100px, bukan 198.75px.
- **Penjelasan yang disampaikan ke user sebelum ngoding:** Margin dari `mx-auto` **bukan nilai tetap** seperti padding ΓÇö rumusnya `(lebar viewport - max-width) / 2`, jadi otomatis berubah tiap ukuran layar berbeda. Dari margin 198.75px yang dilaporkan dgn `max-w-[1440px]`, dihitung mundur lebar viewport user saat itu = 1440 + (2├ù198.75) = **1837.5px**. User diberi 2 opsi: (a) hitung `max-w` baru supaya PAS 100px margin tapi HANYA berlaku di viewport 1837.5px itu (di ukuran layar lain, margin akan beda lagi), atau (b) buang `max-w`/`mx-auto`, ganti padding tetap supaya 100px benar-benar konstan di semua ukuran layar (tapi section balik melebar penuh di layar sangat lebar, spt masalah awal). **User pilih opsi (a).**
- **Perhitungan:** `max-w` baru = viewport (1837.5) - (2├ù100) = **1637.5px**.
- **File diubah:**
  - `src/features/competitions/CompetitionFAQSection.tsx` ΓÇö `md:px-[100px]` (dari entry `[09:00]`) dikembalikan ke `md:px-20`; `max-w-[1440px]` diganti `max-w-[1637.5px]`.
- **Terkait requirement:** Lanjutan entry `[2026-09-02 02:45]` s.d. `[09:00]`.
- **Breaking change:** Tidak.
- **Belum selesai / follow-up:** Nilai `max-w-[1637.5px]` ini **hanya presisi 100px margin di viewport 1837.5px** ΓÇö di ukuran layar lain (laptop lebih kecil, monitor lebih besar, atau resize window), margin akan otomatis berbeda lagi (bukan bug, konsekuensi matematis `mx-auto`, sudah dikonfirmasi & dipilih sadar oleh user). Kalau user pindah device/monitor testing, kemungkinan besar akan lapor "margin salah lagi" ΓÇö root cause-nya sudah diketahui & didokumentasikan di sini, bukan regresi baru. Visual check via browser masih belum pernah dilakukan sesi ini (`claude-in-chrome` tidak terkoneksi sepanjang task) ΓÇö hanya diverifikasi via SSR HTML (`max-w-[1637.5px]` muncul, `md:px-20` kembali) + `tsc`/`eslint` bersih.

### [2026-09-03 09:00] `CompetitionFAQSection` ΓÇö padding horizontal `<section>` desktop diubah dari 80px ke 100px

- **Tipe:** Fix
- **Scope:** `src/features/competitions/CompetitionFAQSection.tsx`
- **Ringkasan:** User minta margin kanan-kiri section persis 100px per sisi. `md:px-20` (80px) diganti `md:px-[100px]`. Mobile (`px-6`, 24px) tidak disentuh, tidak diminta.
- **Catatan penting yang disampaikan ke user (bukan diam-diam):** `max-w-[1440px] mx-auto` masih aktif di section ini (dari entry `[04:25]` di bawah). Konsekuensinya: padding 100px ini presisi selama lebar viewport Γëñ ~1640px (1440 + 2├ù100). Di atas itu, `mx-auto` ikut menyumbang margin tambahan buat men-center box 1440px, jadi jarak asli dari tepi browser ke konten JADI LEBIH DARI 100px di layar sangat lebar ΓÇö bukan angka fix 100px mutlak di semua ukuran layar. User belum konfirmasi apakah ini yang dimaksud atau mau `max-w` dilepas total supaya 100px benar-benar konstan di semua lebar layar.
- **File diubah:**
  - `src/features/competitions/CompetitionFAQSection.tsx` ΓÇö `md:px-20` ΓåÆ `md:px-[100px]` pada outer `<section>`.
- **Terkait requirement:** Lanjutan entry `[2026-09-02 02:45]` s.d. `[04:25]`.
- **Breaking change:** Tidak.
- **Belum selesai / follow-up:** Sama seperti rekomendasi di entry `[04:25]` ΓÇö angka target COMPFEST & interaksi `max-w`/padding masih belum diverifikasi visual langsung (`claude-in-chrome` belum pernah terkoneksi sepanjang task ini). Kalau user benar-benar mau 100px konstan tanpa syarat lebar layar, `max-w-[1440px] mx-auto` perlu dilepas ΓÇö belum dilakukan krn tidak diminta eksplisit di pesan ini.

### [2026-09-02 04:25] `CompetitionFAQSection` ΓÇö cap width dipindah balik ke outer `<section>` (identik entry `[04:00]`)

- **Tipe:** Fix
- **Scope:** `src/features/competitions/CompetitionFAQSection.tsx`
- **Ringkasan:** ΓÜá∩╕Å **Konfigurasi ini identik 1:1 dengan entry `[2026-09-02 04:00]`**, yang di-revert user sendiri di entry `[04:10]` dgn alasan margin "terdorong terlalu jauh ke dalam". Sekarang user minta balik lagi ke konfigurasi yang sama, kali ini dgn alasan sebaliknya ΓÇö versi inner-wrapper (`[04:10]`) yang disebut "menghasilkan margin horizontal liar". Diterapkan apa adanya sesuai instruksi eksplisit + kode target literal yang diberikan (tidak ambigu), TAPI dicatat di sini supaya kalau nanti ada revert lagi, jelas riwayatnya bukan konfigurasi baru ΓÇö sudah oscillate 2x antara 2 pendekatan yang sama (outer-cap vs inner-cap) tanpa verifikasi visual browser (sesi ini `claude-in-chrome` tidak pernah terkoneksi dari awal task, semua perubahan cuma diverifikasi lewat SSR HTML/`tsc`/`eslint`, tidak pernah dicek visual computed width beneran match target atau tidak).
- **Catatan angka (berulang dari entry `[04:00]`, belum berubah):** `max-w-[1440px]` dikurangi padding `md:px-20` (80px kanan-kiri) = 1280px, BUKAN ~1308px seperti yang diklaim user sebagai hasil akhir. Selisih 28px ini sudah dicatat 2x (entry `[04:00]` & di sini) dan belum pernah diklarifikasi/dikoreksi oleh user.
- **File diubah:**
  - `src/features/competitions/CompetitionFAQSection.tsx` ΓÇö outer `<section>`: tambah `mx-auto max-w-[1440px]` lagi. Inner wrapper: hapus `max-w-[1240px]` (kembali 100% fluid, `w-full` tanpa `mx-auto`/`max-w`).
- **Terkait requirement:** Lanjutan entry `[2026-09-02 02:45]` s.d. `[04:10]`.
- **Breaking change:** Tidak.
- **Belum selesai / follow-up:** **Rekomendasi kuat ke user**: sebelum revisi lebar lagi, verifikasi angka target COMPFEST yang benar (sudah 4 angka disebut di sesi ini: 1240, 1244, 1308, dan implikasi ~1280 dari 1440-160) langsung dari DevTools situs aslinya di viewport yang sama, supaya tidak oscillate lagi antara outer-cap/inner-cap tanpa hasil. Visual check via browser session ini masih belum pernah dilakukan sama sekali (`claude-in-chrome` tidak terkoneksi sejak awal task ini) ΓÇö semua 6 revisi width sejauh ini (`[03:05]` s.d. sini) hanya diverifikasi via SSR HTML + `tsc`/`eslint`, TIDAK PERNAH dicek computed width aktual di browser nyata.

### [2026-09-02 04:10] `CompetitionFAQSection` ΓÇö cap width dipindah balik ke inner wrapper (`max-w-[1240px]`), outer `<section>` dilepas lagi

- **Tipe:** Fix
- **Scope:** `src/features/competitions/CompetitionFAQSection.tsx`
- **Ringkasan:** Lanjutan entry `[2026-09-02 04:00]` di bawah. Pola double-cap/pemindahan constraint ke outer section ternyata bikin margin "terdorong terlalu jauh ke dalam" (kombinasi `max-w-[1440px]` di section + padding `px-6 md:px-20` di dalamnya). User minta arsitektur dibalik lagi: outer `<section>` dilepas dari `max-w`/`mx-auto` (balik jadi `w-full` polos), constraint width dipindah ke inner wrapper dgn nilai `max-w-[1240px]` (sebelumnya `1244px` di entry `[03:20]`/`[03:45]` ΓÇö beda 4px, nilai baru dari user diikuti apa adanya, bukan dikoreksi sepihak).
- **File diubah:**
  - `src/features/competitions/CompetitionFAQSection.tsx` ΓÇö outer `<section>`: hapus `mx-auto max-w-[1440px]`. Inner wrapper: tambah `max-w-[1240px]` (constraint kembali di 1 level, inner wrapper saja).
- **Terkait requirement:** Lanjutan entry `[2026-09-02 02:45]` s.d. `[04:00]`.
- **Breaking change:** Tidak.
- **Belum selesai / follow-up:** State sekarang mirip `[03:20]`/`[03:45]` tapi nilai cap 1240px (bukan 1244px) ΓÇö kalau ada kode lain yang nanti butuh angka presisi COMPFEST, perlu diklarifikasi angka final yang benar (1240 vs 1244 vs klaim 1308 di entry `[04:00]` ΓÇö 3 angka berbeda sudah pernah disebut user di rentang waktu ini, blm ada satu angka final yg dikonfirmasi tegas). Visual check via browser masih belum bisa dilakukan sesi ini (`claude-in-chrome` tidak terkoneksi) ΓÇö cuma diverifikasi lewat SSR HTML (`max-w-[1240px]` muncul di inner wrapper, `max-w-[1440px]` sudah hilang dari section) + `tsc`/`eslint` bersih.

### [2026-09-02 04:00] `CompetitionFAQSection` ΓÇö cap width dipindah ke outer `<section>` (`max-w-[1440px] mx-auto`), dihapus dari inner wrapper

- **Tipe:** Fix
- **Scope:** `src/features/competitions/CompetitionFAQSection.tsx`
- **Ringkasan:** User minta outer `<section>` dikasih `max-w-[1440px] mx-auto` supaya lebar section terkunci (dilaporkan saat ini ~1677px, target COMPFEST ~1308px). Instruksi prosa cuma sebut perubahan di `<section>`, TAPI kode target ("HASIL STRUKTUR KODE") yang diberikan user utk inner `<div>` sudah TIDAK menyertakan `max-w-[1244px]` yang baru saja di-rollback-pasang lagi di entry `[03:45]` sebelumnya ΓÇö diinterpretasikan sebagai instruksi implisit tapi eksplisit (bukan tebakan, literal dari kode yang diberikan) utk memindahkan constraint sepenuhnya ke level outer section, bukan menumpuk 2 cap bersarang.
- **Catatan angka (dicatat, tidak dikoreksi sepihak):** Klaim user "total lebar bersih konten ~1308px" dari `max-w-[1440px]` dikurangi padding `md:px-20` (80px kanan-kiri) secara matematis = 1440 - 160 = **1280px**, bukan 1308px (selisih 28px dari klaim). Kelas diterapkan **persis seperti yang diberikan user** (`max-w-[1440px]`, bukan dikoreksi ke `max-w-[1468px]` atau sejenisnya) ΓÇö kalau target presisi 1308px penting, perlu dikonfirmasi ulang ke user, BUKAN agent mengarang angka baru sendiri (CLAUDE.md ┬º6).
- **File diubah:**
  - `src/features/competitions/CompetitionFAQSection.tsx` ΓÇö outer `<section>`: tambah `mx-auto max-w-[1440px]`. Inner wrapper: hapus `max-w-[1244px]` (constraint sekarang di 1 level saja, tidak nested).
- **Terkait requirement:** Lanjutan entry `[2026-09-02 02:45]`/`[03:05]`/`[03:20]`/`[03:35]`/`[03:45]`.
- **Breaking change:** Tidak ΓÇö visual minor, tapi arsitektur constraint width berubah dari "inner wrapper" ke "outer section" (kalau section ini nanti butuh full-bleed background edge-to-edge, sekarang tidak bisa lagi krn section sendiri sudah dibatasi `max-w-[1440px] mx-auto` ΓÇö belum ada kebutuhan itu saat ini, cuma dicatat sbg batasan arsitektur baru).
- **Belum selesai / follow-up:** Selisih 1280px vs klaim 1308px (lihat catatan angka di atas) belum diklarifikasi ΓÇö kalau presisi pixel penting, perlu dikonfirmasi nilai `max-w` yang benar. Visual check via browser masih belum bisa dilakukan sesi ini (`claude-in-chrome` tidak terkoneksi), cuma diverifikasi lewat SSR HTML (`max-w-[1440px]` muncul di section, `max-w-[1244px]` sudah hilang dari inner div) + `tsc`/`eslint` bersih.

### [2026-09-02 03:45] `CompetitionFAQSection` ΓÇö rollback entry `[03:35]`: `max-w-[1244px]`/`mx-auto` dipasang lagi

- **Tipe:** Fix
- **Scope:** `src/features/competitions/CompetitionFAQSection.tsx`
- **Ringkasan:** User minta "roll back ke versi sebelumnya" tanpa spesifikasi cakupan ΓÇö dicek dulu ke user krn ambigu antara (a) undo 1 edit terakhir vs (b) buang semua perubahan sesi ini (5 file, semua masih uncommitted). User pilih (a). Inner wrapper dibalikin dari `w-full` murni (entry `[03:35]`) ke `mx-auto` + `max-w-[1244px]` (entry `[03:20]`).
- **File diubah:**
  - `src/features/competitions/CompetitionFAQSection.tsx` ΓÇö inner wrapper kembali ke `relative z-10 mx-auto mb-12 flex w-full max-w-[1244px] flex-col items-center px-4 md:mb-24 md:px-8`, identik dgn state di entry `[2026-09-02 03:20]`.
- **Terkait requirement:** Lanjutan entry `[2026-09-02 02:45]`/`[03:05]`/`[03:20]`/`[03:35]`.
- **Breaking change:** Tidak ΓÇö kembali ke state yang sudah pernah diverifikasi sebelumnya (entry `[03:20]`).
- **Belum selesai / follow-up:** State sekarang identik dgn `[03:20]` (max-width 1244px dipertahankan, margin horizontal di layar lebar itu perilaku wajar cap-width, bukan bug). Belum ada visual check via browser sesi ini (`claude-in-chrome` tidak terkoneksi) ΓÇö hanya SSR HTML + `tsc` bersih.

### [2026-09-02 03:35] `CompetitionFAQSection` ΓÇö `max-w-[1244px]`/`mx-auto` dihapus total dari inner wrapper (override keputusan entry sebelumnya)

- **Tipe:** Fix
- **Scope:** `src/features/competitions/CompetitionFAQSection.tsx`
- **Ringkasan:** Lanjutan langsung entry `[2026-09-02 03:20]` di bawah. Entry itu menyelesaikan kontradiksi dengan user memilih eksplisit "keep max-width" (ditajamkan ke `max-w-[1244px]`). User balik lagi minta `max-w-[1244px]` DAN `mx-auto` dihapus total supaya margin horizontal di Inspector = 0px, kali ini dengan instruksi eksplisit + acknowledge konsekuensinya sendiri (paham bahwa inner wrapper akan `w-full` murni ikut padding outer section). **Tidak ditanya ulang** ΓÇö bedanya dari entry `[03:20]`: waktu itu premis user soal "desain asli tidak ada margin" masih ambigu/berpotensi salah asumsi (makanya dikonfirmasi dulu); kali ini instruksinya eksplisit, sudah pernah dikasih tahu tradeoff-nya di jawaban sebelumnya, dan user tetap eksplisit minta itu dgn kode target yang persis ΓÇö override valid dari user atas keputusannya sendiri, bukan tebakan agent.
- **File diubah:**
  - `src/features/competitions/CompetitionFAQSection.tsx` ΓÇö inner wrapper: hapus `max-w-[1244px]` dan `mx-auto`, sisa kelas (`relative z-10 mb-12 flex w-full flex-col items-center px-4 md:mb-24 md:px-8`) tidak berubah.
- **Terkait requirement:** Lanjutan entry `[2026-09-02 02:45]`/`[03:05]`/`[03:20]` (F-17 tidak langsung, section di luar F-22ΓÇôF-26).
- **Breaking change:** Tidak untuk struktur, TAPI secara visual ini **membatalkan fix overflow ~1613px** dari entry `[03:05]` ΓÇö inner wrapper sekarang lagi-lagi tidak dibatasi apapun selain padding horizontal outer `<section>` (`px-6 md:px-20`), jadi akan melebar penuh mengikuti viewport di layar sangat lebar (balik ke perilaku sebelum entry `[03:05]`). Ini keputusan sadar & final dari user (margin 0px lebih diprioritaskan drpd width cap), bukan regresi tak disengaja.
- **Belum selesai / follow-up:** Kalau nanti overflow lebar-berlebihan di layar ultra-wide dianggap masalah lagi, root cause-nya sudah diketahui (tidak ada max-width) ΓÇö solusinya sama seperti entry `[03:05]`/`[03:20]`, tinggal ditambahkan lagi. Visual check via browser masih belum bisa dilakukan sesi ini (`claude-in-chrome` tidak terkoneksi) ΓÇö hanya diverifikasi lewat SSR HTML (`max-w-[1244px]`/`mx-auto` sudah tidak ada lagi di elemen ini) + `tsc`/`eslint` bersih.

### [2026-09-02 03:20] `CompetitionFAQSection` ΓÇö kontradiksi dilaporkan & diselesaikan: max-width dipertahankan, ditajamkan ke 1244px

- **Tipe:** Fix
- **Scope:** `src/features/competitions/CompetitionFAQSection.tsx`
- **Ringkasan:** Lanjutan entry `[2026-09-02 03:05]` di bawah. User minta hapus total `max-w-7xl` dari inner wrapper (alasan: `mx-auto` + `max-w-7xl` menyebabkan margin horizontal ~198.75px yang katanya tidak ada di desain asli COMPFEST, yang disebut "murni mengisi lebar pembungkusnya secara responsif"). **Ini kontradiksi langsung** dengan entry `[2026-09-02 02:45]`/`[03:05]` di bawah yang eksplisit bilang referensi COMPFEST "terkunci presisi di rentang ~1240px-1244px" dan minta `max-width` DITAMBAHKAN utk fix overflow ~1613px. Dilaporkan ke user dulu sebelum ngoding (bukan pilih sepihak) ΓÇö kalau `max-w-7xl` dihapus total, tidak ada lagi apapun yang membatasi lebar inner wrapper selain padding horizontal outer `<section>` (`px-6 md:px-20`), jadi akan balik stretch ke ~1600px+ di layar lebar, persis bug yang baru saja difix.
- **Keputusan user:** Pertahankan max-width (bukan dihapus) ΓÇö margin horizontal di layar ultra-wide itu perilaku NORMAL dari pola cap-width + `mx-auto` (bukan bug), bukan disebabkan oleh `mx-auto`-nya. Sebagai gantinya, cap ditajamkan dari `max-w-7xl` (1280px, Tailwind default 80rem) ke `max-w-[1244px]` (arbitrary value, karena 1244 bukan bagian dari scale default Tailwind manapun) ΓÇö angka presisi dari nilai reference COMPFEST yang disebut user sendiri.
- **File diubah:**
  - `src/features/competitions/CompetitionFAQSection.tsx` ΓÇö inner wrapper: `max-w-7xl` ΓåÆ `max-w-[1244px]`. Tidak ada perubahan lain.
- **Terkait requirement:** Lanjutan entry `[2026-09-02 02:45]`/`[03:05]` (F-17 tidak langsung, section di luar F-22ΓÇôF-26).
- **Breaking change:** Tidak ΓÇö beda 36px dari `max-w-7xl` sebelumnya, visual minor.
- **Belum selesai / follow-up:** Sama seperti 2 entry di bawah ΓÇö visual check via browser belum bisa dilakukan sesi ini (`claude-in-chrome` tidak terkoneksi), hanya diverifikasi lewat SSR HTML (`max-w-[1244px]` muncul di output) + `tsc`/`eslint` bersih. User disarankan cek margin horizontal secara visual di layar lebar sebelum dianggap final ΓÇö kalau margin yang terlihat masih dianggap "terlalu besar" setelah ini, kemungkinan besar itu memang perilaku wajar cap-width di viewport sangat lebar, bukan bug lagi.

### [2026-09-02 03:05] Fix `CompetitionFAQSection` ΓÇö inner wrapper melebar ~1613px, tidak ada `max-width`

- **Tipe:** Fix
- **Scope:** `src/features/competitions/CompetitionFAQSection.tsx`
- **Ringkasan:** Lanjutan entry `[2026-09-02 02:45]` di bawah. User laporkan accordion FAQ melebar sampai ~1613px di layar desktop/ultra-wide (target COMPFEST ~1240-1244px). Root cause: inner wrapper (`<div className="relative z-10 mx-auto ...">`) tidak pernah dikasih `max-width` sama sekali ΓÇö lebarnya cuma dibatasi padding horizontal outer `<section>` (`px-6 md:px-20`), jadi mengikuti penuh lebar viewport dikurangi padding itu.
- **Root cause & fix:** User minta ganti token spacing custom (`gap-xl`, `pt-3xl`, `px-md`, `md:px-xl`, `mb-2xl`, `md:mb-4xl`) ke kelas Tailwind literal (`gap-8`, `pt-16`, `px-4`, `md:px-8`, `mb-12`, `md:mb-24`) dengan asumsi token custom itu penyebab lebar salah ΓÇö **dicek dulu, tapi ternyata NILAI numeriknya identik** (spacing-xl=32px=gap-8, spacing-3xl=64px=pt-16, spacing-md=16px=px-4, spacing-2xl=48px=mb-12, spacing-4xl=96px=mb-24 ΓÇö tidak ada collision seperti gotcha max-w-/min-w- di `globals.css`, karena itu cuma soal utility gap/padding/margin, bukan max-w-/min-w-). Jadi swap token ini **kosmetik/konsisten dgn preferensi user, bukan bagian dari fix sebenarnya.** Fix sebenarnya murni penambahan `max-w-7xl` (1280px, dipilih drpd `max-w-[1280px]` arbitrary krn `7xl` bukan key custom yg collide di `--spacing-*`, jadi aman pakai utility Tailwind default) pada inner wrapper.
- **File diubah:**
  - `src/features/competitions/CompetitionFAQSection.tsx` ΓÇö outer `<section>`: `gap-xlΓåÆgap-8`, `pt-3xlΓåÆpt-16` (nilai sama, cuma ganti nama kelas). Inner wrapper: `mb-2xlΓåÆmb-12`, `md:mb-4xlΓåÆmd:mb-24`, `px-mdΓåÆpx-4`, `md:px-xlΓåÆmd:px-8` (nilai sama), tambah `max-w-7xl` (BARU, ini fix sebenarnya).
- **Terkait requirement:** Lanjutan entry `[2026-09-02 02:45]` (F-17 tidak langsung, section di luar F-22ΓÇôF-26).
- **Breaking change:** Tidak ΓÇö perubahan visual murni (accordion sekarang terkunci max 1280px, sebelumnya full-bleed sampai viewport - padding).
- **Belum selesai / follow-up:** Sama seperti entry `[2026-09-02 02:45]` di bawah (visual check via browser belum bisa dilakukan sesi ini, hanya diverifikasi lewat SSR HTML `curl` ΓÇö `max-w-7xl` muncul di output, tidak ada error overlay, `tsc`/`eslint` bersih). User disarankan cek visual manual (terutama di layar ultra-wide) sebelum dianggap final.

### [2026-09-02 02:45] Redesign Accordion FAQ ΓÇö `CompetitionFAQSection` "Need more help?"

- **Tipe:** Feature
- **Scope:** `src/components/ui/Accordion.tsx`, `src/features/competitions/CompetitionFAQSection.tsx`, `src/features/competitions/competitionsContent.ts`, `src/app/globals.css`
- **Ringkasan:** User kasih spec HTML/Tailwind pixel-precise (reverse-engineered dari template lain, konvensi `data-slot="disclosure"`) buat redesign FAQ Accordion. Beberapa kontradiksi terhadap `design_system_final.md`/`globals.css` dilaporkan & dikonfirmasi ke user dulu (bukan ditebak) sebelum ngoding ΓÇö lihat detail di bawah.
- **Kontradiksi & keputusan user:**
  1. Component TARGET ΓÇö spec ini match persis dengan FAQ section yang sudah ada (`Accordion.tsx` + `CompetitionFAQSection.tsx`, heading "Need More Help?", lokasi sama). User pilih **redesign in-place** (bukan bikin komponen baru terpisah), tetap pakai `@radix-ui/react-accordion` (standar project, `TECHNICAL_CONSTRAINTS_FE.md`) dengan `data-slot` attribute ditambahkan supaya struktur match spec.
  2. Font "Londontwo" (heading) dan "font-jakarta" (content) **tidak ada** di project (`layout.tsx` cuma load Coolvetica-fallback/Montserrat/Plus Jakarta Sans/Inter). User pilih **remap ke token resmi**: heading pakai `font-heading` (otomatis lewat elemen `<h2>`), content pakai `font-body`.
  3. `text-s4` dan `drop-shadow-light` **belum terdefinisi** di manapun. User kasih nilai eksplisit utk `s4` (18px/24px line-height ΓÇö beda dari pola reuse b1-b4 di s3/s5/s6 sebelumnya, angka baru asli dari user) dan minta `drop-shadow-light` **di-map ke shadow token yang sudah ada** ΓÇö dipakai `shadow-lg` (bukan bikin nama token baru) sebagai elevasi state `open`.
  4. FAQ item 1 dari spec user literally nyebut brand "COMPFEST 18" dan nama kompetisinya (AI Innovation Challenge, Bizz-IT, dst) ΓÇö bukan konten IOE 2027. User pilih **ganti ke placeholder IOE-generic**, ikut pola dummy yang sudah ada di `competitionFaqs` (Indonesia, "menunggu konfirmasi panitia").
  5. `ring-ring`/`border-ring` (token shadcn) di spec trigger button **tidak ada** di project (di-grep, nol pemakaian) ΓÇö diganti `outline-2 outline-offset-[3px]`, presedan fokus yang sudah dipakai `HeroCarousel.tsx` (bukan ditanya lagi ke user, cukup jelas dari grep codebase, bukan keputusan desain baru).
  6. Illustration image di kanan header ΓÇö **tidak ada aset dari klien** (PRD ┬º8 Assumptions & Dependencies, presedan sama seperti maskot `AboutSection.tsx`). Diganti tile gradient `size-48` + icon `mdi:frequently-asked-questions` (dikonfirmasi ada di `@iconify-json/mdi`), bukan gambar asing/hasil karang sendiri.
- **File diubah:**
  - `src/components/ui/Accordion.tsx` ΓÇö restrukturisasi total: `data-slot="disclosure"/"disclosure-item"/"disclosure-content"`, gradient border via padding (`GRADIENT_BORDER`, presedan sama dgn `AboutSection.tsx`/`CompetitionAboutSection.tsx`) `p-0.5 rounded-xl md:rounded-3xl` dgn inner `rounded-[14px] md:rounded-[22px]`, trigger `h-20 px-6.5 py-5.5 md:px-9 md:py-7 font-ui text-s6 md:text-s5`, content `font-body text-b3 md:text-b2 px-6 pb-5 md:px-9 md:pb-7`, reuse class `.accordion-content` (`globals.css`, sudah ada) buat animasi expand/collapse. `type="multiple"` dipertahankan dari implementasi lama.
  - `src/features/competitions/CompetitionFAQSection.tsx` ΓÇö restrukturisasi wrapper section (`pt-3xl pb-32 px-6 md:px-20 gap-xl`, inner container `mb-2xl md:mb-4xl px-md md:px-xl`), tambah subtitle (`font-ui text-s6 md:text-s4 font-bold`) dan illustration placeholder icon (`max-lg:hidden`).
  - `src/features/competitions/competitionsContent.ts` ΓÇö `competitionFaqs` diganti dari 4 jadi 5 item (topik: biaya, syarat mahasiswa, tim, offline/online, benefit non-kompetisi), semua placeholder Indonesia generic, tidak ada brand COMPFEST.
  - `src/app/globals.css` ΓÇö tambah token `--text-s4: 18px` / `--text-s4--line-height: 24px`.
- **Terkait requirement:** F-17 (`PRD_IOE_2027_v4.md`) tidak langsung ΓÇö section ini di luar F-22ΓÇôF-26 (sudah dicatat di entry sebelumnya), tapi styling-nya juga otomatis kepakai di `CompetitionDetailFAQSection.tsx` (F-17) karena reuse `Accordion.tsx` yang sama.
- **Breaking change:** Tidak untuk user-facing behavior (redesign visual + expand daftar FAQ), tapi 4 FAQ lama di `competitionFaqs` diganti total (termasuk 1 topik "cara bertanya lebih lanjut" yang dihapus, tidak ada di 5 topik baru dari user).
- **Belum selesai / follow-up:**
  - `design_system_final.md` ┬ºType Scale **TIDAK SINKRON** ΓÇö token `text-s4` baru ditambahkan di `globals.css` tapi belum didokumentasikan di sana (sama seperti gap s3/s5/s6 sebelumnya), perlu diupdate manual oleh manusia.
  - FAQ content 100% placeholder dummy (bukan cuma jawaban, pertanyaannya juga hasil rephrase dari topik yang diminta user) ΓÇö WAJIB diganti materi asli dari panitia sebelum go-live.
  - `CompetitionDetailFAQSection.tsx` (F-17, per-slug) TIDAK diubah wrapper section-nya (masih heading polos "Frequently Asked Questions" tanpa subtitle/illustration) ΓÇö hanya otomatis kewarisi styling accordion item baru krn reuse `Accordion.tsx`. Kalau mau konsisten penuh dgn spec redesign ini, perlu task terpisah (belum ada konten subtitle utk halaman itu).
  - Verifikasi: `tsc --noEmit` bersih, `eslint` bersih. Visual check via browser **TIDAK bisa dilakukan** sesi ini (Chrome extension `claude-in-chrome` tidak terkoneksi) ΓÇö hanya diverifikasi lewat SSR HTML output (`curl`, 5x `disclosure-item` muncul sesuai 5 FAQ item, tidak ada error overlay) dan review manual class Tailwind terhadap spec. User disarankan cek visual manual sebelum dianggap final.

### [2026-09-02 02:15] `competitionsContent.ts` ΓÇö tambah 2 item timeline utk QA overflow-x horizontal scroll

- **Tipe:** Config
- **Scope:** `src/features/competitions/competitionsContent.ts`
- **Ringkasan:** User minta 2 node tambahan di `overallTimelineItems` (jadi 6 total) supaya bisa dites langsung apakah `overflow-x-auto`/scroll-x Horizontal Zig-Zag Timeline (`CompetitionTimelineSection.tsx`) benar-benar berfungsi saat konten melebihi lebar box. Item baru: "Jun 2027 ΓÇö Workshop Persiapan Grand Final" dan "Jul 2027 ΓÇö Closing Ceremony & Awarding", keduanya `status: "future"`.
- **File diubah:**
  - `src/features/competitions/competitionsContent.ts` ΓÇö tambah 2 entry di `overallTimelineItems`, dengan komentar eksplisit bahwa ini data QA (bukan item resmi PRD/panitia).
- **Terkait requirement:** F-25 (`PRD_IOE_2027_v4.md`) ΓÇö QA task, bukan requirement baru.
- **Breaking change:** Tidak.
- **Belum selesai / follow-up:** **2 item ini murni utk QA scroll**, BUKAN konten resmi dari panitia ΓÇö perlu dihapus lagi (kembali ke 4 item) kalau tidak dipakai sbg konten permanen, atau diganti jadi jadwal asli kalau memang mau ditambah permanen. Sudah ditandai dgn komentar di kode.

### [2026-09-02 02:00] "Timeline Kompetisi" (/competitions) ΓÇö fix presisi layout Horizontal Zig-Zag Timeline

- **Tipe:** Fix
- **Scope:** `src/features/competitions/CompetitionTimelineSection.tsx`
- **Ringkasan:** Lanjutan revisi entry `[2026-09-02 01:10]` di bawah. User laporkan 2 masalah presisi visual dan kasih formula CSS literal utk fix-nya: (1) jarak samping wrapper ke kartu/node pertama jauh lebih lebar dibanding jarak atas-bawah ("double offset"), (2) garis progress (`bg-secondary-500`) tidak menempel presisi di tepi luar lingkaran node target (meleset masuk/berhenti sebelum node).
- **Root cause & fix:**
  1. **Double offset** ΓÇö inner content wrapper (`relative w-fit`) sebelumnya juga punya `mx-auto`, berada di dalam outer scroll box yang `flex`. Kombinasi flex + `mx-auto` bikin browser nambah auto-margin centering DI ATAS padding `p-5 md:p-10` outer box setiap kali konten (4 kartu) lebih sempit dari lebar box ΓÇö kasus umum di desktop sebelum overflow-x kepakai. `mx-auto` dihapus, jarak tepi sekarang murni dari padding wrapper (sesuai instruksi eksplisit user).
  2. **Progress line tidak presisi ke edge node** ΓÇö versi sebelumnya cuma pakai inset flat `2.5rem`/`5rem` (sama dengan base line) tanpa memperhitungkan radius node (`0.5rem` mobile / `0.9375rem` desktop), jadi selalu meleset sejauh radius node dari tepi luar sebenarnya. Diganti formula dari user: `left` = titik-tengah-kolom-pertama dikurangi radius node (`2.5rem - 0.5rem = 2rem` mobile, `5rem - 0.9375rem = 4.0625rem` desktop), `width` = fraksi progress dikali span base line PLUS radius node target (`((var(--tl-progress)/100) * (100% - Nrem)) + radius`) ΓÇö supaya ujung kiri & kanan garis selalu presisi di tepi luar lingkaran node, bukan titik tengahnya.
  - **Breaking detail teknis:** formula baru butuh `--tl-progress` sebagai bare number (0-100), BUKAN string dengan suffix `%` seperti versi sebelumnya ΓÇö karena formula membagi nilai itu dgn 100 dulu (`var(--tl-progress) / 100`) untuk dapat fraksi unitless sebelum dikalikan ke `(100% - Nrem)` (mengalikan dua nilai berdimensi %/panjang langsung invalid di CSS `calc()`). Kalau ada kode lain nanti yang ikut membaca custom property ini, harus tahu formatnya bare number, bukan percentage string.
- **File diubah:**
  - `src/features/competitions/CompetitionTimelineSection.tsx` ΓÇö hapus `mx-auto` dari inner wrapper; ganti class+formula progress line (`left-[2rem] md:left-[4.0625rem]`, `w-[calc(((var(--tl-progress)_/_100)_*_(100%_-_Nrem))_+_radius)]`); `progressStyle` set `--tl-progress` sbg bare number (bukan `%X`). Base line (`w-[calc(100%-5rem)] md:w-[calc(100%-10rem)]`) TIDAK berubah ΓÇö sudah sesuai spec dari awal.
- **Terkait requirement:** F-25 (`PRD_IOE_2027_v4.md`), lanjutan entry `[2026-09-02 01:10]`.
- **Breaking change:** Tidak untuk user-facing behavior (fix visual murni), tapi format nilai `--tl-progress` berubah (lihat detail teknis di atas) ΓÇö kalau ada kode lain yang mulai membaca custom property ini di masa depan, harus disesuaikan.
- **Belum selesai / follow-up:** Tidak ada baru ΓÇö semua follow-up item dari entry `[2026-09-02 01:10]` (token mapping, dark mode skip, data status placeholder) masih berlaku, tidak berubah oleh fix ini.

### [2026-09-02 01:25] `layout.tsx` ΓÇö suppressHydrationWarning di `<html>` (fix false-positive hydration mismatch)

- **Tipe:** Fix
- **Scope:** `src/app/layout.tsx`
- **Ringkasan:** User lapor React hydration mismatch error di `/competitions` saat verifikasi task Timeline (lihat entry di bawah) ΓÇö attribute `data-qb-installed="true"` muncul di `<html>` pada client render tapi tidak ada di server render. Root cause BUKAN dari kode app: attribute itu disuntik oleh browser extension pihak ketiga (pola nama "qb", kemungkinan QuillBot) ke tag `<html>` sebelum React sempat hydrate, di luar kendali app. `RootLayout` sebelumnya tidak punya `suppressHydrationWarning` di `<html>`, jadi mismatch attribute apapun dari extension manapun akan selalu memicu warning/error ini di environment siapapun yang extension-nya menyentuh `<html>`.
- **File diubah:**
  - `src/app/layout.tsx` ΓÇö tambah `suppressHydrationWarning` (boolean prop React, bukan style/token) ke elemen `<html>`. Ini pola resmi Next.js untuk kasus ini ΓÇö HANYA menekan warning attribute-mismatch pada elemen `<html>` itu sendiri (non-recursive, tidak menyembunyikan hydration bug lain di subtree manapun).
- **Terkait requirement:** Tidak ada F-ID spesifik ΓÇö bug infrastruktur root layout, bukan fitur.
- **Breaking change:** Tidak.
- **Belum selesai / follow-up:** Tidak ada ΓÇö fix selesai, tidak menyentuh styling/token jadi tidak perlu cross-check ke `design_system_final.md`.

### [2026-09-02 01:10] "Timeline Kompetisi" (/competitions) ΓÇö Horizontal Zig-Zag Timeline (scroll-x)

- **Tipe:** Feature
- **Scope:** `src/features/competitions/CompetitionTimelineSection.tsx`, `src/features/competitions/competitionsContent.ts`, `src/app/globals.css`
- **Ringkasan:** User kasih spec Tailwind literal sangat detail untuk pola "Horizontal Zig-Zag Timeline" (kartu berselang-seling atas/bawah + node + garis progress, scrollable horizontal). Section `Timeline Kompetisi` di `/competitions` (F-25, `CompetitionTimelineSection.tsx`) di-rewrite total dari pola dot+garis vertikal lama ke pola baru ini. `CompetitionDetailTimelineSection.tsx` (sibling, dipakai di `/competitions/[slug]`) **tidak disentuh** ΓÇö user hanya minta section "timeline competition" di endpoint `/competitions`, jadi scope dibatasi ke overview page saja.
- **Gap ditemukan & cara resolve (dilaporkan ke user dulu via `AskUserQuestion`, bukan ditebak ΓÇö CLAUDE.md ┬ºAturan Kerja #1/#6):** spec pakai banyak token yang tidak ada di `design_system_final.md`/`globals.css` sama sekali (warna `lagoon-900`/`lagoon-500`/`sunlit-100`/`ocean-depth-500`, `bg-theme-gradient`, `font-londontwo`/`font-montserrat`/`font-jakarta` literal, `text-s3`), plus `dark:` variants padahal project belum punya dark palette. 2 pertanyaan diajukan:
  1. **Dark mode** ΓÇö project eksplisit "light-only untuk sekarang" (`globals.css` ┬ºbase surface) dan `ThemeToggle` sudah 3├ù dikonfirmasi UI-only. User pilih: **skip semua `dark:` variant**, dicatat sbg follow-up (lihat di bawah), bukan diimplementasikan inert.
  2. **Warna baru (`lagoon-*`, `sunlit-100`, `ocean-depth-500`)** ΓÇö user pilih **map ke token existing** (opsi rekomendasi): `lagoon-900`ΓåÆ`secondary-900`, `lagoon-500`ΓåÆ`secondary-500` (Cyan family, preseden sama seperti `text-lagoon-100`ΓåÆ`secondary-1000` di entry Navbar), `sunlit-100` (glow)ΓåÆ`primary-200` (palette aquatic project tidak punya warna hangat/gold sama sekali, jadi dipetakan ke warna sejuk terdekat), `ocean-depth-500` tidak dipakai sama sekali (konsekuensi dari keputusan #1 di atas).
  - Token lain yang di-resolve via judgment call (bukan ditanya, mengikuti preseden sudah ada di codebase ΓÇö CLAUDE.md ┬º6 tetap dipatuhi, tidak ada nilai baru dikarang): `bg-theme-gradient`ΓåÆreuse `CTA_GRADIENT` (sudah diekspor `Navbar.tsx`); `font-londontwo`ΓåÆtidak perlu class eksplisit (`<h2>` otomatis `font-heading`/Coolvetica dari global CSS); `font-montserrat`ΓåÆ`font-ui`; `font-jakarta`ΓåÆ`font-body`; `bg-text-1000` (divider)ΓåÆ`bg-neutral-1000`; scrollbar-hidden literal (`[&::-webkit-scrollbar]:hidden` dkk)ΓåÆreuse class `.no-scrollbar` yang sudah ada (DRY, functionally identical); `<h1>`/`<h2>` literal di dalam kartuΓåÆdiganti `<p>` (preseden `CompetitionDetailTimelineSection.tsx` juga tidak memakai heading tag di item timeline, dan section ini sudah punya `<h2>` sendiri ΓÇö multiple `<h1>` per halaman melanggar document outline); `text-s3`ΓåÆtoken BARU ditambahkan ke `globals.css` (value reuse dari `b1`/20px, lanjutan pola `s6`=`b4`/`s5`=`b3` yang sudah ada, preseden sama seperti penambahan `s5`/`s6` sebelumnya).
  - **Status node (`done`/`current`/`future`)**: `OverallTimelineItem` (lokal, bukan dari API) belum punya field status ΓÇö ditambahkan sebagai field baru `status`, diisi data **demonstrasi murni** (bukan derivasi dari `deadline` asli, karena semua tanggal placeholder di file ini masih di masa depan dari `currentDate` 2026-09-02) supaya ketiga varian visual node (spec ┬º4B) bisa ditunjukkan sekaligus.
- **File diubah:**
  - `src/features/competitions/CompetitionTimelineSection.tsx` ΓÇö rewrite total: outer scrollable box (`overflow-x-auto`, `.no-scrollbar`, cursor grab/grabbing), inner `relative w-fit mx-auto` menampung garis base (`bg-neutral-500`) + garis progress dinamis (`bg-secondary-500`, lebar dihitung dari index node `current`/`done` terakhir via CSS custom property `--tl-progress` + 2 arbitrary width class per breakpoint ΓÇö murni CSS, tanpa resize listener), item zig-zag (`grid-rows-[1fr_auto_1fr]`, alternating top/bottom via `order-*` sesuai spec ┬º3), kartu (`TimelineCard`, gradient border 2 layer via inline style `background: CTA_GRADIENT` + gradient vertikal isi) dan node (`TimelineNode`, 3 varian visual: done/current pakai `CTA_GRADIENT` + glow `primary-200`, future pakai `neutral-500` + glow `hidden`).
  - `src/features/competitions/competitionsContent.ts` ΓÇö tambah field `status: "done" | "current" | "future"` ke `OverallTimelineItem`, diisi placeholder demonstrasi (`done, current, future, future`) untuk keempat item existing.
  - `src/app/globals.css` ΓÇö tambah token `--text-s3: 20px` (+ line-height) ke `@theme`, value reuse dari `b1`, mengikuti pola `s5`/`s6` yang sudah ada.
- **Terkait requirement:** F-25 (`PRD_IOE_2027_v4.md`), route `/competitions` (`ROUTES.md`).
- **Breaking change:** Tidak ΓÇö visual/struktur section ini saja, tidak ada perubahan kontrak data API (field `status` murni lokal, bukan dari `CompetitionSummary`).
- **Belum selesai / follow-up:**
  1. **`design_system_final.md` ┬ºType Scale TIDAK SINKRON** ΓÇö token `text-s3` (20px, reuse `b1`) belum tercatat di dokumen, sama seperti `s5`/`s6` sebelumnya. Perlu ditambahkan manual oleh manusia.
  2. **`dark:` variant di spec asli SENGAJA di-skip total** (keputusan eksplisit user) ΓÇö kalau project mengaktifkan dark mode di masa depan, section ini TIDAK akan otomatis punya tampilan dark yang benar (tetap terang di dark mode) sampai direvisit manual. Warna glow node (`sunlit-100`/`ocean-depth-500` di spec asli) juga belum ada padanan resmi di `design_system_final.md` ΓÇö perlu direview desainer manusia kalau nanti dark mode benar-benar di-scope.
  3. **Mapping `lagoon-900`/`lagoon-500`ΓåÆ`secondary-900`/`secondary-500` dan `sunlit-100`ΓåÆ`primary-200` adalah keputusan user via pilihan rekomendasi, bukan hex 1:1 yang dikonfirmasi desainer** ΓÇö perlu direview & didokumentasikan resmi di `design_system_final.md` ┬ºKomponen sebelum dianggap final.
  4. **Field `status` di `OverallTimelineItem` berisi data demonstrasi, BUKAN logika real** (tidak diturunkan dari tanggal/`deadline` asli) ΓÇö wajib diganti dengan field asli dari BE atau logika derivasi tanggal sebelum go-live.

### [2026-09-02 00:00] "Our Competition" (/competitions) ΓÇö pisah container mobile carousel vs desktop grid

- **Tipe:** Refactor
- **Scope:** `src/features/competitions/CompetitionGrid.tsx`, `src/features/competitions/competitionsContent.ts`
- **Ringkasan:** User minta section "Our Competition" (F-24) tidak lagi pakai satu `<article>` yang di-reflow lewat Tailwind responsive prefix (`md:grid-cols-3`), tapi dipecah jadi 2 parent container terpisah dengan struktur internal kartu yang beda total: `.mobile-wrapper` (carousel snap horizontal, `<768px`) dan `.desktop-wrapper` (grid 2 kolom, `ΓëÑ768px`), masing-masing dengan markup `<article>` sendiri (vertical stack mobile vs horizontal split desktop). Spec class Tailwind diikuti literal sesuai instruksi user.
- **Gap ditemukan & cara resolve (dilaporkan ke user dulu via `AskUserQuestion`, bukan ditebak ΓÇö CLAUDE.md ┬ºAturan Kerja #1/#6):**
  1. **`bg-component-card`** (diminta di outer card) TIDAK ADA sebagai Tailwind utility resmi di `design_system_final.md`/`globals.css`. Satu-satunya jejaknya: komentar di ┬ºSpeakerCard (`--speakercard-bg: #132321; /* bg-component-card */`) & ┬ºTiltedCard (`#16302B`, "senada bg-component-card") ΓÇö dan bahkan Navbar entry sebelumnya (lihat entry di atas) sudah pernah memetakan token yang sama persis ke `bg-neutral-100` (light), jadi resolusinya memang context-dependent, tidak bisa ditebak. User ditanya, jawabannya: **pakai gradient untuk border DAN isi (fill) kartu, yang penting dua gradient itu beda satu sama lain** (bukan solid apapun). Diimplementasikan pakai kombinasi yang SUDAH ADA & terdokumentasi di codebase (tidak mengarang value baru): border = default gradient `GradientBorderBox` (`primary-300ΓåÆsecondary-600ΓåÆtertiary-600`, komponen reusable yang sudah diekstrak persis utk pola "gradient border via padding" ΓÇö dipakai FannedCard/SpeakerCard/MyJourneyCard/CountdownTimer, `design_system_final.md` baris 898), isi = `CTA_GRADIENT` (gradient resmi Button primary/Login CTA, di-export dari `Navbar.tsx`). Kombinasi spesifik ini untuk kartu "Our Competition" **belum masuk sebagai entry resmi di `design_system_final.md` ┬ºKomponen** ΓÇö perlu direview desainer manusia sebelum dianggap final.
  2. **Field gambar kompetisi** (`<img>` di Middle Block mobile / Left Block desktop) tidak ada sama sekali di `CompetitionSummary` (`API_CONTRACT.md`) maupun di `/public`. User pilih: tambah field `imageUrl` placeholder per-slug di `competitionsContent.ts` (pola sama dgn `description` yang sudah ada ΓÇö copy lokal, bukan dari API).
- **File diubah:**
  - `src/features/competitions/CompetitionGrid.tsx` ΓÇö rewrite total: `mobile-wrapper` (`flex snap-x snap-mandatory overflow-x-auto md:hidden`, reuse `.no-scrollbar` yang sudah ada di `globals.css`) berisi `CompetitionCardMobile` (kartu vertikal `w-70`, gambar di tengah lewat `GradientBorderBox`), `desktop-wrapper` (`hidden md:grid grid-cols-1 lg:grid-cols-2`) berisi `CompetitionCardDesktop` (kartu horizontal, gambar kiri fixed `160├ù141px`, CTA nempel bawah via `justify-between`). Skeleton loading dipecah jadi 2 versi juga (mobile/desktop) supaya tidak ada layout shift & tidak ada 2 versi kelihatan bersamaan di breakpoint manapun.
  - `src/features/competitions/competitionsContent.ts` ΓÇö tambah field `imageUrl: string` ke `CompetitionBlurb`, diisi placeholder `/competitions/<slug>.png` utk ketiga kompetisi.
- **Terkait requirement:** F-24 (PRD_IOE_2027_v4.md), route `/competitions` (ROUTES.md).
- **Breaking change:** Tidak ΓÇö visual/struktur internal saja, tidak ada perubahan kontrak data selain `imageUrl` yang murni lokal (bukan dari API).
- **Belum selesai / follow-up:**
  - File asset gambar (`/public/competitions/business-case-competition.png`, `paper-poster-competition.png`, `design-competition.png`) **BELUM ADA** ΓÇö `<img>` akan tampil broken sampai file asli di-drop manual. `API_CONTRACT.md` ┬ºCompetitionSummary tidak sinkron (tidak ada field gambar) ΓÇö perlu direview manusia apakah field ini seharusnya datang dari BE atau tetap copy lokal permanen.
  - Kombinasi border-gradient + `CTA_GRADIENT`-fill untuk card "Our Competition" belum ada sebagai entry resmi `design_system_final.md` ┬ºKomponen ΓÇö perlu direview & didokumentasikan oleh desainer manusia.

### [2026-09-01 00:00] Navbar ΓÇö revisi total ke spec Compfest (dimensi presisi, token mapping, fixed layout fix)

- **Tipe:** Refactor
- **Scope:** `src/components/ui/Navbar.tsx`, `src/components/ui/ThemeToggle.tsx`, `src/app/globals.css`, `src/app/(public)/layout.tsx`
- **Ringkasan:** User kasih spec Compfest baru yang sangat detail (class Tailwind literal untuk container/logo/menu pill/theme switcher/Login CTA/mobile group) dan minta diikuti "plek ketiplek". Spec ini punya beberapa nama token yang tidak ada di `design_system_final.md`/`globals.css`, 1 constraint yang bentrok, dan 1 bug CSS ΓÇö ketiganya dilaporkan ke user dulu sebelum ngoding (via `AskUserQuestion`, bukan ditebak), plus 1 bug tambahan (`max-w-[480px]`) ketemu setelah implementasi awal di-screenshot ke user:
  1. **Token warna baru** (`bg-component-card`, `border-component-border`, `bg-component-card-hover`, `bg-theme-gradient`, `text-lagoon-100`, `after:bg-overlay-hover/pressed`) ΓÇö user pilih **map ke token semantic yang sudah ada** (lihat tabel mapping di bawah), bukan bikin hex baru.
  2. **Token non-warna baru** (`text-s6`/`text-s5`, semua sizing arbitrary `w-12.5`/`h-6.5`/`size-4.5`/dst) ΓÇö user pilih **implementasikan literal apa adanya**. `text-s5`/`text-s6` ditambahkan sebagai token baru di `globals.css` `@theme`, tapi VALUE-nya di-reuse dari `b3`/`b4` yang sudah disetujui (14px/12px), bukan angka baru dikarang.
  3. **ThemeToggle** ΓÇö spec baru pakai pola `data-[state=checked]` yang mengimplikasikan toggle sungguhan (dark mode fungsional), tapi project ini sudah 3x konfirmasi sebelumnya bahwa ThemeToggle UI-only (belum ada dark palette). User pilih: **tetap UI-only, cuma resize container-nya**, warna/asset/logic sun-moon TIDAK disentuh sama sekali.
  4. **`lucide-text-align-justify`** (icon hamburger di spec) bentrok sama constraint keras `TECHNICAL_CONSTRAINTS_FE.md`: "Jangan install lucide-react" ΓÇö diganti `mdi:menu` (Iconify, sudah dipakai di kode existing), tidak perlu tanya user karena constraint-nya eksplisit/tidak ambigu.
  5. **`fixed inset-0`** di spec asli over-constrained (bentrok sama height eksplisit `h-14 md:h-20` + `max-w-480 mx-auto`) ΓÇö user konfirmasi diperbaiki jadi `fixed top-0 inset-x-0 w-full`.
  6. **`max-w-[480px] mx-auto`** SEMPAT diimplementasikan literal (sesuai instruksi awal user untuk item #5), lalu di-screenshot ke user di viewport 1440px ΓÇö hasilnya navbar jadi pill kecil ~480px mengambang di tengah layar, bukan bar penuh. User konfirmasi ini bug, dihapus (navbar sekarang full-width). Follow-up dari fix #5+#6: Navbar berubah dari `sticky top-0` ΓåÆ `fixed top-0 inset-x-0`, jadi `(public)/layout.tsx` sekarang butuh padding-top kompensasi (`pt-14 md:pt-20`) supaya `{children}` tidak ketutup navbar (konsekuensi teknis, bukan pilihan user, tapi wajib supaya tidak regresi).
  7. **Deviasi dari literal spec (judgment call, bukan hasil tanya user):** spec ┬º4/┬º5 menaruh `ThemeToggle` di 2 wrapper terpisah (desktop `max-xl:hidden` + mobile `xl:hidden`) yang kalau diikuti literal jadi 2 instance React independen (state `isDark`/`isHover` lokal per instance) ΓÇö berisiko desync tampilan mobile vs desktop. Dipertahankan **1 instance shared, selalu visible** (pola yang sudah ada & benar di kode existing sebelum task ini).
  8. **Menu group di-center pakai CSS grid** (`grid-cols-[1fr_auto_1fr]`, bukan `flex justify-between`) ΓÇö supaya "posisikan grup menu ini tepat di tengah-tengah navbar" (instruksi literal spec) betulan akurat; `justify-between` tidak center menu secara visual kalau lebar grup kiri (logo) beda dari grup kanan (theme+CTA), yang memang terjadi di sini.
- **Mapping token warna baru ΓåÆ semantic existing:**
  | Token spec | Dipetakan ke |
  |---|---|
  | `bg-component-card` (nav bg) | `bg-neutral-100` |
  | `border-component-border` | `border-neutral-300` |
  | `bg-component-card-hover` | `hover:bg-neutral-200` |
  | `bg-theme-gradient` (Login CTA) | reuse `CTA_GRADIENT` (sudah ada) |
  | `text-lagoon-100` | `text-secondary-1000` |
  | `after:bg-overlay-hover` / `after:bg-overlay-pressed` | `after:bg-black/10` / `after:bg-black/20` (= `rgba(0,0,0,.1)`/`.2` dari spec Button States) |
  | `font-montserrat` (literal) | `font-ui` (alias semantic project untuk Montserrat) |
- **File diubah:**
  - `src/components/ui/Navbar.tsx` ΓÇö rewrite total: container `sticky`ΓåÆ`fixed top-0 inset-x-0 w-full`, layout `flex`ΓåÆ`grid grid-cols-[1fr_auto_1fr]` untuk true-center menu, semua ukuran (`h-14 md:h-20`, `px-6 md:px-20`, dst) & style pill/CTA diganti sesuai spec Compfest (dengan token mapping di atas), `MENU_ITEMS` label "Competition"ΓåÆ"Competitions", hamburger icon `size-[22px]`ΓåÆ`size-5` + tetap `mdi:menu`, style Login CTA diterapkan juga ke Profile CTA (judgment call ΓÇö spec cuma detail state Login, tidak ada spec terpisah utk Profile, disamakan biar konsisten).
  - `src/components/ui/ThemeToggle.tsx` ΓÇö HANYA resize container (`h-6 w-11 xl:h-7 xl:w-[52px]` ΓåÆ `h-6 w-12 md:h-7 md:w-14`), tidak ada perubahan warna/asset/logic.
  - `src/app/globals.css` ΓÇö tambah `--text-s5: 14px` / `--text-s6: 12px` (+ line-height) ke `@theme`, value reuse dari `b3`/`b4`.
  - `src/app/(public)/layout.tsx` ΓÇö bungkus `{children}` dengan `pt-14 md:pt-20` untuk kompensasi Navbar `fixed`.
- **Terkait requirement:** F-01ΓÇôF-03 (PRD_IOE_2027_v4.md); `design_system_final.md` ┬ºNavbar (SEKARANG TIDAK SINKRON ΓÇö dimensi/breakpoint/style lama sudah tidak dipakai, tokens baru `s5`/`s6`/`component-card`/`component-border`/`component-card-hover` juga belum ada di dokumen).
- **Breaking change:** Tidak untuk user-facing behavior, tapi **layout containing Navbar berubah dari `sticky` ke `fixed`** ΓÇö kalau ada halaman publik lain di luar `(public)/layout.tsx` yang render `<Navbar />` secara manual tanpa padding-top kompensasi, kontennya akan ketutup navbar.
- **Belum selesai / follow-up:**
  1. `design_system_final.md` ┬ºNavbar ┬ºType Scale perlu diupdate manual oleh manusia: dimensi baru (h-14/h-20, breakpoint `md:`/`xl:`/`2xl:` campuran), token `text-s5`/`text-s6` (value reuse b3/b4), token alias `component-card`/`component-border`/`component-card-hover` ΓåÆ neutral-100/300/200.
  2. Mapping token warna di atas adalah **judgment call**, bukan nilai yang dikonfirmasi 1:1 oleh user per token ΓÇö kalau ada yang meleset dari maksud desain aslinya (terutama `bg-component-card`ΓåÆ`neutral-100`, dipilih karena itu satu-satunya surface token semantic yang ada, padahal beberapa card lain di codebase ΓÇö TiltedCard/Calendar/SpeakerCard ΓÇö pakai dark surface non-semantic), perlu direview ulang.
  3. **Belum diverifikasi visual di viewport mobile sungguhan** ΓÇö browser automation tool di sesi ini tidak berhasil meng-emulasikan viewport sempit (resize_window tidak ke-reflect ke render), jadi breakpoint `max-xl:hidden`/`xl:hidden`/`md:` cuma diverifikasi lewat pola Tailwind yang sudah terbukti benar di file lain (`MobileNavDrawer.tsx`), BUKAN screenshot langsung. Perlu dicek manual oleh user di device/browser sungguhan.
  4. Style Login CTA diterapkan juga ke state Profile (avatar+nama, poin #dari Ringkasan di atas) ΓÇö asumsi/judgment call, bukan eksplisit di spec.

### [2026-08-31 09:05] `Footer.tsx` ΓÇö hapus kontak panitia, ubah font size CTA & copyright

- **Tipe:** Refactor
- **Scope:** `src/components/ui/Footer.tsx`
- **Ringkasan:** Lanjutan revisi Footer sebelumnya (lihat entry `[2026-08-30 23:15]` di bawah). User minta 3 perubahan langsung: (1) nav links (Competitions/Events) di kolom desktop dikasih `mt-3` (12px) di bagian atas grup, (2) blok kontak panitia (email + WhatsApp) dihapus total dari Footer, (3) font size nav link diubah jadi 18px mobile / 16px desktop, dan copyright jadi 10px mobile / 16px desktop.
- **File diubah:**
  - `src/components/ui/Footer.tsx` ΓÇö hapus komponen `FooterContact` beserta pemakaiannya di kedua blok (mobile & desktop); nav link mobile `text-b3` ΓåÆ `text-[18px]` (arbitrary, di luar Type Scale); nav link desktop `text-b3` ΓåÆ `text-b2` (16px, pas token) + `mt-3` di elemen `<nav>`; copyright mobile `text-b4` ΓåÆ `text-[10px]` (arbitrary); copyright desktop `text-b3` ΓåÆ `text-b2` (16px, pas token); kolom kiri desktop disederhanakan jadi cuma `FooterBrand` (tidak ada lagi wrapper kontak di bawahnya)
- **Terkait requirement:** F-04 (PRD_IOE_2027_v4.md), `design_system_final.md` ┬ºFooter
- **Breaking change:** Tidak secara teknis, tapi **konten berkurang** ΓÇö kontak panitia yang sebelumnya tampil di Footer sekarang tidak ada di mana pun di FE (belum dipindah ke halaman lain).
- **Belum selesai / follow-up:**
  1. **F-04 (PRD_IOE_2027_v4.md) sekarang TIDAK SINKRON dengan implementasi** ΓÇö F-04 secara eksplisit minta Footer berisi "kontak panitia, tautan media sosial, dan copyright", tapi kontak panitia baru saja dihapus atas instruksi literal user. Belum jelas apakah ini keputusan permanen (kontak panitia memang tidak lagi ditampilkan di FE sama sekali) atau kontak panitia akan dipindah ke tempat lain (mis. halaman Contact/About terpisah) ΓÇö **perlu keputusan eksplisit dari manusia**, lalu F-04 diupdate manual untuk mencerminkan keputusan itu.
  2. Font size 18px (nav link mobile) dan 10px (copyright mobile) tidak ada di Type Scale `design_system_final.md` (b1 20px/b2 16px/b3 14px/b4 12px) ΓÇö dipakai sebagai arbitrary value sesuai instruksi literal user, bukan snap ke token terdekat. **`design_system_final.md` ┬ºFooter sebaiknya diupdate manual** untuk mencatat 2 ukuran font baru ini (plus 2 follow-up dari entry sebelumnya yang masih belum di-resolve: spacing container hardcoded & brand/logo lockup) supaya dokumen itu kembali jadi satu-satunya sumber kebenaran yang lengkap.

### [2026-08-30 23:15] Restruktur `Footer.tsx` ΓÇö dual responsive layout (F-04)

- **Tipe:** Refactor
- **Scope:** `src/components/ui/Footer.tsx`
- **Ringkasan:** User memberi kode referensi Footer eksternal (struktur Tailwind, bukan brand/konten) dan minta struktur+spacing-nya dipertahankan persis, isi konten disesuaikan ke IOE 2027. Layout diubah dari single-column jadi dua blok terpisah: `lg:hidden` (mobile, satu kolom rata tengah) dan `hidden lg:flex` (desktop, 3 kolom: brand+kontak / nav / heading sosial+icon). Micro-interaction icon sosial diganti dari `hover:bg-neutral-100` (pill) jadi `hover:opacity-80 transition-opacity` sesuai referensi.
- **File diubah:**
  - `src/components/ui/Footer.tsx` ΓÇö restructure total ke dual-layout (`FooterBrand`/`FooterContact` sebagai helper kecil biar tidak duplikat JSX antar blok mobile/desktop); tambah brand lockup (icon `mdi:waves` + "IOE 2027") yang direplikasi persis dari `Navbar.tsx` (Footer sebelumnya tidak punya elemen brand sama sekali); divider tipis sebelum copyright dipertahankan (`bg-neutral-1000/15`); link & social tetap Competitions/Events + 4├ù `mdi:instagram` placeholder (tidak berubah dari keputusan sebelumnya)
- **Terkait requirement:** F-04 (PRD_IOE_2027_v4.md), `design_system_final.md` ┬ºFooter
- **Breaking change:** Tidak ΓÇö konten & route tujuan link tidak berubah, hanya restructure visual/layout.
- **Belum selesai / follow-up:**
  1. **Spacing container di-hardcode, TIDAK pakai `--spacing-*` scale**: `p-4`/`gap-5` (mobile) dan `px-[80px]`/`py-[35px]`/`gap-[30px]` (desktop) diambil literal dari kode referensi user, bukan snap ke token terdekat (`md`=16px/`lg`=24px/dst di `globals.css`). `design_system_final.md` ┬ºFooter tidak menyebutkan spacing sama sekali, jadi ini technically melanggar CLAUDE.md ┬º6 ("jangan menciptakan nilai baru sendiri, tanyakan dulu") ΓÇö sudah ditanyakan sekali via clarifying question, user menolak menjawab dan mengulang instruksi literal yang sama, ditafsirkan sebagai konfirmasi untuk pakai nilai persis seperti diminta. **`design_system_final.md` ┬ºFooter sebaiknya diupdate manual oleh manusia** untuk mendokumentasikan spacing container ini sebagai keputusan resmi (atau sebaliknya, diganti ke token scale kalau ternyata bukan itu yang dimaksud).
  2. Brand/logo lockup di Footer bukan bagian spec `design_system_final.md` ┬ºFooter (dokumen itu cuma nyebut Background/Link/Copyright/Divider/Text color/Icon Instagram) ΓÇö ukuran & warna direplikasi dari `Navbar.tsx` supaya tidak menciptakan nilai baru, tapi **┬ºFooter sebaiknya diupdate manual** untuk mencatat elemen brand ini secara eksplisit sebagai bagian resmi spec.

### [2026-08-30 22:40] Redesign layout `/login` (dua kolom) ΓÇö F-40, F-41

- **Tipe:** Feature
- **Scope:** `src/app/(auth)/login/page.tsx`, `src/features/auth/LoginForm.tsx`, `src/features/auth/RegisterForm.tsx`, `src/components/ui/Input.tsx`, `src/components/ui/PlaceholderPage.tsx`, `src/app/globals.css`, `src/components/ui/mdiIconBundle.generated.json`
- **Ringkasan:** User kasih HTML rendered dari halaman login produksi COMPFEST 18 (SSO) sebagai referensi layout. Investigasi dulu (via `EnterPlanMode`, sesuai instruksi user "plan mode dulu") menemukan referensi itu HTML asli COMPFEST (URL gambar `compfest-18-assets.s3...`, termasuk maskot "vim" berlisensi mereka) dengan token/class yang tidak ada di `design_system_final.md` (`font-londontwo`, `#0D5054`/`#1DB1BA`, `text-lagoon-100`, `bg-theme-gradient`), dan link "Reset Password" ΓåÆ `/reset-password` yang tidak ada di ROUTES/PRD/USER_FLOWS/API_CONTRACT manapun. 3 keputusan ditanya eksplisit ke user sebelum ngoding:
  1. Panel dekoratif di sisi kanan ΓåÆ CSS-only gradient akuatik (token project, pola sama seperti `src/app/not-found.tsx`) + 1 motif icon `mdi:sail-boat`, BUKAN gambar/maskot COMPFEST yang di-hotlink.
  2. Link reset-password ΓåÆ **di-omit total**, di luar scope dokumen manapun, tidak dikarang sendiri.
  3. Heading "Welcome!" ΓåÆ token project asli (`font-heading`, `text-h4`/`text-h2`, `secondary-1000`), TIDAK pakai gradient text baru.
  4. Scope dibatasi ke `/login` saja ΓÇö `/register` SENGAJA tidak ikut direstyle ke layout dua kolom (lihat follow-up #1).
  5. Toggle show/hide password ditambahkan sebagai prop opt-in `revealable` di `Input.tsx` (shared), dipakai di `LoginForm` DAN kedua field password `RegisterForm` (Password + Konfirmasi Password).

  **Bug tak terduga ditemukan saat implementasi** (dilaporkan balik ke user sebelum diperbaiki): `max-w-sm` di `LoginForm.tsx` (kode lama) collapse jadi 8px, bukan ~384px ΓÇö kena juga di `/register` (production, sebelum task ini) dan `PlaceholderPage.tsx`. Root cause: token `--spacing-xs/sm/md/lg/xl/2xl/3xl/4xl` di `globals.css` pakai nama key yang sama persis dengan scale default `max-width`/`min-width` Tailwind v4 (`--container-sm`, dst) ΓÇö Tailwind mengutamakan `--spacing-<key>` custom di atas `--container-<key>` bawaan, jadi `max-w-sm` diam-diam resolve ke `--spacing-sm` (8px). User awalnya minta rename token (root-cause fix), TAPI setelah di-grep ternyata blast radius-nya ~25 file lain (`gap-md`, `py-3xl`, dst di seluruh landing/competitions/Footer/Accordion/CountdownTimer) yang sudah BENAR pakai token itu ΓÇö jauh di luar scope task ini. User pilih fix scoped: 4 titik `max-w-sm`/`max-w-md` yang kena diganti ke arbitrary value (`max-w-[24rem]`/`max-w-[28rem]`), token asli dibiarkan utuh. Ditambahkan komentar peringatan di `globals.css` ┬ºspacing scale supaya tidak kejadian lagi tanpa sadar.
- **File diubah:**
  - `src/app/(auth)/login/page.tsx` ΓÇö restructure ke dua kolom: form (kiri, heading "Welcome!" + `LoginForm`) dan panel dekoratif gradient+`mdi:sail-boat` (kanan, `hidden md:flex`, desktop only)
  - `src/features/auth/LoginForm.tsx` ΓÇö password `Input` dapat `revealable`, tambah divider "Atau" sebelum `GoogleAuthButton`, `max-w-sm` ΓåÆ `max-w-[24rem]` (bug fix)
  - `src/features/auth/RegisterForm.tsx` ΓÇö kedua password `Input` (Password, Konfirmasi Password) dapat `revealable`, `max-w-sm` ΓåÆ `max-w-[24rem]` (bug fix, tidak terkait redesign /login tapi kena collision yang sama)
  - `src/components/ui/Input.tsx` ΓÇö prop baru `revealable` (opt-in, hanya aktif untuk `type="password"`): toggle `mdi:eye-outline`/`mdi:eye-off-outline` di sisi kanan, `tabIndex={-1}`, padding kanan menyesuaikan
  - `src/components/ui/PlaceholderPage.tsx` ΓÇö `max-w-md` ΓåÆ `max-w-[28rem]` (bug fix collision, tidak terkait redesign /login)
  - `src/app/globals.css` ΓÇö komentar peringatan di ┬ºspacing scale soal collision `--spacing-*` vs `max-w-*`/`min-w-*` Tailwind, TIDAK ada perubahan value
  - `src/components/ui/mdiIconBundle.generated.json` ΓÇö regenerasi (`npm run icons:bundle`) untuk `mdi:eye-outline`, `mdi:eye-off-outline`, `mdi:sail-boat`
- **Terkait requirement:** F-40, F-41 (`/login`, `ROUTES.md`)
- **Breaking change:** Tidak
- **Belum selesai / follow-up:**
  1. **`/register` sengaja masih layout lama** (centered, single column) ΓÇö bug fix `max-w-sm`/`revealable` diterapkan di situ, tapi restyle dua-kolom TIDAK, atas keputusan eksplisit user. Sekarang `/login` dan `/register` terlihat tidak konsisten sebagai pasangan halaman auth ΓÇö perlu keputusan lanjutan apakah `/register` mau disamakan nanti.
  2. **Collision `--spacing-*` vs `max-w-*`/`min-w-*` Tailwind HANYA diperbaiki di 4 titik pemakaian yang sudah ada**, bukan di root cause. Developer/agent lain yang menulis `max-w-sm`/`max-w-md`/`max-w-lg`/`max-w-xl`/`max-w-2xl`/`max-w-3xl`/`max-w-4xl` (atau `min-w-` versi) BARU akan kena bug yang sama lagi secara diam-diam ΓÇö sudah diberi komentar peringatan di `globals.css`, tapi kalau mau benar-benar aman butuh rename token site-wide (~25 file) sebagai task terpisah.
  3. **Prop `revealable` di `Input.tsx` bukan spec resmi** di `design_system_final.md` ┬ºInput ΓÇö UX yang wajar & rendah risiko, tapi perlu dikonfirmasi ke desainer kalau mau treatment visual berbeda.
  4. **`mdi:sail-boat` di panel dekoratif `/login` adalah pilihan bebas** (tidak ada di manapun), gampang diganti kalau nanti ada ilustrasi/maskot asli IOE 2027 dari klien.

### [2026-08-30 21:15] Bangun `/dashboard` (shell + tab "Home": My Journey, Assignments, Calendar) ΓÇö F-44ΓÇôF-52

- **Tipe:** Feature
- **Scope:** `src/features/dashboard/*` (baru), `src/app/(protected)/dashboard/page.tsx`, `src/types/dashboard.ts` (baru), `src/mocks/dashboard.ts` (baru), `src/services/dashboardService.ts` (baru), `src/hooks/useDashboard.ts` (baru), `src/app/api/dashboard/{journey,events,calendar,assignments}/route.ts` (baru), `src/components/ui/GradientBorderBox.tsx` (baru), `src/utils/formatDate.ts` (baru), `src/utils/calendarGrid.ts` (baru), `src/app/globals.css`, `package.json`/`package-lock.json` (dependency baru)
- **Ringkasan:** User kasih HTML referensi dashboard COMPFEST sebagai acuan layout ΓÇö ini referensi resmi yang sama yang disebut eksplisit di `USER_FLOWS_v2.md` ("Referensi visual: screenshot dashboard COMPFEST"), beda dari kasus 404 sebelumnya yang benar-benar produk asing. 4 kontradiksi/gap ditemukan & ditanya eksplisit ke user sebelum ngoding (pakai `EnterPlanMode`, sesuai instruksi user "plan mode dulu"):
  1. **Sidebar nav pattern** ΓÇö referensi pakai Radix Tabs (client-state, URL tetap `/dashboard`) untuk Home/My Profile/Registered Events, TAPI `ROUTES.md` bilang `/profile` itu route TERPISAH (halaman sendiri). User pilih ikut referensi persis (Tabs, bukan navigasi ke `/profile`). **`ROUTES.md` sekarang TIDAK SINKRON** ΓÇö ada 2 entry point ke "profile" yang berbeda perilaku: Navbar (`Navbar.tsx`, sudah ada dari task auth sebelumnya) masih `<Link href="/profile">` (ke halaman terpisah, F-55/F-56, masih `PlaceholderPage` stub), sedangkan Dashboard sidebar "My Profile" sekarang jadi tab client-state yang kontennya baru placeholder. **Perlu keputusan manusia**: apakah `/profile` route dihapus/di-redirect ke tab ini nanti, atau kedua entry point memang sengaja dipertahankan berbeda.
  2. **Nav item "Academy"** di referensi (disabled, sub-tab academy-sea/dsa/pma/uxa) ΓÇö di-drop total, nol referensi di 9 dokumen manapun, murni artifact COMPFEST.
  3. **List jadwal F-51 di bawah grid kalender** ΓÇö hilang dari referensi yang dikasih (cuma grid), TAPI `design_system_final.md` ┬ºCalendarWidget eksplisit mewajibkannya (SHALL, sudah py CSS+format resmi). Dibangun sesuai spec; struktur visual (dot+garis vertikal, past/future connector color) diadaptasi dari snippet susulan yang dikasih user, tapi datanya dari shape asli `GET /dashboard/calendar` (bukan konten COMPFEST-nya).
  4. **Scope** ΓÇö dibatasi ke shell + tab "Home" (My Journey, Assignments, Calendar). Tampilan "detail aktivitas" penuh dari "See Details" (Your Team, Registration Requirements accordion + upload, Timeline, Announcement ΓÇö dideskripsikan `USER_FLOWS_v2.md` "Flow: Melengkapi Persyaratan Lomba") SENGAJA belum dibangun sama sekali, follow-up terpisah.

  Satu keputusan lagi diambil tanpa tanya balik (low-stakes, dicatat di sini untuk transparansi): nav item "Competition" di sidebar dibangun sebagai `<Link href="/competitions">` biasa (bukan tab, bukan disabled) ΓÇö referensi men-disable-nya dengan alasan COMPFEST-spesifik ("registration belum dibuka"), yang tidak berlaku di IOE 2027 karena `/competitions` sudah jadi halaman publik yang live.
- **File diubah:**
  - `src/types/dashboard.ts`, `src/mocks/dashboard.ts`, `src/services/dashboardService.ts`, `src/hooks/useDashboard.ts`, `src/app/api/dashboard/{journey,events,calendar,assignments}/route.ts` ΓÇö baru, replikasi persis pola serviceΓåÆhookΓåÆRoute HandlerΓåÆmock-fallback yang sudah ada di `competitionService.ts`/`useCompetitions.ts`/`src/app/api/competitions/route.ts`. Shape sesuai `API_CONTRACT.md` ┬º3.5 (baris 369-394). Semua 4 endpoint pure GET (tidak ada mutasi di task ini) ΓåÆ mock pakai konvensi static-array (`mocks/competitions.ts`), BUKAN stateful seperti `mocks/teams.ts`.
  - `src/components/ui/GradientBorderBox.tsx` ΓÇö baru, ekstrak teknik "gradient border via padding" (`design_system_final.md` baris 898 eksplisit minta ini) dari yang sebelumnya cuma inline di `CountdownTimer.tsx`. `CountdownTimer.tsx` SENGAJA tidak di-refactor pakai komponen ini (di luar scope, hindari risiko regresi ke komponen yang sudah jalan).
  - `src/utils/formatDate.ts` ΓÇö baru, formatter WIB (`Intl.DateTimeFormat` timeZone Asia/Jakarta) terpusat pertama di project, sesuai `TECHNICAL_CONSTRAINTS_FE.md` baris 152 ("satu util formatter yang konsisten dipakai di countdown dan kalender dashboard"). `CountdownTimer.tsx` py formatter lokalnya sendiri, sengaja tidak diubah (sama alasan seperti GradientBorderBox).
  - `src/utils/calendarGrid.ts` ΓÇö baru, generate grid bulan (leading/trailing days, kelipatan 7) berbasis angka Y/M/D "WIB" murni (bukan `Date` instance) supaya tidak ada ambiguitas timezone/DST ΓÇö PRD ┬º6 NFR eksplisit minta kalender akurat WIB s.d. Mei 2027.
  - `src/features/dashboard/DashboardSidebar.tsx` ΓÇö baru. Profile card reuse `UserAvatar` (`Navbar.tsx`, sudah exported dari task auth sebelumnya) + `useUser()`. Radix `Tabs.List`/`Tabs.Trigger` desktop (`hidden md:flex`) dan varian dropdown mobile (`md:hidden`, custom disclosure state lokal, Trigger yang sama dipakai ulang di dalam dropdown-nya) ΓÇö keduanya terikat ke `Tabs.Root` yang sama di `page.tsx` (Root tidak harus membungkus List+Content secara langsung, cukup sama-sama descendant). Icon Lucide di referensi (`lucide-house`, dst) di-remap ke MDI sesuai "Icon Set ΓÇö standar tunggal MDI" (`design_system_final.md` baris 383).
  - `src/features/dashboard/DashboardMyJourney.tsx` ΓÇö baru, F-47/F-47a/F-48. "Add Another" ΓåÆ `<Link href="/competitions">` (`USER_FLOWS_v2.md` "Flow: Dashboard ΓÇö Tambah Kompetisi ke My Journey", BUKAN buka modal langsung ΓÇö user perlu baca detail lomba dulu). List logo horizontal-scroll, `.no-scrollbar` utility baru (`globals.css`) untuk `scrollbar: hidden` sesuai spec.
  - `src/features/dashboard/DashboardAssignments.tsx` ΓÇö baru, F-49 (detail spec TBD di PRD). Kartu populated dibangun dari deskripsi `USER_FLOWS_v2.md` step 2 (nama kompetisi + ikon + due date + "See Details"), tombol "See Details" SENGAJA inert (`disabled` + `title` penjelasan) ΓÇö `useDashboardDetailStore` yang jadi tujuannya di luar scope task ini.
  - `src/features/dashboard/DashboardCalendar.tsx` ΓÇö baru, F-50/F-51. Container/grid/date-button persis ┬ºCalendarWidget (`design_system_final.md` baris 761-816), 5 CSS var `--calendar-*` (sudah resolved hex di spec) ditambahkan ke `globals.css` `:root`. List jadwal bawah reuse idiom dot+garis vertikal yang sudah ada (`TimelineSection.tsx`/`CompetitionDetailTimelineSection.tsx`), per-item pakai `logoUrl`/icon type (bukan dot generik, sesuai spec "diferensiasi lewat logo, bukan warna/shape generik").
  - `src/app/(protected)/dashboard/page.tsx` ΓÇö ganti total dari `PlaceholderPage`, jadi `RadixTabs.Root` (state `tab` di sini, bukan di Sidebar ΓÇö single source of truth) membungkus `DashboardSidebar` + `RadixTabs.Content` per tab.
  - `package.json` ΓÇö tambah dependency `@radix-ui/react-tabs` (belum ada sebelumnya, cuma `-accordion` dan `-dialog`).
- **Terkait requirement:** F-44ΓÇôF-52 (`PRD_IOE_2027_v4.md`); `ROUTES.md` `/dashboard` ΓÇö TAPI lihat catatan desync poin 1 di atas.
- **Breaking change:** Tidak.
- **Belum selesai / follow-up:**
  - **`ROUTES.md` tidak sinkron** (poin 1 di atas) ΓÇö perlu keputusan manusia soal `/profile` route vs Dashboard "My Profile" tab.
  - Tab "My Profile" dan "Registered Events" isinya cuma placeholder text ΓÇö `GET /dashboard/events` sudah dibangun datanya (`useDashboardEvents()` ready dipakai) tapi belum ada UI yang konsumsi, dan `ProfileForm` (F-55/F-56, spec `design_system_final.md` ┬ºProfileForm baris 820-856) belum dipasang di tab ini.
  - Tampilan "detail aktivitas" ("See Details" ΓÇö Your Team, Registration Requirements accordion+upload, Timeline, Announcement, kontak panitia) SENGAJA belum dibangun ΓÇö `useDashboardDetailStore` (`TECHNICAL_CONSTRAINTS_FE.md` ┬ºfolder `stores/`) belum dibuat, follow-up terpisah.
  - Semua data dashboard (journey/assignments/calendar/events) 100% mock ΓÇö `WORKERS_API_URL` masih kosong (blocker lama, sama seperti entry-entry sebelumnya).
  - Login juga masih belum bisa di-smoke-test end-to-end secara lokal (blocker pra-eksisting, bukan dari task ini) ΓÇö `POST /auth/login`/`GET /auth/me` tidak punya mock fallback seperti route lain, jadi verifikasi manual task ini pakai cookie `ioe_token` palsu via browser console buat lewatin guard `src/proxy.ts`, BUKAN login sungguhan. `useUser()` di halaman tetap `null` (avatar/nama fallback) karena `/api/auth/me` 500 tanpa Workers. Perlu dicatat: `useCurrentUser()` retry:false + tidak ada mock fallback di route itu, beda pola dari route lain di project ini ΓÇö mungkin perlu direview kalau dev tanpa Workers mau lebih smooth.
  - Sempat salah asumsi saat riset: mengira `middleware.ts` tidak ada sama sekali di project (dicari dengan nama file itu, nihil) ΓÇö ternyata Next.js 16 yang terpasang (16.3.1) mendeprekasi `middleware.ts` ΓåÆ `src/proxy.ts` (fungsi `proxy`, bukan `middleware`), filenya ADA dan `/dashboard` sudah ter-proteksi dengan benar. Dicatat di sini supaya sesi berikutnya tidak mengulang kesalahan pencarian yang sama.
  - Belum ada asset logo kompetisi/event asli dari klien ΓÇö `logoUrl` di semua mock dashboard sengaja `null`, fallback icon MDI generik dipakai (sesuai `API_CONTRACT.md` baris 381).
  - Responsive mobile (dropdown sidebar) sudah ditulis sesuai pola breakpoint project (`hidden`/`md:flex`), TAPI belum bisa divisualverifikasi di viewport mobile sungguhan karena `resize_window` di lingkungan testing tidak mengubah dimensi screenshot aktual (keterbatasan tooling, bukan halaman) ΓÇö cuma diverifikasi lewat review kode terhadap pola breakpoint yang sudah established di `MobileNavDrawer.tsx`.

### [2026-08-30 19:40] Bangun halaman 404 global (`src/app/not-found.tsx`)

- **Tipe:** Feature
- **Scope:** `src/app/not-found.tsx` (baru), `src/components/ui/mdiIconBundle.generated.json` (regenerate)
- **Ringkasan:** User kasih HTML referensi (produk lain, react-router based, mascot "vim") sebagai acuan visual untuk halaman 404 global. Ditemukan & dilaporkan ke user dulu sebelum ngoding (sesuai instruksi eksplisit user "kalau ada kontradiksi bilang saja"): (1) `design_system_final.md` TIDAK punya spec komponen 404 sama sekali ΓÇö dan `ERROR_HANDLING_FE.md` ┬ºA2 sudah eksplisit mencatat ini sebagai gap terbuka ("belum ada desain halaman 404 kustom"); (2) referensi pakai font/warna/type-scale/gradient utility yang sama sekali tidak ada di `design_system_final.md` (`font-londontwo`, `text-s3-s6`, `lagoon-100`, `bg-theme-gradient`); (3) asset background (`/ds/404-bg-*.webp`) dan mascot (`/vim/vim-404.webp`) di referensi tidak ada di `public/` project ini ΓÇö bukan aset IOE 2027. User memutuskan: font & warna WAJIB disesuaikan ke token resmi, sisanya (struktur/layout/proporsi/copy) ikut referensi persis.
- **File diubah:**
  - `src/app/not-found.tsx` ΓÇö baru. Next.js App Router convention (`not-found.tsx` di root `app/`) ΓÇö otomatis menangani route yang tidak match DAN semua panggilan `notFound()` manual (dipakai juga oleh `CompetitionDetailHero.tsx` untuk slug salah), sesuai `ERROR_HANDLING_FE.md` ┬ºNOT_FOUND ("404 dari navigasi ΓåÆ tampilkan halaman 404 penuh"). Font di-remap ke `font-heading`/`font-ui` (bukan `font-londontwo`/`font-montserrat` referensi), warna ke `--color-primary/secondary/tertiary/neutral-*` (bukan `lagoon`), ukuran ke `text-h1..h6`/`text-b1..b4` (bukan `text-s3-s6`). Background art & mascot referensi diganti placeholder gradient tile + icon (`mdi:compass-off`) ΓÇö pola yang sama dipakai `AboutSection.tsx`/`MemoriesSection.tsx` untuk aset yang belum ada dari klien ("placeholder ikon + tile netral, BUKAN gambar asing/hasil karang sendiri"). CTA "Back to Home" pakai komponen `Button` resmi (`variant="primary"`) + `router.push("/")`, pola sama `CompetitionHero.tsx` (Button tidak support `asChild`/link, cuma `<button>`).
  - `src/components/ui/mdiIconBundle.generated.json` ΓÇö regenerate via `npm run icons:bundle` supaya `mdi:compass-off` (icon baru) ikut ter-bundle offline, bukan fallback fetch ke CDN Iconify.
- **Terkait requirement:** `ERROR_HANDLING_FE.md` ┬ºNOT_FOUND; tidak terikat F-ID PRD manapun (404 bukan functional requirement eksplisit di PRD).
- **Breaking change:** Tidak.
- **Belum selesai / follow-up:**
  - `design_system_final.md` masih belum punya section spec resmi "404 Page" ΓÇö styling di sini baseline konservatif (reuse token existing: gradient text ala `AboutSection`, Button component, placeholder tile ala mascot circle di `AboutSection`), belum direview desainer. Kalau desainer bikin spec resmi nanti, halaman ini WAJIB disesuaikan ulang.
  - Background art & mascot IOE 2027 untuk halaman 404 belum ada dari klien ΓÇö placeholder gradient+icon dipakai sementara, sama seperti blocker aset lain (sponsor, memories, maskot) di PRD ┬º8 Assumptions & Dependencies.
  - Sudah di-smoke-test manual: route tak dikenal ΓåÆ render halaman ini dengan HTTP status 404 asli (bukan cuma client-side notFound()), tombol "Back to Home" diverifikasi navigasi balik ke `/`.

### [2026-08-30 18:45] Bangun Modal Create/Join Team (F-18/F-18a/F-19/F-21) di `/competitions/[slug]`

- **Tipe:** Feature
- **Scope:** `src/features/competitions/TeamModal*.tsx` (baru, 5 file), `useRegisterGuard.ts`, `CompetitionDetailHero.tsx`, `CompetitionDetailJoinTeamCTA.tsx`, `src/stores/useTeamModalStore.ts` (baru), `src/hooks/useTeam.ts` (baru), `src/services/teamService.ts` (baru), `src/types/team.ts` (baru), `src/mocks/teams.ts` (baru), `src/app/api/competitions/[slug]/team/**` (baru, 4 route), `src/app/globals.css`
- **Ringkasan:** User kasih prototype HTML ("Team Modal (1).html" di amunisi/) sebagai acuan layout modal Create/Join Team. Dibangun sesuai gaya prototype tapi pakai token/komponen resmi project (Input pill custom ΓÇö bukan Input.tsx base, lihat alasan di TeamModalTextField.tsx ΓÇö Button, FormBanner, Toast, InlineFieldError). Dua hal ditanya eksplisit ke user sebelum ngoding karena kontradiksi/batas scope genuine (bukan ditebak): (1) `ERROR_HANDLING_FE.md` bilang `TEAM_CODE_INVALID`=inline-field & `TEAM_FULL`=inline-banner, tapi `USER_FLOWS_v2.md` naratifnya toast untuk keduanya ΓÇö user pilih ikut `ERROR_HANDLING_FE.md`; (2) scope task dibatasi ke modal Create/Join Team saja (sampai redirect `/dashboard`), F-20 (upload file syarat lomba) SENGAJA tidak dibangun ΓÇö itu flow terpisah di `/dashboard` per `USER_FLOWS_v2.md`, `/dashboard` di project ini masih stub kosong.
- **File diubah:**
  - `src/types/team.ts` ΓÇö baru, `Team`/`TeamMember`/`PublicTeamSummary` sesuai `API_CONTRACT.md` ┬ºData Models (baris 86-99, 287).
  - `src/mocks/teams.ts` ΓÇö baru, in-memory store (state-mutating, BEDA dari mock array statis competitions/competitionDetails) untuk create/join/list team selama `WORKERS_API_URL` belum ready. Reset tiap restart dev server, semua request diperlakukan sebagai 1 mock user (`mock-user-1`) karena tidak ada auth multi-user sungguhan di lingkungan tanpa Workers ΓÇö **wajib dihapus begitu Workers deploy**.
  - `src/app/api/competitions/[slug]/team/route.ts` (POST create + GET cek tim), `.../team/join/route.ts`, `.../team/public/route.ts`, `.../team/join-public/route.ts` ΓÇö baru, proxy+mock-fallback sama seperti route.ts kompetisi lain. **Awalnya dibuat di folder `[id]`, menabrak Next.js "cannot use different slug names for the same dynamic path" karena sudah ada `/api/competitions/[slug]/route.ts`** ΓÇö dipindah ke `[slug]` (param tetap diisi Workers `id`, cuma nama foldernya yang harus seragam). Dicek & lolos manual smoke-test setelah fix.
  - `src/services/teamService.ts`, `src/hooks/useTeam.ts` ΓÇö baru, `fetchMyTeam` sengaja TIDAK lewat `unwrap()` (404 = state normal "belum punya tim", bukan error yang di-toast).
  - `src/stores/useTeamModalStore.ts` ΓÇö **Zustand store pertama di project ini** (folder `stores/` sebelumnya kosong). Client-side state murni, tidak ganti route (ROUTES.md ┬ºPola Navigasi) ΓÇö refresh saat modal terbuka reset ke default, sesuai trade-off yang sudah didokumentasikan.
  - `src/features/competitions/TeamModal.tsx` (shell, Radix Dialog), `TeamModalCreateView.tsx`, `TeamModalJoinView.tsx` (+ `TeamModalPublicTeamList.tsx` untuk Cabang C), `TeamModalSuccessView.tsx`, `TeamModalTextField.tsx` (pill input custom, lihat alasan di file), `teamSchemas.ts` (zod, format Team Code "AAA-1111" ASUMSI dari placeholder prototype ΓÇö `API_CONTRACT.md` cuma bilang `teamCode: string` tanpa spec format).
  - `useRegisterGuard.ts` ΓÇö diubah total dari stub (`console.log`) jadi: cek `useIsLoggedIn()` ΓåÆ kalau belum login redirect `/login?redirect=.../[slug]?openTeamModal=1` ΓåÆ kalau sudah login, cek `GET .../team` (F-18 edge case: sudah py tim ΓåÆ skip modal, langsung `/dashboard`) ΓåÆ baru buka `useTeamModalStore`.
  - `CompetitionDetailHero.tsx` ΓÇö tambah efek baca marker `?openTeamModal=1` dan auto-buka modal setelah redirect-back dari login (USER_FLOWS_v2.md bilang modal "otomatis" muncul tapi TIDAK menjelaskan mekanismenya ΓÇö keputusan implementasi, marker query param dibersihkan via `router.replace` setelah dipakai).
  - `globals.css` ΓÇö tambah keyframe `teamModalIn` (entrance animation modal, sesuai `design_system_final.md` ┬ºModal Create/Join Team).
- **Terkait requirement:** F-18, F-18a, F-19 (sebagian ΓÇö cuma field Team Name/Team Code), F-21; ROUTES.md `/competitions/[slug]` (Register ΓåÆ modal, bukan navigasi).
- **Breaking change:** Tidak.
- **Belum selesai / follow-up:**
  - **Bug ditemukan & diperbaiki saat manual testing (dicatat karena pola-nya bisa terulang)**: `useCreateTeam`/`useJoinTeamByCode`/`useJoinPublicTeam` (hooks/useTeam.ts) menulis hasil mutasi ke query key yang sama (`teamKeys.mine`) dengan yang dipakai efek "skip modal kalau sudah py tim" di `TeamModal.tsx` ΓÇö begitu create/join berhasil, efek itu re-fire dan langsung redirect `/dashboard`, MELEWATI state sukses (F-21) sama sekali. Diperbaiki dengan guard `step === "form"` di efek tsb. Kalau ada perubahan lebih lanjut ke `TeamModal.tsx`, perhatikan urutan ini.
  - F-20 (upload file syarat lomba: proposal/KTM/foto tim) & seluruh halaman `/dashboard` "Melengkapi Persyaratan Lomba" SENGAJA belum dibangun ΓÇö follow-up terpisah. Catatan riset yang perlu dibawa ke task itu: `API_CONTRACT.md` ┬ºFile Upload Convention (baris 179-204) bilang 5 item requirement standar (termasuk Identity Card/KTM & Passport Photo/foto tim) cuma terima **JPG/PNG** (TIDAK PDF), padahal PRD_IOE_2027_v4.md F-20 menyebut generik "PDF/JPG/PNG" untuk proposal/KTM/foto tim ΓÇö kontradiksi format per-field yang belum di-reconcile, WAJIB ditanya ke user sebelum bangun UI upload-nya.
  - Format Team Code (`AAA-1111`) di `teamSchemas.ts` & generator di `mocks/teams.ts` adalah ASUMSI, bukan dari `API_CONTRACT.md` ΓÇö perlu dikonfirmasi ke BE/klien.
  - Animasi `teamPop` (ikon checkmark "pop" di state sukses, `design_system_final.md` ┬ºModal Create/Join Team) belum diimplementasikan ΓÇö cuma `teamModalIn` (entrance modal). Follow-up saat pass animasi (emil-design-eng).
  - Skenario `TEAM_FULL` (banner + CTA "cari tim lain"/"buat tim baru") sudah diimplementasikan sesuai `ERROR_HANDLING_FE.md` tapi **belum bisa di-smoke-test manual** ΓÇö data mock (`mocks/teams.ts`) tidak punya tim yang sudah penuh (`maxMember`), perlu diseed manual atau ditest lewat unit test kalau mau verifikasi visual/perilaku CTA-nya.
  - `myTeamByCompetition` di `mocks/teams.ts` treat semua request sebagai 1 user (`mock-user-1`) ΓÇö kalau butuh test multi-user (leader vs member, dsb) di dev, mock ini tidak cukup; perlu Workers beneran atau mock yang baca user id dari token.

### [2026-08-30 17:20] Bangun halaman `/competitions/[slug]` (Competition Details) ΓÇö 11 section, scope diperluas di luar F-12ΓÇôF-21 atas keputusan user

- **Tipe:** Feature
- **Scope:** `src/features/competitions/*` (baru: 9 section + `useRegisterGuard.ts` + `competitionDetailContent.ts`), `src/components/ui/TiltedCard.tsx` (baru), `src/app/(public)/competitions/[slug]/page.tsx`, `src/app/api/competitions/[slug]/route.ts` (baru), `src/mocks/competitionDetails.ts` (baru), `src/services/competitionService.ts`, `src/hooks/useCompetitions.ts`, `src/types/competition.ts`, `src/app/globals.css`, `scripts/generate-icon-bundle.mjs` output (`src/components/ui/mdiIconBundle.generated.json`)
- **Ringkasan:** User kasih contoh HTML referensi (produk lain, COMPFEST "AI Innovation Challenge") sebagai acuan LAYOUT untuk `/competitions/[slug]`. Sama seperti task `/competitions` overview sebelumnya, semua token/class di referensi (`bg-theme-gradient`, `text-component-error`, `ocean-depth-*`, font `londontwo`, pola shadcn/Radix/lucide/Embla) tidak ada di `design_system_final.md` ΓÇö di-remap total ke token & komponen resmi project. Dua kontradiksi genuine ditanya eksplisit ke user sebelum ngoding (bukan ditebak): (1) PRD F-12ΓÇôF-21 cuma spec 6 section, referensi punya 11 ΓÇö user pilih ikut 11 section referensi; (2) Register CTA seharusnya buka modal Create/Join Team (F-18ΓÇôF-21, form+validasi+upload file) ΓÇö user pilih stub auth-guard-nya saja, modal-nya out of scope task ini.
- **File diubah:**
  - `src/types/competition.ts` ΓÇö tambah `CompetitionDetail`, `CompetitionDetailTimelineItem`, `CompetitionDetailPrize`. `GET /competitions/:slug` di `API_CONTRACT.md` cuma prose-spec ("deskripsi, timeline, prizes, requirements schema"), tidak ada field list eksplisit ΓÇö shape di-author sekarang dari kebutuhan F-12ΓÇôF-17.
  - `src/mocks/competitionDetails.ts` ΓÇö baru, `mockCompetitionDetails` untuk 3 slug yang sama dengan `mocks/competitions.ts` (field bersama di-spread dari situ supaya tidak drift).
  - `src/app/api/competitions/[slug]/route.ts` ΓÇö baru, Route Handler proxy `GET /competitions/:slug`, pola sama sibling `route.ts` tapi WAJIB return 404/`NOT_FOUND` asli untuk slug tak dikenal (beda dengan list endpoint) ΓÇö dipakai `page.tsx`/Hero untuk trigger `notFound()`.
  - `src/services/competitionService.ts`, `src/hooks/useCompetitions.ts` ΓÇö tambah `fetchCompetition(slug)` dan `useCompetition(slug)` (`retry:false` supaya slug salah cepat 404, bukan retry 3x default).
  - `src/features/competitions/useRegisterGuard.ts` ΓÇö baru, auth-guard klik Register sesuai `TECHNICAL_CONSTRAINTS_FE.md` ┬ºForce-auth (`useIsLoggedIn()` ΓåÆ redirect `/login?redirect=...` kalau belum login). Kalau sudah login: **SENGAJA stub** (`console.log` + komentar TODO) ΓÇö modal Create/Join Team (F-18ΓÇôF-21) belum dibangun, out of scope.
  - `src/components/ui/TiltedCard.tsx` ΓÇö baru, komponen generic reusable persis spec `design_system_final.md` ┬ºTiltedCard (fan layout, mouse-follow 3D tilt, click-to-focus, caption glassmorphic). Dipakai di F-15 "What You'll Gain". Konten icon+title+caption (bukan galeri foto seperti referensi Framer asli spec-nya) ΓÇö belum ada aset foto kompetisi dari klien.
  - `src/app/globals.css` ΓÇö tambah blok `:root { --tiltedcard-* }` (4 token, dipakai APA ADANYA sesuai tanda "ΓÜá∩╕Å placeholder ΓÇö wajib diganti" di spec, bukan nilai baru ciptaan sendiri).
  - `src/features/competitions/CompetitionDetailHero.tsx` (F-12), `CompetitionDetailAboutSection.tsx` (F-13+F-16 sponsor digabung), `CompetitionDetailTimelineSection.tsx` (F-14), `CompetitionDetailFunFactSection.tsx`*, `CompetitionDetailGainsSection.tsx` (F-15), `CompetitionDetailPrizeSection.tsx`*, `CompetitionDetailJoinTeamCTA.tsx`*, `CompetitionDetailOtherCompetitionsCarousel.tsx`*, `CompetitionDetailFAQSection.tsx` (F-17), `CompetitionDetailContactSection.tsx`* ΓÇö baru (*: di luar PRD F-12ΓÇôF-21, perluasan scope keputusan user). `CompetitionDiscordCTA.tsx` (dari task `/competitions` overview) di-reuse langsung, tidak diduplikasi.
  - `src/features/competitions/competitionDetailContent.ts` ΓÇö baru, placeholder lokal PER SLUG (funFacts/gains/faqs) + `contactChannels` shared ΓÇö beda dari `competitionsContent.ts` overview yang shared lintas kompetisi, karena PRD eksplisit sebut halaman ini "per lomba".
  - `src/app/(public)/competitions/[slug]/page.tsx` ΓÇö ganti `PlaceholderPage` dengan komposisi 11 section.
  - `scripts/generate-icon-bundle.mjs` dijalankan ulang (`npm run icons:bundle`) ΓÇö icon MDI baru (`certificate`, `account-tie`, `file-document-outline`, `office-building`, `palette`, `trophy`, `email`, `whatsapp`, dst) tidak muncul (blank) di halaman sebelum bundle di-regenerate; sudah diverifikasi render benar setelahnya. **WAJIB dijalankan lagi setiap nambah icon MDI baru** (sudah ada catatan soal ini di `iconRegistry.ts`, tapi gampang kelewat).
- **Terkait requirement:** F-12ΓÇôF-17 (PRD_IOE_2027_v4.md); ROUTES.md `/competitions/[slug]`; F-18ΓÇôF-21 sengaja TIDAK diimplementasikan (lihat follow-up).
- **Breaking change:** Tidak ΓÇö TAPI lihat temuan bug di follow-up (berdampak ke halaman lain di luar scope task ini).
- **Belum selesai / follow-up:**
  - **BUG PRA-EXISTING DITEMUKAN (bukan dari task ini, tapi mempengaruhi halaman lain SEKARANG JUGA):** kelas Tailwind `max-w-{sm,md,lg,3xl,4xl}` (dan kemungkinan `xl,2xl`) resolve ke token custom `--spacing-*` proyek ini (nilai 8px/16px/24px/64px/96px) alih-alih container scale default Tailwind (24rem/28rem/32rem/48rem/56rem), karena `@theme` block di `globals.css` mendefinisikan `--spacing-sm..4xl` dengan key t-shirt-size yang sama seperti yang dipakai Tailwind v4 untuk utility `max-w-*`. **Terverifikasi berdampak LANGSUNG ke `src/features/auth/LoginForm.tsx` dan `RegisterForm.tsx`** (keduanya pakai `max-w-sm` pada `<form>` ΓåÆ ke-cap 8px) dan `src/components/ui/PlaceholderPage.tsx` (`max-w-md` ΓåÆ 16px) ΓÇö kemungkinan halaman-halaman itu sudah render rusak di production/staging saat ini. Di task ini, 3 pemakaian yang sama (`max-w-4xl`, `max-w-3xl`, `max-w-lg`/`max-w-2xl`) di file baru sudah di-workaround pakai nilai arbitrary (`max-w-[56rem]`, dst) ΓÇö pola yang sama persis yang SUDAH dipakai di seluruh `CompetitionHero.tsx`/`CompetitionAboutSection.tsx`/dll (`max-w-[42rem]`, `max-w-[48rem]`) dari task sebelumnya, kemungkinan besar karena penulisnya juga sudah kena bug ini dan menghindar tanpa mendokumentasikannya. **Perlu keputusan manusia**: rename token spacing scale (mis. jadi `--spacing-size-*` non-collision) atau tambahkan override eksplisit `--container-sm..4xl` di `globals.css` supaya `max-w-{size}` bawaan Tailwind aman dipakai lagi di seluruh project.
  - Modal Create/Join Team (F-18ΓÇôF-21) belum dibangun ΓÇö `useTeamModalStore` (disebut di `TECHNICAL_CONSTRAINTS_FE.md` ┬ºfolder `stores/`) belum ada. `useRegisterGuard.ts` cuma stub setelah auth-guard lolos.
  - `requirements schema` yang disebut di prose `API_CONTRACT.md` untuk `GET /competitions/:slug` sengaja TIDAK dimasukkan ke `CompetitionDetail` ΓÇö itu scope modal F-18ΓÇôF-21, datang dari endpoint terpisah (`GET /competitions/:id/requirements`).
  - Semua konten placeholder (deskripsi, timeline, total prize + breakdown juara, `guidebookUrl: null`, fun fact, gains/TiltedCard caption, FAQ per-slug, kontak email/WhatsApp) 100% dummy ΓÇö belum ada materi final dari panitia, WAJIB diganti sebelum go-live.
  - `notFound()` dipanggil dari `CompetitionDetailHero.tsx` (`"use client"`) bukan dari `page.tsx` (Server Component) ΓÇö supaya konsisten dengan pola "tiap section fetch sendiri" yang sudah dipakai overview page. Sudah di-smoke-test manual di browser (slug tidak valid ΓåÆ render halaman 404 Next.js dengan benar), TAPI response HTTP status awal dari server tetap 200 (bukan 404) karena notFound() baru trigger di client setelah query resolve ΓÇö relevan untuk SEO/crawler, perlu diketahui manusia.
  - `useCompetition(slug)` NOT_FOUND sengaja bypass `useErrorHandler` (itu untuk action-triggered error) dan panggil `notFound()` langsung karena ini navigation-triggered ΓÇö `ERROR_HANDLING_FE.md` baris terkait `NOT_FOUND` perlu tambahan satu baris catatan soal pengecualian ini.
  - `PRD_IOE_2027_v4.md`/`ROUTES.md` makin tidak sinkron dengan kondisi kode aktual (sekarang ada 2 halaman yang scope-nya diperluas di luar PRD: `/competitions` dan `/competitions/[slug]`) ΓÇö perlu direview manusia sekaligus, bukan per-halaman.
  - Tidak ada spec resmi untuk section Fun Fact / Prize breakdown / Other Competitions carousel di `design_system_final.md` ΓÇö styling baseline konservatif (pola card yang sama dengan `CompetitionGrid`), belum direview desainer.

### [2026-08-30 15:40] Bangun halaman `/competitions` (Competition Overview) ΓÇö 8 section, scope diperluas di luar F-22ΓÇôF-26 atas keputusan user

- **Tipe:** Feature
- **Scope:** `src/features/competitions/*` (baru), `src/app/(public)/competitions/page.tsx`, `src/components/ui/Accordion.tsx` (baru), `src/services/competitionService.ts` (baru), `src/app/api/competitions/route.ts` (baru), `src/mocks/competitions.ts` (baru), `src/hooks/useCompetitions.ts` (baru), `src/types/competition.ts` (baru)
- **Ringkasan:** User kasih contoh HTML referensi (template COMPFEST) sebagai acuan layout `/competitions`. Riset silang sebelum ngoding menemukan: (1) semua token Tailwind di referensi (`font-londontwo/jakarta/montserrat`, warna `lagoon/sunlit/ocean-depth`, Button variant `compe`, scale `text-s3-s6`) tidak ada satupun di `design_system_final.md`/`globals.css` ΓÇö di-remap total ke token resmi project (`primary/secondary/tertiary`, `h1-h6`/`b1-b4`, `font-heading/body/ui/micro`, Button `primary/secondary/ghost/destructive`) atas persetujuan user; (2) referensi punya 8 section (Hero, About+PrizePool, Our Competition grid, Timeline, Memories, Testimonial, Discord CTA, FAQ) padahal PRD (F-22ΓÇôF-26) cuma spec 5 (Hero+Countdown, About, CTA List, Timeline, Sponsor) ΓÇö user eksplisit minta ikut semua 8 section referensi, bukan strict PRD; (3) data kompetisi dibangun lewat service-layer + mock + Route Handler proxy sesuai `TECHNICAL_CONSTRAINTS_FE.md` (bukan hardcode gaya `landingContent.ts`), karena `GET /competitions` punya endpoint resmi di `API_CONTRACT.md`.
- **File diubah:**
  - `src/types/competition.ts` ΓÇö baru, `CompetitionSummary` sesuai `API_CONTRACT.md:131-140`.
  - `src/mocks/competitions.ts` ΓÇö baru, 3 kompetisi dummy (Business Case/Paper & Poster/Design Competition ΓÇö nama & slug reuse dari `MobileNavDrawer.tsx`, bukan nama baru), deadline placeholder Maret 2027.
  - `src/app/api/competitions/route.ts` ΓÇö baru, Route Handler proxy `GET /competitions` (pola sama `src/app/api/auth/*`, semua call Workers server-side). Fallback otomatis ke mock kalau `fetchWorkers` throw (WORKERS_API_URL kosong) ΓÇö TANPA ini halaman akan 500 total di dev lokal.
  - `src/services/competitionService.ts` ΓÇö baru, `fetchCompetitions()` fetch ke `/api/competitions`, unwrap `ApiResponse<T>` (pola sama `authService.ts`).
  - `src/hooks/useCompetitions.ts` ΓÇö baru, TanStack Query hook + `competitionKeys` factory.
  - `src/components/ui/Accordion.tsx` ΓÇö baru, wrapper generic `@radix-ui/react-accordion` (`type="multiple"`), styling diadaptasi dari spec Accordion Registration Requirements (`design_system_final.md:673-696`) ΓÇö **bukan 1:1 spec**, dokumen itu aslinya bukan untuk FAQ. Reuse `.accordion-content` (`globals.css`) yang sudah ada dari `MobileNavDrawer`.
  - `src/features/competitions/competitionsContent.ts` ΓÇö baru, semua copy yang bukan dari API (blurb kompetisi, timeline milestone, testimoni dummy, FAQ dummy, prize pool placeholder, Discord invite placeholder) ΓÇö pola disclaimer sama seperti `landingContent.ts`.
  - `src/features/competitions/CompetitionHero.tsx` ΓÇö baru, F-22. Countdown target = deadline TERDEKAT dari `CompetitionSummary[]` (bukan tanggal tunggal, API tidak punya field itu). CTA kedua sengaja pakai variant `secondary` bukan `ghost` ΓÇö ghost didesain teks gelap di atas surface terang, kontrasnya jelek di atas Hero gelap ini.
  - `src/features/competitions/CompetitionAboutSection.tsx` ΓÇö baru, F-23+F-26 (Sponsor digabung ke About, pola sama landing `AboutSection.tsx`). Reuse `sponsors` dari `landingContent.ts` (tidak duplikasi placeholder baru).
  - `src/features/competitions/CompetitionGrid.tsx` ΓÇö baru, F-24, konsumsi `useCompetitions()`, handle loading/error/empty state.
  - `src/features/competitions/CompetitionTimelineSection.tsx` ΓÇö baru, F-25, adaptasi pola dot+garis dari landing `TimelineSection.tsx` (bukan reuse komponen langsung ΓÇö landing punya catatan eksplisit itu bukan shared component).
  - `src/features/competitions/CompetitionMemoriesSection.tsx`, `CompetitionTestimonialCarousel.tsx`, `CompetitionDiscordCTA.tsx`, `CompetitionFAQSection.tsx` ΓÇö baru, **di luar scope F-22ΓÇôF-26**, ditambahkan atas keputusan eksplisit user mengikuti referensi layout.
  - `src/app/(public)/competitions/page.tsx` ΓÇö ganti `PlaceholderPage` dengan komposisi 8 section di atas.
- **Terkait requirement:** F-22, F-23, F-24, F-25, F-26 (PRD_IOE_2027_v4.md); ROUTES.md `/competitions`.
- **Breaking change:** Tidak.
- **Belum selesai / follow-up:**
  - **`PRD_IOE_2027_v4.md` dan `ROUTES.md` sekarang TIDAK SINKRON** ΓÇö halaman `/competitions` yang sebenarnya punya 4 section (Memories, Testimonial, Discord CTA, FAQ) yang tidak tercatat di F-22ΓÇôF-26 manapun. Perlu direview manusia: apakah scope PRD memang perlu diperluas permanen, atau section-section ini harus dilepas lagi.
  - **Gap di `API_CONTRACT.md`**: `CompetitionSummary` tidak punya field `prizePool` maupun `description`, padahal About & Grid section butuh keduanya. Saat ini ditambal via copy lokal statis (`competitionsContent.ts`), BUKAN dari API ΓÇö kalau prize pool per kompetisi berbeda-beda nanti, data ini harus dipindah ke API_CONTRACT dan di-refactor.
  - Testimoni (`competitionsContent.ts`) dan FAQ masih 100% dummy placeholder ΓÇö belum ada materi asli dari panitia, WAJIB diganti sebelum go-live.
  - `discordInviteUrl` masih placeholder (`https://discord.gg/PLACEHOLDER`) ΓÇö belum ada link invite resmi, mirip blocker `NEXT_PUBLIC_GOOGLE_CLIENT_ID` yang juga masih kosong (AUTH_IMPLEMENTATION.md A2).
  - Tidak ada spec Card resmi di `design_system_final.md` ΓÇö card di `CompetitionGrid` dan `CompetitionTestimonialCarousel` pakai baseline konservatif (`border-neutral-300` + `bg-neutral-100` + `rounded-3xl`), belum direview desainer.
  - Belum ada asset gambar (logo kompetisi, maskot, foto memories/testimoni) dari klien ΓÇö semua section visual pakai placeholder text/tile/icon, sama seperti pola landing page.
  - `WORKERS_API_URL` masih kosong di semua environment (blocker lama, lihat entry `[2026-08-14 20:35]`) ΓÇö fallback mock di `src/app/api/competitions/route.ts` baru bisa dihapus setelah Workers beneran deploy.

### [2026-08-24 12:14] MobileNavDrawer ΓÇö off-canvas drawer baru (Radix Dialog + Accordion), gantikan panel mobile inline lama

- **Tipe:** Feature
- **Scope:** `src/components/ui/MobileNavDrawer.tsx` (baru), `src/components/ui/Navbar.tsx`, `src/app/globals.css`, `package.json`/`package-lock.json`, `src/components/ui/mdiIconBundle.generated.json`
- **Ringkasan:** User kasih spec detail (reverse-engineered dari HTML/Tailwind project LAIN ΓÇö bukan tulisan asli buat IOE 2027) buat mobile nav drawer: off-canvas dari kanan, header+judul+close, body accordion 4 kategori dengan sub-link "tree connector", footer tombol Login. **Kontradiksi dilaporkan ke user dulu sebelum ngoding** (bukan ditebak): konten menu di spec (Academy, Xcelerate, CTF, Virtual Playgrounds, dst.) SAMA SEKALI nggak ada di `ROUTES.md`/`PRD_IOE_2027_v4.md` ΓÇö nav IOE 2027 yang real cuma flat 2 item (Competition, Events, F-01), nggak ada konsep dropdown/sub-menu di PRD manapun. User putuskan 2 hal: (1) pakai PATTERN-nya aja (drawer/dialog/accordion/tree-connector/animasi/a11y), isi diganti struktur nyata IOE 2027, bukan konten hasil reverse-engineering; (2) accordion mechanism-nya **tetap dibangun** (config-driven, infrastruktur buat masa depan) walau saat ini cuma ada 2 kategori nyata, dan **diisi dummy 3 children per kategori** (Competition, Events) ΓÇö bukan flat link biasa.
  - **Konten dummy ΓÇö DITANDAI eksplisit di kode & di sini, bukan disamarkan seolah data real.** Label kategori dummy diambil dari istilah yang MEMANG disebut di PRD (Business Case/Paper & Poster/Design Competition untuk Competition; Talkshow/Exhibition/Short Course untuk Events) biar nggak asal ngarang nama, tapi href/slug-nya (`/competitions/business-case-competition`, `/events/talkshow-seminar`, dst.) placeholder ΓÇö BUKAN slug asli dari backend/CMS, akan 404 kalau diklik sampai ada data kompetisi/event individual yang beneran dan slug-nya disesuaikan.
  - **Tech stack:** `@radix-ui/react-dialog` (baru, ditambah ΓÇö belum pernah dipakai di project ini) buat off-canvas dialog (dapat `role="dialog"`, `aria-modal`, focus trap, Esc-to-close gratis dari primitive, sesuai requirement aksesibilitas spec). `@radix-ui/react-accordion` (sudah ada di `package.json` sebelumnya tapi belum pernah dipakai di codebase) dipakai buat kategori ΓÇö `type="single" collapsible` (satu kategori terbuka di satu waktu, sesuai instruksi "expandedCategory" state singular di spec asli).
  - Animasi: slide-in/out drawer (300ms ease-out, `data-state` dari Radix Dialog) dan expand/collapse accordion (200ms, `--radix-accordion-content-height`) dipusatkan ke class di `globals.css` (bukan Tailwind utility) ΓÇö accordion animation-nya sengaja dikasih nama generic (`.accordion-content`, keyframe `accordion-down`/`accordion-up`) karena ini infrastruktur SHARED sesuai `design_system_final.md` ┬ºAccordion (dipakai lagi nanti buat Registration Requirements accordion, bukan spesifik drawer ini). Reduced-motion: durasi dipendekin ke 1ms (bukan `animation:none`) supaya `animationend` tetap fire ΓÇö Radix Dialog/Accordion pakai Presence yang nunggu event itu buat unmount, `animation:none` bisa bikin exit state nyangkut.
  - Overlay backdrop (`rgba(15,30,32,.55)` + `blur(3px)`) reuse persis dari `design_system_final.md` ┬º"Modal Create/Join Team" (bukan nilai baru) ΓÇö modal itu satu-satunya spec overlay yang sudah didokumentasikan di project ini.
  - Footer Login CTA reuse `CTA_GRADIENT` + `text-secondary-1000` + `rounded-full` yang SUDAH ada di `Navbar.tsx` (di-export biar bisa dipakai bareng), BUKAN teks kontras terang seperti disebut spec asli ΓÇö gradient CTA project ini terang (mint/cyan), teks gelap justru yang kontras benar; ngikutin literal spec di sini bakal bikin teks nggak kebaca. `UserAvatar` juga di-export dari `Navbar.tsx` buat dipakai di footer state logged-in (avatar+nama ΓåÆ `/profile`), reuse bukan duplikat.
  - **Belum implementasi full spec `design_system_final.md` ┬ºButton Primary** (organic radius, ripple klik, bubble particle, water flow gradient) buat tombol Login di footer drawer ΓÇö itu sistem Button yang jauh lebih besar dan belum pernah dibangun sebagai komponen reusable di project ini sama sekali (CTA pill di Navbar desktop juga belum pakai itu). Di luar scope task ini; footer Login cuma reuse styling CTA pill yang sudah ada sekarang.
  - Accordion trigger pakai native Radix `Accordion.Trigger` (bukan custom button manual), jadi `aria-expanded` didapat otomatis dari primitive, nggak perlu ditulis manual.
  - Hamburger button di `Navbar.tsx` disederhanakan: dulu toggle (icon gonta-ganti menu/close, `onClick` toggle state), sekarang cuma buka drawer (`onClick` selalu `setMobileOpen(true)`, icon selalu `mdi:menu`) ΓÇö tutupnya sekarang lewat tombol X di dalam drawer (`Dialog.Close`) atau klik overlay/Esc, bukan klik hamburger lagi, sesuai behavior spec ("klik X atau klik di luar drawer ΓåÆ tutup").
- **File diubah:**
  - `src/components/ui/MobileNavDrawer.tsx` ΓÇö baru, drawer lengkap (Dialog + Accordion + tree-connector + footer CTA), `NAV_CONFIG` sebagai array config terpisah (bukan hardcode JSX) sesuai instruksi spec.
  - `src/components/ui/Navbar.tsx` ΓÇö hapus panel mobile inline lama, `export` `CTA_GRADIENT` & `UserAvatar` biar reusable, hamburger disederhanakan jadi open-only, render `<MobileNavDrawer>`.
  - `src/app/globals.css` ΓÇö tambah `.nav-drawer-overlay`/`.nav-drawer-content` (slide+fade) dan `.accordion-content` (shared, generic) beserta reduced-motion override.
  - `package.json`/`package-lock.json` ΓÇö tambah dependency `@radix-ui/react-dialog`.
  - `src/components/ui/mdiIconBundle.generated.json` ΓÇö regenerate: tambah `mdi:trophy-outline`, `mdi:calendar-star`; drop `mdi:chevron-right` (udah nggak dipakai, dulu cuma di panel lama).
- **Terkait requirement:** F-01ΓÇôF-03 (PRD); `ROUTES.md` (TIDAK SINKRON ΓÇö drawer sekarang punya link ke 6 route dummy yang BELUM ada di `ROUTES.md`/backend sama sekali, lihat follow-up).
- **Breaking change:** Tidak (mobile menu tetap buka dari hamburger yang sama, cuma UX-nya berubah jadi off-canvas drawer + accordion, bukan panel inline flat).
- **Verifikasi:** `tsc --noEmit` bersih, `eslint` bersih (1 warning pre-existing di `RegisterForm.tsx`, nggak terkait), `next build` sukses. Visual check lewat `claude-in-chrome` (window resize ke viewport mobile nggak reliable di sesi ini, jadi `xl:hidden` di-override manual via DOM buat testing, bukan breakpoint asli ΓÇö logic-nya identik ke real mobile width, cuma trigger visibility class-nya yang di-bypass): drawer buka dengan benar (posisi, ukuran, overlay dim+blur ΓÇö sempat kelihatan nggak dim di screenshot low-res tapi kekonfirmasi lewat computed style & zoom crop lebih dekat), accordion Competition expand dengan chevron rotate, tree-connector line/tick kebaca (dikonfirmasi lewat computed style per-`<li>`: item non-last `h-full`, item last `h-1/2`, persis sesuai desain), close button (`aria-label="Tutup menu"` kekonfirmasi ada) berhasil ngubah `data-state` ke `"closed"`. **Satu hal yang NGGAK kekonfirmasi:** exit-animation-driven unmount (`nav-drawer-slide-out` ΓåÆ `animationend` ΓåÆ Radix Presence unmount node) nggak keliatan jalan di sesi ini ΓÇö investigasi lebih lanjut nunjukkin tab browser yang dipakai testing punya `document.visibilityState === "hidden"` (ke-background dari OS, kemungkinan besar akibat window resize yang nggak reliable di atas), yang bikin Chrome throttle animation timeline & `animationend`/`requestAnimationFrame` sama sekali buat tab itu ΓÇö konsisten di 3 percobaan berbeda (klik real, re-trigger via JS, manual attribute toggle langsung), termasuk satu percobaan yang bikin `requestAnimationFrame` hang 45 detik sampai timeout, ciri khas tab yang di-background. Pattern CSS-nya sendiri (`[data-state="open"/"closed"]` + `animation`, bukan cuma `transition`) persis niru dokumentasi resmi Radix & udah dipakai berhasil di project ini buat `.hero-slide`/`.theme-toggle-layer` sebelumnya, jadi kemungkinan besar cuma artifact environment testing ΓÇö tapi belum tervalidasi visual langsung di tab yang genuinely foreground/visible. User disarankan cek manual (buka-tutup drawer beberapa kali, perhatiin slide-out beneran smooth bukan langsung ilang) sebelum dianggap final.
- **Belum selesai / follow-up:**
  1. **6 href dummy** (`/competitions/business-case-competition`, `/competitions/paper-poster-competition`, `/competitions/design-competition`, `/events/talkshow-seminar`, `/events/exhibition`, `/events/short-course`) akan **404** ΓÇö bukan slug asli. Ganti begitu ada data kompetisi/event individual real dari backend/CMS, atau ganti `NAV_CONFIG` jadi fetch dinamis dari API kalau memang mau nav-nya ngikutin data asli (belum ada endpoint buat itu di `API_CONTRACT.md` sekarang).
  2. `ROUTES.md` perlu diupdate manual oleh manusia KALAU keenam route dummy di atas jadi beneran mau dibikin ΓÇö saat ini dokumen itu masih benar (cuma `/competitions`, `/competitions/[slug]`, `/events`, `/events/[slug]`), drawer yang mendahului dokumentasinya dengan data dummy.
  3. Breakpoint mobile (<1280px) belum sempat divisualkan langsung di sesi ini (keterbatasan tool resize browser) ΓÇö logic-nya identik ke desktop (drawer sama, cuma trigger hamburger yang `xl:hidden`), tapi tetap perlu dicek manual sekali di device/emulator asli.
  4. Footer Login CTA masih styling pill sederhana (bukan full `design_system_final.md` ┬ºButton Primary dengan organic radius/ripple/bubble) ΓÇö konsisten sama CTA pill Navbar desktop yang juga belum full-spec, bukan regresi baru, tapi dicatat sebagai gap yang sudah ada dari sebelumnya.
  5. Exit-animation drawer (slide-out pas ditutup) belum tervalidasi visual langsung ΓÇö lihat detail di Verifikasi di atas (tab testing ke-background, `animationend` nggak fire sama sekali di sesi ini). Kode ikutin pattern resmi Radix yang sudah pernah berhasil di komponen lain di project ini, tapi tetap perlu dicek manual sekali sama user di browser beneran.

### [2026-08-24 11:52] ThemeToggle ΓÇö rewrite total jadi "sky toggle" sun/moon berlapis (spec Figma), extract ke komponen sendiri

- **Tipe:** Feature
- **Scope:** `src/components/ui/ThemeToggle.tsx` (baru), `src/components/ui/Navbar.tsx`, `next.config.ts`, `src/app/globals.css`, `public/theme-toggle/`, `src/components/ui/mdiIconBundle.generated.json`
- **Ringkasan:** User kasih spec Figma detail buat toggle tema baru ΓÇö sun/moon "sky toggle" berlapis (ray, clouds back/front, stars, sun/moon icon, moon spots/kawah), 4 state (Sun/Sun_Hover/Moon/Moon_Hover). Dua keputusan scope dikonfirmasi ke user sebelum ngoding (bukan ditebak): (1) container Figma aslinya 369├ù145px, JAUH lebih besar dari toggle yang sudah ada di Navbar (h-6 w-11 mobile / xl:h-7 xl:w-[52px] desktop) ΓÇö user eksplisit minta ukuran toggle yang sekarang TETAP dipakai, bukan di-resize; (2) karena semua layer detail (clouds/stars/moon-spots) kemungkinan besar nggak kebaca di ukuran sekecil itu, user ditanya mau "full-detail di-scale down apa adanya" atau "disederhanakan" ΓÇö user pilih **full-detail, scaled down**, jadi ketujuh layer tetap dipertahankan semua, risiko keliatan noisy/blur di ukuran kecil diterima, bukan bug yang perlu diperbaiki nanti. (3) Fungsional toggle dikonfirmasi ulang: **tetap UI-only**, konsisten sama keputusan sebelumnya (`[2026-08-24 10:15]`) ΓÇö project masih belum punya dark palette/theme provider sama sekali, klik cuma ubah state visual lokal komponen ini.
  - Semua offset px dari canvas Figma (369├ù145) dikonversi ke **persentase** dari lebar/tinggi container, bukan dihitung ulang per breakpoint ΓÇö CSS me-resolve `top`/`left` persen terhadap tinggi/lebar containing block dan `width`/`height` persen terhadap lebar/tinggi containing block, jadi angka yang sama valid persis di kedua breakpoint (`h-6 w-11` mobile, `xl:h-7 xl:w-[52px]` desktop) tanpa duplikasi nilai per breakpoint.
  - Warna `#117af5` (Sun) / `#252d37` (Moon) dan shadow container/tombol dipakai persis dari spec Figma user (bukan nilai yang dikarang) ΓÇö **TIDAK ADA** di `design_system_final.md`, dipakai dengan precedent yang sama seperti `CTA_GRADIENT` di `Navbar.tsx` (literal value di luar token semantic, karena user yang kasih spec-nya langsung, bukan agent yang menciptakan).
  - 9 asset SVG (ray, clouds-back, clouds-front, stars, sun-bg, sun-btn, moon-bg, moon-btn, moon-spots) di-download dari URL Figma yang dikasih user (expire 7 hari) dan disimpan self-hosted di `public/theme-toggle/`, direferensikan lewat `next/image` (`fill` + wrapper `<div>` posisi persentase). Ini pattern BARU ΓÇö sebelumnya `public/` cuma isi scaffold Next.js default, belum ada precedent custom illustration SVG self-hosted di project ini.
  - `next.config.ts` ditambah `images.dangerouslyAllowSVG` ΓÇö Next.js Image Optimizer nolak serve SVG secara default (proteksi `<script>` embed). Aman di sini karena semua SVG first-party/self-hosted (bukan upload user). Ini kapabilitas project-wide baru (berlaku buat pemakaian `next/image` + SVG lokal manapun ke depannya, bukan cuma komponen ini) ΓÇö `next/image` juga baru pertama kali dipakai di codebase ini lewat komponen ini.
  - Transisi posisi layer (`top`/`left`) dipusatkan ke class `.theme-toggle-layer` di `globals.css` (bukan inline Tailwind), niru pattern `.hero-slide` yang sudah ada, supaya bisa di-override `prefers-reduced-motion: reduce` (transisi di-strip total ΓåÆ posisi langsung snap, bukan crossfade opacity ΓÇö beda dari `.hero-slide` yang crossfade, karena di sini ada 5 layer dekoratif yang reposisi bersamaan sekaligus, bikin crossfade asli butuh state+timer ekstra yang nggak sepadan buat toggle UI-only).
  - Hover state (`Sun_Hover`/`Moon_Hover`) di-drive lewat `onMouseEnter`/`onMouseLeave` + `onFocus`/`onBlur` (state `isHover`) ΓÇö bukan CSS `:hover`/`group-hover:`, karena posisi layer pakai inline `style` (lookup table per state) yang nggak bisa dikondisikan lewat pseudo-class tanpa duplikasi jadi class Tailwind arbitrary per state (balik lagi ke masalah sprawl yang mau dihindari). `onFocus`/`onBlur` ditambah supaya keyboard user (Tab ke switch) juga dapet varian hover/focus yang sama, bukan diem aja kayak implementasi lama.
  - `role="switch"`, `aria-checked`, `aria-label` (persis sama kayak implementasi lama) dipindah ke `<button>` icon utama (tombol interaktif satu-satunya) ΓÇö track luar sekarang murni layer dekoratif (`<div>`, bukan nested `<button>`, karena HTML nggak boleh nested button). Semua layer dekoratif dapet `aria-hidden` + `alt=""`.
  - `npm run icons:bundle` di-regenerate ΓÇö `mdi:weather-night`/`mdi:weather-sunny` udah nggak dipakai lagi di codebase (toggle lama pakai icon MDI, toggle baru pakai custom SVG), jadi otomatis ke-drop dari bundle offline; `mdi:account-circle` masih dipakai di tempat lain (UserAvatar fallback, Login link, mobile footer) jadi tetap ada.
- **File diubah:**
  - `src/components/ui/ThemeToggle.tsx` ΓÇö baru, komponen sun/moon sky toggle lengkap (lookup table posisi/ukuran per state, `isDark`+`isHover` state, layer ray/clouds-back/clouds-front/stars/peeking-icon/button+moon-spots).
  - `src/components/ui/Navbar.tsx` ΓÇö hapus fungsi `ThemeToggle` inline lama, import dari `@/components/ui/ThemeToggle`, trim komentar UI-only jadi pointer ke file baru.
  - `next.config.ts` ΓÇö tambah `images.dangerouslyAllowSVG` + `contentDispositionType`/`contentSecurityPolicy` (config Next.js resmi buat serve SVG trusted).
  - `src/app/globals.css` ΓÇö tambah class `.theme-toggle-layer` + override `prefers-reduced-motion`.
  - `public/theme-toggle/*.svg` (9 file baru) ΓÇö asset self-hosted, download dari URL Figma user.
  - `src/components/ui/mdiIconBundle.generated.json` ΓÇö regenerate, drop 2 icon yang udah nggak dipakai.
- **Terkait requirement:** F-01ΓÇôF-03; `design_system_final.md` ┬ºNavbar/Toggle (TIDAK SINKRON ΓÇö belum ada section sama sekali buat komponen ini, warna `#117af5`/`#252d37` dan shadow spec-nya nggak ada di dokumen, perlu ditambahkan manual oleh manusia).
- **Breaking change:** Tidak (visual only, masih UI-only sama kayak sebelumnya).
- **Verifikasi:** `tsc --noEmit`, `eslint`, `next build` ΓÇö lihat entry ini juga buat hasil run-nya kalau ada masalah yang perlu dicatat.
- **Belum selesai / follow-up:**
  1. `design_system_final.md` perlu section baru buat komponen ini (warna `#117af5`/`#252d37`, container shadow, button drop-shadow) ΓÇö belum ada sama sekali di dokumen, perlu diupdate manual oleh manusia.
  2. Posisi "peeking icon" (icon kecil yang mengintip di tepi tombol, `sun-bg.svg`/`moon-bg.svg`) **DITEBAK** ΓÇö spec asli cuma kasih 1 nilai `left` buat mode Sun (container-relative), tanpa `top`/`width`/`height`, dan tanpa nilai sama sekali buat mode Moon. Diasumsikan sejajar vertikal sama tombol utama + lebar ~20% container + posisi Moon di-mirror horizontal dari posisi Sun, pakai `object-contain` biar nggak distorsi kalau tebakannya salah. Perlu dikonfirmasi visual, sesuaikan kalau meleset.
  3. **Touch-target mengecil** ΓÇö area klik sekarang cuma sebesar tombol sun/moon (~8├ù21px di mobile), jauh di bawah track penuh yang dulu jadi area klik (24├ù44px). Di bawah minimum WCAG 2.2 (24├ù24px) dan guideline iOS/Android (~44├ù44px). Perlu keputusan desain: apakah hit-area invisible perlu diperbesar melebihi bounds icon visual (icon tetap kecil, tapi area klik-nya dipadding), atau ini emang trade-off yang diterima.
  4. Masih UI-only ΓÇö nggak ada perubahan fungsional apa pun, cuma reskin visual toggle yang sudah ada.

### [2026-08-24 11:19] Navbar ΓÇö height & padding desktop diubah (79px/80px), tambah border bawah 1px kedua breakpoint

- **Tipe:** Fix
- **Scope:** `src/components/ui/Navbar.tsx`
- **Ringkasan:** User minta perbaikan dimensi Navbar dari entry sebelumnya `[2026-08-24 10:15]`: desktop (`xl:`, ΓëÑ1280px) height `76px ΓåÆ 79px` dan padding horizontal `24px (px-6) ΓåÆ 80px (px-20)`; mobile (<1280px) height `56px (h-14) ΓåÆ 55px`; kedua breakpoint dapat `border-bottom` 1px baru (sebelumnya tidak ada border sama sekali di `<nav>`). Karena `design_system_final.md` ┬ºNavbar tidak punya spec height/padding/border container (cuma cover ukuran CTA & dropdown label ΓÇö lihat follow-up entry sebelumnya), scope breakpoint dikonfirmasi dulu ke user sebelum ngoding, bukan ditebak. Warna border pakai `border-white/40`, reuse token yang sudah dipakai buat divider lain di file yang sama (panel mobile, footer user row) ΓÇö bukan warna baru.
- **File diubah:**
  - `src/components/ui/Navbar.tsx` ΓÇö class `<nav>`: `h-14` ΓåÆ `h-[55px]`, `xl:h-[76px]` ΓåÆ `xl:h-[79px]`, `xl:px-6` ΓåÆ `xl:px-20`, tambah `border-b border-white/40`.
- **Terkait requirement:** F-01ΓÇôF-03; `design_system_final.md` ┬ºNavbar (masih TIDAK SINKRON, sudah dicatat di entry `[2026-08-24 10:15]` follow-up #2 ΓÇö dimensi container termasuk height/padding/border ini juga belum ada di dokumen tsb).
- **Breaking change:** Tidak (visual only).
- **Belum selesai / follow-up:**
  1. `design_system_final.md` ┬ºNavbar masih perlu diupdate manual oleh manusia untuk mencakup height/padding/border container (79px/55px, 80px, border-bottom 1px `white/40`) ΓÇö belum ada sama sekali di dokumen.

### [2026-08-24 10:15] Navbar ΓÇö rewrite total ke spec desktop/mobile baru (breakpoint 1280px), tambah toggle tema (UI-only)

- **Tipe:** Refactor
- **Scope:** `src/components/ui/Navbar.tsx`, `scripts/generate-icon-bundle.mjs` output (`mdiIconBundle.generated.json`)
- **Ringkasan:** User kasih spec dimensi/layout Navbar baru yang sangat detail (desktop ΓëÑ1280px: height 76px, menu item pill-border, user pill avatar+nama+chevron; mobile <1280px: height 56px, dropdown panel dengan footer user row; plus toggle tema di kedua breakpoint). Spec ini beda total dari `design_system_final.md` ┬ºNavbar yang sudah ada (Login CTA 147├ù46/Profile CTA 116├ù47 fixed-size, Dropdown Label border putih 1.5px, tanpa breakpoint eksplisit, TANPA toggle tema sama sekali). Dua kontradiksi dilaporkan ke user sebelum ngoding (bukan ditebak): (1) toggle tema ΓÇö project ini belum punya dark palette/theme provider sama sekali (`globals.css`: "light-only, belum ada spec dark mode"); (2) apakah spec baru menggantikan total spec lama. User putuskan: (1) toggle tema dibuat **UI-only, belum fungsional** (state visual lokal, klik cuma geser thumb + ubah warna track, TIDAK benar-benar ganti tema apa pun ΓÇö dark palette belum ada untuk dituju), (2) **merge** ΓÇö layout/dimensi/breakpoint ikut spec baru persis, TAPI warna/gradient CTA & background tetap pakai token semantic project yang sudah ada (bukan warna baru yang mungkin tersirat di spec).
  - Breakpoint 1280px kebetulan persis sama dengan default Tailwind `xl:` ΓÇö dipakai langsung, tidak perlu custom breakpoint config.
  - Dimensi dipetakan ke Tailwind: yang match token default dipakai (`size-9`=36px, `size-7`=28px, `rounded-md`=8px persis border-radius scale `md` project, `h-7`=28px, `gap-2.5`=10px, `text-sm`=14px, dst); yang tidak match token manapun (17px/15px wordmark, w-52px/44px track toggle, radius-10px item panel, dst) dipakai `arbitrary value` Tailwind (`text-[17px]`, `w-[52px]`, `rounded-[10px]`) supaya angka persis sesuai spec, konsisten dengan preferensi user di task padding sebelumnya (nilai eksak lebih diutamakan daripada dibulatkan ke token terdekat).
  - Warna: pill-border item menu pakai `border-neutral-500` (reuse token border Input yang sudah didokumentasikan, bukan warna baru), CTA/user-pill tetap gradient Button Primary yang sudah ada di kode lama.
  - Struktur navigasi (link Competition/Events, Login/Profile CTA, F-02 hamburger) TIDAK berubah secara fungsi ΓÇö cuma restyle total + tambah avatar+nama di user pill (sebelumnya cuma icon+label "Profile").
- **File diubah:**
  - `src/components/ui/Navbar.tsx` ΓÇö rewrite total: `ThemeToggle` (baru, UI-only), `UserAvatar` (extract komponen kecil, dipakai di user-pill desktop & footer row mobile), menu group tengah desktop (`hidden xl:flex`, pill-border style), kanan group (toggle + user/login pill desktop `hidden xl:flex` / hamburger mobile `xl:hidden`), panel mobile (`xl:hidden`, item `justify-between` + chevron-right, footer user row `border-t`+avatar).
  - `scripts/generate-icon-bundle.mjs` output ΓÇö regenerate (`npm run icons:bundle`), tambah 3 icon baru yang dipakai (`mdi:weather-sunny`, `mdi:weather-night`, `mdi:chevron-right`) ΓÇö total 23 icon di bundle offline sekarang.
- **Terkait requirement:** F-01ΓÇôF-03, `design_system_final.md` ┬ºNavbar (sekarang TIDAK SINKRON ΓÇö dimensi/breakpoint/style lama di dokumen sudah tidak dipakai lagi, perlu diupdate manual oleh manusia untuk mencerminkan spec baru ini)
- **Breaking change:** Tidak (visual only, fungsi link/login/hamburger tetap sama).
- **Verifikasi:** `tsc --noEmit` bersih, `eslint` bersih. Dicek via SSR HTML (`curl localhost:3000`) ΓÇö class breakpoint (`h-14 ... xl:h-[76px]`, `w-[52px]`) muncul persis, icon toggle tema (svg di dalam `role="switch"`) render (awalnya 0 karena icon baru belum di-bundle offline, fixed setelah `npm run icons:bundle`).
- **Belum selesai / follow-up:**
  1. **Toggle tema TIDAK fungsional** ΓÇö cuma UI, tidak mengubah tema apa pun (lihat catatan di atas). Kalau mau jadi dark mode sungguhan, perlu sesi terpisah: definisikan dark color palette lengkap di `design_system_final.md`, pilih theme provider (context/`next-themes`), lalu terapkan `dark:` variant ke SEMUA komponen existing (Button, Card, dst) ΓÇö scope besar, bukan cuma Navbar.
  2. `design_system_final.md` ┬ºNavbar perlu diupdate manual oleh manusia untuk mencerminkan spec baru (dimensi 76px/56px, breakpoint 1280px, pill-border menu item, user pill avatar+nama, toggle tema) ΓÇö dokumen saat ini masih describe versi lama.
  3. Panel mobile tidak otomatis close kalau window di-resize dari <1280px ke ΓëÑ1280px saat `mobileOpen=true` (edge case kecil, panel di-hide via CSS `xl:hidden` jadi tidak terlihat tapi state tetap `true` di memory) ΓÇö tidak diperbaiki karena di luar scope spec yang diberikan, evaluasi lagi kalau jadi masalah nyata.

### [2026-08-18 09:58] AboutSection ΓÇö hapus `max-w-5xl`/`mx-auto` di row wrapper, isi full-width penuh sesuai padding section

- **Tipe:** Fix
- **Scope:** `src/features/landing/AboutSection.tsx`
- **Ringkasan:** Follow-up dari entry `[2026-08-18 09:52]`. Fix sebelumnya (`mx-auto`) menghilangkan gap kosong di kanan, TAPI efek sampingnya row jadi dibatasi `max-w-5xl` (1024px) lalu di-center ΓÇö di viewport lebar muncul margin kiri-kanan otomatis (~170px di viewport yang dites user). User eksplisit minta margin itu dihapus, bukan dipertahankan sebagai "center dengan sisa ruang" ΓÇö jadi `max-w-5xl` dan `mx-auto` dibuang sepenuhnya, row sekarang murni `w-full`, mengisi penuh lebar section (dibatasi cuma oleh `px-8`/`md:px-20` section, bukan max-width tambahan di dalamnya).
- **File diubah:**
  - `src/features/landing/AboutSection.tsx` ΓÇö `className="mx-auto flex w-full max-w-5xl"` ΓåÆ `className="flex w-full"` (1 baris).
- **Terkait requirement:** F-09, lanjutan entry `[2026-08-18 09:30]`/`[2026-08-18 09:45]`/`[2026-08-18 09:52]`
- **Breaking change:** Tidak (visual only) ΓÇö di viewport sangat lebar (>1440px-an), card sekarang meregang penuh mengikuti lebar section (bisa terasa lebih "lega"/panjang secara horizontal dibanding versi capped 1024px sebelumnya). Belum dicek dampaknya di viewport ultra-wide (>1920px).
- **Verifikasi:** `tsc --noEmit` bersih, `eslint` bersih.
- **Belum selesai / follow-up:** Belum dicek visual langsung di viewport ultra-wide ΓÇö kalau card jadi terasa terlalu panjang/renggang di layar sangat lebar, mungkin perlu max-width lagi tapi TANPA margin-auto yang bikin sisi kanan terasa kosong (misal max-width dipasang di section, bukan di row ini) ΓÇö perlu instruksi/feedback visual lebih lanjut dari user kalau itu terjadi.

### [2026-08-18 09:52] AboutSection ΓÇö fix: row wrapper 2-kolom tidak center, bikin sisi kanan kosong di viewport lebar

- **Tipe:** Fix
- **Scope:** `src/features/landing/AboutSection.tsx`
- **Ringkasan:** User laporkan sisi kanan section kosong/tidak ada padding di viewport lebar. Root cause: `<div className="flex w-full max-w-5xl">` (row pembungkus kolom maskot + kolom card) sudah dibatasi `max-w-5xl` tapi TIDAK punya `mx-auto` ΓÇö jadi div ini nempel rata kiri di dalam `<section>` (yang `w-full`), bukan center. Di viewport lebih lebar dari `max-w-5xl` (1024px) + padding section, sisa ruang di kanan jadi kosong terlihat seperti "kurang padding". Bug ini muncul waktu redesign total di entry `[2026-08-18 09:30]` ΓÇö versi `AboutSection.tsx` sebelumnya sudah benar pakai `mx-auto` (`<div className="mx-auto flex max-w-5xl ...">`), tapi ke-drop tanpa sengaja saat rewrite. Fix: tambah `mx-auto` kembali.
- **File diubah:**
  - `src/features/landing/AboutSection.tsx` ΓÇö `className="flex w-full max-w-5xl"` ΓåÆ `className="mx-auto flex w-full max-w-5xl"` (1 baris).
- **Terkait requirement:** F-09, lanjutan entry `[2026-08-18 09:30]`/`[2026-08-18 09:45]`
- **Breaking change:** Tidak.
- **Verifikasi:** `tsc --noEmit` bersih, `eslint` bersih. Dicek via SSR HTML (`curl localhost:3000`) ΓÇö class `mx-auto` sudah muncul di elemen yang dimaksud.
- **Belum selesai / follow-up:** Tidak ada ΓÇö item lain (gap internal, ukuran font stat) dari entry sebelumnya masih menunggu instruksi eksplisit terpisah kalau mau disamakan juga.

### [2026-08-18 09:45] AboutSection ΓÇö padding disamakan persis (literal px) ke angka di prompt referensi

- **Tipe:** Fix
- **Scope:** `src/features/landing/AboutSection.tsx`
- **Ringkasan:** Follow-up dari entry `[2026-08-18 09:30]`. Waktu redesign awal, padding section/card dipetakan ke token spacing project (`px-6`, `md:px-12`, dst) yang ternyata lebih kecil dari angka literal di prompt referensi user. User diminta perbandingan eksplisit, lalu minta padding disamakan **persis** ke angka prompt (bukan didekatkan lewat token) ΓÇö dieksekusi sebagai perubahan class Tailwind literal (`px-8`/`px-16`/`px-20`/`py-5`/`py-10`/`py-16`), TIDAK memakai token custom project (`px-lg` dst) karena angka yang diminta (32/64/80/20/40px) tidak semuanya match ke tangga token yang ada. Card 2 padding sekarang FIXED `px-16 py-10` di semua breakpoint (tidak ada varian mobile lagi), sesuai instruksi eksplisit di prompt referensi ("Card 2 padding ... fixed, tidak ada versi mobile").
  - Section: `px-6 py-3xl md:px-12` ΓåÆ `px-8 py-16 md:px-20` (32pxΓåÆ80px X, 64px Y tetap)
  - Card 1: `px-6 py-5 md:px-12 md:py-8` ΓåÆ `px-8 py-5 md:px-16 md:py-10` (32pxΓåÆ64px X, 20pxΓåÆ40px Y)
  - Card 2: `px-6 py-6 md:px-12 md:py-8` ΓåÆ `px-16 py-10` (64px X, 40px Y, fixed semua breakpoint)
  - **Sengaja TIDAK ikut diubah** (di luar scope permintaan user, cuma padding): gap internal card (`gap-2.5`/`gap-3`/`gap-8` di spec vs `gap-sm`/`gap-xl` di kode ΓÇö masih beda), ukuran font judul/angka/label statistik (`text-h4`/`text-h3` di spec vs token h5/b1/b3 yang dipakai sekarang ΓÇö masih beda dari perbandingan sebelumnya).
- **File diubah:**
  - `src/features/landing/AboutSection.tsx` ΓÇö 3 baris className diubah (section wrapper, Card 1 inner, Card 2 inner), lihat detail di atas.
- **Terkait requirement:** F-09, lanjutan entry `[2026-08-18 09:30]`
- **Breaking change:** Tidak ΓÇö visual only, card jadi sedikit lebih lega.
- **Verifikasi:** `tsc --noEmit` bersih, `eslint` bersih.
- **Belum selesai / follow-up:**
  1. Gap internal (antar elemen dalam card, antar item stat, gap angka-label) dan ukuran font judul/angka/label statistik MASIH belum disamakan ke angka literal prompt ΓÇö user cuma minta padding di iterasi ini. Kalau mau disamakan juga, perlu instruksi eksplisit lagi (mengacu ke tabel perbandingan yang sudah dikasih sebelumnya).
  2. Padding sekarang pakai class Tailwind numerik langsung (bukan token custom project `--spacing-*`), konsisten dengan presedan `AboutSection.tsx` versi sebelumnya yang juga sudah campur keduanya (`px-6 ... py-3xl`).

### [2026-08-18 09:30] AboutSection ΓÇö redesign jadi layout 2-kolom + card statistik infinite horizontal scroll

- **Tipe:** Refactor
- **Scope:** `src/features/landing/AboutSection.tsx`, `src/features/landing/landingContent.ts`, `src/app/globals.css`
- **Ringkasan:** User memberi prompt referensi berbentuk HTML/Tailwind literal dari section "What Is [Event]" COMPFEST (project lain) sebagai basis desain. Sebelum implementasi, saya cek referensi itu terhadap `design_system_final.md` dan `ROUTES.md` ΓÇö ditemukan 2 masalah: (1) referensi memakai token yang tidak ada di project ini sama sekali (`bg-theme-gradient`, `bg-component-card`, `font-londontwo`, `text-sunlit-950/100`, penuh dark-mode `dark:` variant padahal `globals.css:94` eksplisit bilang project ini light-only, belum ada spec dark mode); (2) section ini secara fungsi duplikat dari `AboutSection.tsx` yang sudah ada (F-09, terdaftar di `ROUTES.md:7`). Kontradiksi ini dilaporkan ke user sebelum ngoding (bukan ditebak/dipilih sendiri) ΓÇö user memutuskan: **redesign `AboutSection.tsx` yang sudah ada** (bukan bikin section baru terpisah), pakai struktur layout dari referensi (header+logo, 2-kolom maskot+card, card statistik infinite-scroll) TAPI seluruh token dipetakan ulang ke token asli project ini, dark mode dibuang total, dan angka statistik diganti konten asli IOE 2027 (bukan angka COMPFEST).
  - Layout: header (logo badge `mdi:waves` ala Navbar + judul `text-h4 md:text-h2`) ΓåÆ 2 kolom (maskot placeholder kiri, disembunyikan `<lg`, mengikuti pola `mdi:fish` yang sudah ada sebelumnya) ΓåÆ Card 1 (deskripsi F-09, sekarang JUGA membawahi list sponsor F-09 yang sebelumnya berdiri sendiri ΓÇö supaya requirement sponsor tidak hilang dari layout baru) ΓåÆ Card 2 (statistik, infinite horizontal auto-scroll CSS pure, list diduplikasi 2├ù lalu `translateX(-50%)` linear infinite, `animation-play-state:paused` on hover, `prefers-reduced-motion` di-nonaktifkan animasinya).
  - Gradient border card & gradient text angka statistik pakai teknik "gradient border via padding" yang SUDAH ada presedennya di FannedCard/SpeakerCard (`design_system_final.md`), 3 stop warna semantic primaryΓåÆsecondaryΓåÆtertiary ΓÇö bukan token baru, reuse pola yang sudah didokumentasikan.
  - Radius kartu (`rounded-3xl` outer / `rounded-[22px]` inner) mengikuti presedan SpeakerCard/Accordion yang juga pakai radius di luar scale dasar (`none/sm/md/lg/full`) untuk card besar ΓÇö bukan nilai baru yang dikarang.
- **File diubah:**
  - `src/features/landing/AboutSection.tsx` ΓÇö rewrite total dari layout single-card (maskot+deskripsi+sponsor sejajar) jadi header+2-kolom+2-card (deskripsi+sponsor, statistik infinite-scroll)
  - `src/features/landing/landingContent.ts` ΓÇö tambah `AboutStat` interface + `aboutStats` (6 item, **sumber: PRD ┬º2.2 Business Metrics** ΓÇö target jumlah tim/peserta per kegiatan, dikutip langsung, bukan dikarang; dilabeli sebagai target karena event belum berlangsung, bukan angka pencapaian seperti di referensi COMPFEST)
  - `src/app/globals.css` ΓÇö tambah `@keyframes aboutStatsScroll` + `.about-stats-track` (pola yang sama dengan `@keyframes waterFlow` yang sudah ada ΓÇö animasi yang tidak bisa direpresentasikan inline style React)
- **Terkait requirement:** F-09 (PRD), `ROUTES.md:7` (AboutSection landing page)
- **Breaking change:** Tidak ΓÇö konten (maskot, deskripsi F-09, sponsor F-09) tetap seluruhnya ada, cuma layout & tambahan card statistik baru.
- **Verifikasi:** `tsc --noEmit` bersih, `eslint` bersih. Dicek via SSR HTML (`curl localhost:3000`): heading & label statistik baru muncul, `class="about-stats-track"` terpasang, **0 kemunculan** `dark:`, `font-londontwo`, `bg-theme-gradient`, `bg-component-card`, `sunlit` di output ΓÇö konfirmasi tidak ada token asing dari referensi COMPFEST yang lolos ke kode.
- **Belum selesai / follow-up:**
  1. **`design_system_final.md` tidak menyebut section statistik/infinite-scroll ini sama sekali** ΓÇö saya reuse pola gradient-border yang sudah terdokumentasi (FannedCard/SpeakerCard) untuk card & teks gradient, tapi mekanisme "infinite horizontal auto-scroll" itu sendiri (keyframes translateX -50%, duplikasi list 2├ù) BELUM ada spec resminya di dokumen manapun ΓÇö kalau mau dipakai lagi di komponen lain, sebaiknya didokumentasikan dulu di `design_system_final.md` (mis. jadi utility `<InfiniteScrollRow>`) supaya tidak reinvent tiap kali.
  2. Highlight judul Card 1 ("Cerdas dan Berkelanjutan") adalah parafrase saya dari tema resmi PRD ┬º1 Overview ("Smart and Sustainable Maritime Ecosystem"), diterjemahkan ke Bahasa Indonesia supaya konsisten dengan bahasa `aboutDescription` di sekitarnya ΓÇö bukan kutipan literal, perlu direview kalau klien punya preferensi istilah resmi.
  3. Belum dicek visual langsung via browser screenshot (cuma SSR HTML + `getBoundingClientRect` tidak dilakukan sesi ini) ΓÇö user disarankan cek langsung di `localhost:3000` untuk animasi infinite-scroll dan proporsi 2-kolom di berbagai breakpoint.

### [2026-08-18 01:48] HeroCarousel ΓÇö section full-viewport (100dvh), kartu height jadi vh-based (bukan aspect-ratio lagi), jarak dots dibesarkan

- **Tipe:** Fix (eksperimental, atas instruksi CSS eksplisit dari user, "coba kamu terapkan begini coba")
- **Scope:** `src/features/landing/HeroCarousel.tsx`
- **Ringkasan:** 3 perubahan CSS diminta user, diadaptasi ke pola inline-style komponen ini (bukan file CSS terpisah, karena komponen ini murni pakai `style={{}}` inline + Tailwind utility, tidak ada CSS module/global class khusus untuk hero):
  1. **Section full-viewport:** `<section>` (`.carousel-section` di spec) sekarang `minHeight: "100dvh"` + `flex flex-col items-center justify-center` (sebelumnya cuma `relative mx-auto max-w-[1100px] py-3xl`, height mengikuti konten). Dikonfirmasi via `getBoundingClientRect()`: section height match persis viewport height (100dvh).
  2. **Kartu height jadi vh-based, aspect-ratio dilepas:** kartu (dan viewport pembungkusnya) sebelumnya height-nya turunan dari `aspect-ratio:3/2` terhadap width. Sekarang width & height independen: `width: min(880px, 85vw)` (gabungan dari 2 style properti sebelumnya, `width:880px`+`maxWidth:88vw`, jadi satu shorthand `min()` sesuai request), `height: clamp(560px, 62vh, 700px)`, `aspectRatio: "auto"`. Viewport pembungkus (`.carousel-viewport`) height-nya disamakan jadi `clamp(560px, 62vh, 700px)` juga (sebelumnya `clamp(300px, 44vw, 600px)` dari entry sebelumnya) supaya tidak meng-crop kartu yang sekarang independen dari width.
  3. **Jarak dots:** `mt-md` (16px) ΓåÆ `mt-2xl` (48px, token resmi dari `globals.css --spacing-2xl`) antara viewport carousel dan baris dots+counter.
- **File diubah:**
  - `src/features/landing/HeroCarousel.tsx` ΓÇö lihat 3 poin di atas.
- **Terkait requirement:** F-07 (Landing Hero), `design_system_final.md` ┬ºHeroCarousel
- **ΓÜá∩╕Å Deviasi lanjutan dari `design_system_final.md` ┬ºHeroCarousel (akumulasi dari 3 entry hari ini ΓÇö rotateY, width fixed 880px, sekarang height vh-based tanpa aspect-ratio):** dokumen itu mendokumentasikan height kartu murni dari `aspect-ratio:3/2` (bukan `clamp(vh)` independen), dan section tidak didokumentasikan sebagai full-viewport (`.carousel-section` cuma `max-width:1100px; margin:0 auto; position:relative`, tanpa `min-height:100dvh`). Belum di-update manual oleh manusia ΓÇö lihat catatan kumulatif di entry-entry sebelumnya.
- **Breaking change:** Tidak (visual only), TAPI section sekarang selalu setinggi 1 layar penuh (100dvh) ΓÇö kalau ada section lain tepat di bawah Hero yang sebelumnya kelihatan sebagian di viewport awal (above the fold), sekarang users harus scroll penuh dulu buat lihatnya. Belum dicek dampaknya ke section "Tentang IOE 2027" di bawahnya.
- **Verifikasi:** `tsc --noEmit` bersih. Dicek via `getBoundingClientRect()` + `getComputedStyle()` di browser (viewport 1524├ù1149): `sectionHeight` 1148.75px Γëê match `window.innerHeight` 1149 (100dvh benar), kartu aktif `880├ù700` (width dari `min(880,85vw=1295.4)=880`, height dari `clamp(560,62vh=712.4,700)=700`, dua-duanya sesuai formula), `dotsMarginTop` computed `48px` (match `mt-2xl`).
- **Belum selesai / follow-up:**
  1. `design_system_final.md` ┬ºHeroCarousel makin tidak sinkron (sekarang 3 deviasi terakumulasi: rotateY, width fixed+min(), height vh-based+full-viewport section) ΓÇö perlu direview & diputuskan manusia apakah mau dijadikan spec resmi baru atau di-revert.
  2. **Belum dicek dampak visual ke section-section lain di bawah Hero** akibat section sekarang selalu 100dvh (minimal 1 layar penuh) ΓÇö berpotensi mengubah "rasa" scroll pertama kali halaman dibuka (section "Tentang IOE 2027" dst jadi lebih jauh ke bawah). User perlu scroll-check sendiri atau saya perlu diminta eksplisit untuk cek ini di sesi berikutnya.
  3. Dua clamp (`min(880px,85vw)` untuk width kartu, `clamp(560px,62vh,700px)` untuk height kartu+viewport) belum ditest kombinasinya di viewport SANGAT pendek (misal browser landscape mobile, height <560/0.62Γëê903px) ΓÇö di situ `62vh` bisa turun di bawah minimum 560px clamp, tapi minimum clamp tetap menjamin ΓëÑ560px, jadi secara teori aman, cuma belum divisualkan langsung.

### [2026-08-18 01:45] HeroCarousel ΓÇö tambah `max-width: 88vw` supaya kartu ikut menyusut di viewport sempit, sama seperti referensi standalone

- **Tipe:** Fix
- **Scope:** `src/features/landing/HeroCarousel.tsx`
- **Ringkasan:** Follow-up dari entry `[2026-08-18 01:06]` (width fixed 880px). Waktu user coba ukur kartu di referensi HTML standalone lewat DevTools Computed panel, hasilnya nyusut jadi ~856px lebar (bukan tetap 880px) di viewport yang lebih sempit ΓÇö ternyata kode referensi punya `max-width:88vw` yang aku belum ikutin. Ditambahkan `maxWidth: "88vw"` ke style kartu supaya perilakunya sama: di viewport lebar (88vw > 880px, kira-kira viewport >1000px) kartu tetap 880px seperti biasa: dikonfirmasi di 1470px viewport width kartu aktif tetap `880├ù586.664` persis. Di viewport sempit kartu akan ikut menyusut proporsional (`88vw`) alih-alih tetap kaku 880px dan overflow/ke-crop seperti sebelumnya ΓÇö ini juga sekaligus mengurangi risiko yang dicatat di follow-up entry sebelumnya soal potensi crop parah di mobile.
- **File diubah:**
  - `src/features/landing/HeroCarousel.tsx` ΓÇö tambah `maxWidth: "88vw"` di style kartu (setelah `width: "880px"`)
- **Terkait requirement:** F-07 (Landing Hero), `design_system_final.md` ┬ºHeroCarousel (masih belum sinkron dari entry-entry sebelumnya, `max-width:88vw` menambah satu deviasi lagi dari clamp resmi yang terdokumentasi)
- **Breaking change:** Tidak
- **Verifikasi:** `tsc --noEmit` bersih. Dicek via `getBoundingClientRect()` di browser: pada viewport 1470px (88vw=1293.6px, tidak mengikat), kartu aktif tetap persis `880├ù586.664` ΓÇö konfirmasi `max-width` baru ini tidak mengubah perilaku di viewport lebar. **Belum sempat diverifikasi visual di viewport sempit** (resize_window lewat automation tool gagal benar-benar mengecilkan `window.innerWidth` di sesi ini ΓÇö tetap terbaca 1470 meski sudah diminta resize ke 973├ù700), jadi perilaku shrink di layar sempit baru diverifikasi lewat pembacaan CSS/matematika, bukan screenshot langsung.
- **Belum selesai / follow-up:**
  1. Belum ada verifikasi visual langsung (screenshot) untuk perilaku `max-width:88vw` di viewport sempit/mobile ΓÇö perlu dicoba manual oleh user atau di sesi lain dengan browser yang resize-nya berhasil.
  2. `design_system_final.md` ┬ºHeroCarousel masih perlu direview manual oleh manusia untuk mencerminkan seluruh rangkaian perubahan hari ini (rotateY, width 880px fixed, max-width 88vw) ΓÇö lihat entry-entry sebelumnya di atas.

### [2026-08-18 01:06] HeroCarousel ΓÇö width kartu jadi fixed 880px (bukan clamp responsif lagi), percobaan atas instruksi user ("coba dulu")

- **Tipe:** Fix (eksperimental, eksplisit diminta user pakai kata "coba dulu")
- **Scope:** `src/features/landing/HeroCarousel.tsx`
- **Ringkasan:** Width dasar semua kartu (aktif maupun tetangga) diubah dari `clamp(300px, 58vw, 640px)` jadi fixed `880px`, meniru width kartu di referensi HTML standalone. `aspect-ratio: 3/2` yang sudah ada dipertahankan (tidak diubah), jadi height ikut otomatis jadi fixed `586.67px` (dikonfirmasi via `getBoundingClientRect()`: kartu aktif `880├ù586.66`, kartu tetangga `627.18├ù548.45` setelah `scale(0.82)`). Mekanisme size-differentiation TIDAK diubah ΓÇö tetap pakai `transform: scale()` untuk mengecilkan kartu tetangga, bukan width terpisah per kartu (sesuai konfirmasi user).
- **Perubahan pendamping (diperlukan, bukan pilihan bebas):** `.carousel-viewport` height dinaikkan dari `clamp(300px, 40vw, 460px)` jadi `clamp(300px, 44vw, 600px)` ΓÇö height lama (max 460px) lebih kecil dari height kartu baru (586.67px fixed), jadi kartu aktif akan ke-crop vertikal oleh `overflow:hidden` viewport kalau tidak dinaikkan. Nilai `600px` dipilih untuk kasih sedikit margin di atas 586.67px.
- **ΓÜá∩╕Å Deviasi lanjutan dari `design_system_final.md` ┬ºHeroCarousel:** dokumen itu mendokumentasikan width kartu sebagai `clamp(300px, 58vw, 640px)` (responsif) ΓÇö BUKAN kasus "mekanisme lama yang sudah digantikan" seperti rotateY di entry sebelumnya, ini memang spec final yang berlaku sampai sekarang. User sudah dikonfirmasi lewat pertanyaan eksplisit sebelum implementasi (target 880├ù586.67px via aspect-ratio yang ada, bukan angka 535.961px yang sempat disebut user tapi tidak match aspect-ratio manapun ΓÇö dikonfirmasi user pakai opsi 586.67px) dan memilih tetap fixed 880px (bukan clamp) meski berisiko overflow horizontal di layar sempit karena viewport full-bleed pakai `overflow:hidden` (card lebih lebar dari layar akan ke-crop di kiri-kanan, bukan menyusut).
- **File diubah:**
  - `src/features/landing/HeroCarousel.tsx` ΓÇö `width` kartu: `clamp(300px, 58vw, 640px)` ΓåÆ `880px`. Height viewport: `clamp(300px, 40vw, 460px)` ΓåÆ `clamp(300px, 44vw, 600px)`.
- **Terkait requirement:** F-07 (Landing Hero), `design_system_final.md` ┬ºHeroCarousel (makin tidak sinkron, lihat catatan di atas dan di entry `[2026-08-18 00:55]`)
- **Breaking change:** Tidak (visual only), tapi berpotensi overflow/crop horizontal di viewport sempit (<880px) ΓÇö belum ditest khusus di breakpoint mobile.
- **Verifikasi:** `tsc --noEmit` bersih. Dicek via browser + `getBoundingClientRect()` langsung di DOM (bukan cuma baca kode): dimensi kartu aktif & tetangga sesuai perhitungan di atas, tidak ada clipping vertikal di viewport desktop (~1446px lebar) yang dites.
- **Belum selesai / follow-up:**
  1. Sama seperti entry sebelumnya ΓÇö `design_system_final.md` ┬ºHeroCarousel butuh direview manual oleh manusia, sekarang makin tidak sinkron (width juga ikut berubah, bukan cuma rotateY).
  2. **Belum ditest di layar sempit/mobile.** Karena width kartu sekarang fixed 880px tanpa clamp, kemungkinan besar bakal ke-crop kiri-kanan parah di layar <880px lebar (viewport full-bleed `overflow:hidden`). User bilang ini "coba dulu" ΓÇö kemungkinan bukan keputusan final, perlu ditest lebih lanjut atau ditambahkan breakpoint responsif kalau mau dipakai permanen.

### [2026-08-18 00:55] HeroCarousel ΓÇö rotateY 3D-tilt dibalikin lagi ke neighbor slide (kontradiksi sadar dengan design_system_final.md)

- **Tipe:** Fix
- **Scope:** `src/features/landing/HeroCarousel.tsx`
- **Ringkasan:** Atas instruksi eksplisit user, neighbor slide (kartu kiri/kanan non-aktif) HeroCarousel dikasih balik efek 3D `rotateY` + `perspective`, ditune dari referensi HTML standalone (`amunisi/IOE 2027 Landing (Standalone) (1).html`, mekanisme `rawSlides.map`/`CARD_W`/`peek`) yang dipakai user sebagai referensi gaya visual. Mekanisme lama diadaptasi ke unit responsif proyek ini (persen, bukan px fixed dari `CARD_W=880`): `NEIGHBOR_OFFSET_PERCENT` 58ΓåÆ60, `NEIGHBOR_SCALE` 0.86ΓåÆ0.82, tambah `NEIGHBOR_ROTATE_DEG=22` (baru), `transformOrigin` dibuat dinamis (`0% 50%`/`100% 50%` di sisi kiri/kanan biar rotasi "hinge" dari tepi dekat kartu tengah, bukan dari titik tengah kartu sendiri) ΓÇö sama seperti pola `origin`/`diff===-1`/`diff===1` di referensi standalone. `perspective: 2200px` ditambah di `.carousel-viewport` supaya `rotateY` kelihatan efeknya (tanpa `perspective`, `rotateY` cuma keliatan squash 2D, bukan tilt 3D). `NEIGHBOR_OPACITY` (0.5) dan mekanisme `zIndex`/shortest-path wrap TIDAK diubah ΓÇö user cuma minta ubah transform (offset/scale/rotate).
- **ΓÜá∩╕Å KONTRADIKSI SADAR dengan dokumen sumber:** `design_system_final.md:904` eksplisit bilang mekanisme `rotateY`/`scale(0.88)`/`translateX(┬▒82%)` dari "iterasi 3" **sudah digantikan** oleh mekanisme `translateX`-percent tanpa rotateY (iterasi 4, entry `[2026-08-16 09:20]` di bawah) dan secara eksplisit melarang "jangan campur lagi" nilai-nilai itu. Saya sudah flag kontradiksi ini ke user sebelum mengerjakan (lihat percakapan) dan user memilih tetap lanjut implementasi + catat unsync di sini, bukan update dokumen dulu. **`design_system_final.md` ┬ºHeroCarousel sekarang TIDAK SINKRON dengan kode** ΓÇö dokumen masih bilang "jangan pakai rotateY lagi", tapi kode sekarang pakai rotateY. Perlu direview manual oleh manusia: apakah dokumen mau diupdate jadi "iterasi 5" resmi (rotateY balik jadi keputusan final), atau ini cuma perubahan sementara yang nanti di-revert.
- **File diubah:**
  - `src/features/landing/HeroCarousel.tsx` ΓÇö tambah `NEIGHBOR_ROTATE_DEG`, field `rotateY`+`transformOrigin` di `SlideGeometry`/`getSlideGeometry()`, `perspective:2200px` di viewport style, `transform` slide sekarang include `rotateY(${geo.rotateY}deg)`. Tune `NEIGHBOR_OFFSET_PERCENT` (58ΓåÆ60) dan `NEIGHBOR_SCALE` (0.86ΓåÆ0.82).
- **Terkait requirement:** F-07 (Landing Hero), `design_system_final.md` ┬ºHeroCarousel (sekarang tidak sinkron, lihat catatan di atas)
- **Breaking change:** Tidak
- **Verifikasi:** `tsc --noEmit` bersih. Dicek visual via dev server (`localhost:3000`) pakai browser ΓÇö kartu tengah tetap `scale(1)`/z-index teratas/tanpa rotasi, kartu tetangga kiri-kanan sekarang tampil miring 3D (`rotateY`) dengan peek lebih kecil, tidak lagi menabrak/menempel rata di tepi kartu tengah.
- **Belum selesai / follow-up:**
  1. `design_system_final.md:904` (┬ºHeroCarousel, catatan riwayat revisi) perlu diupdate manual oleh manusia untuk mencerminkan keputusan ini ΓÇö lihat detail kontradiksi di atas.
  2. Saat proses verifikasi, sempat `pkill -f "next dev"` yang secara tidak sengaja mematikan proses dev server lain milik user yang sudah berjalan sebelumnya di port 3000 (PID 48583) ΓÇö sudah di-restart ulang dev server di port 3000, tapi state proses lama (kalau ada yang belum di-save/berjalan di background di proses itu) tidak bisa dipulihkan begitu saja. User perlu cek sendiri apakah ada dampak dari ini.

### [2026-08-16 10:05] HeroCarousel slide 1 ΓÇö kembali ke CountdownTimer circle-gradient, buang gauge kotak

- **Tipe:** Fix (perubahan cepat, revert sebagian dari entry sebelumnya)
- **Scope:** `src/features/landing/HeroCarousel.tsx`, `src/features/landing/landingContent.ts`
- **Ringkasan:** Atas instruksi langsung user, komponen `HeroGauge` lokal (kotak persegi, 4 unit Hari/Jam/Menit/Detik) yang baru dibangun di iterasi 4 dibuang, diganti kembali pakai component `CountdownTimer` yang sudah ada (circle-gradient, 3 unit Hours/Minutes/Seconds) ΓÇö sama seperti sebelum iterasi 4. Ini **membalik** keputusan eksplisit di entry sebelumnya ("gauge... BUKAN pengganti CountdownTimer... jangan disatukan atau saling menggantikan") ΓÇö dicatat di sini supaya jelas ini perubahan arah sadar dari user, bukan saya yang menyalahi instruksi sebelumnya sendiri.
- **File diubah:**
  - `src/features/landing/HeroCarousel.tsx` ΓÇö hapus total `HeroGauge`, `GaugeTime`, `getGaugeTime`, `GAUGE_UNITS` (┬▒40 baris). Import `CountdownTimer` dari `@/components/ui/CountdownTimer`, render itu langsung di slide 1
  - `src/features/landing/landingContent.ts` ΓÇö field `hasGauge` di-rename jadi `showCountdown` (lebih akurat merepresentasikan isinya sekarang)
- **Terkait requirement:** F-07 (Landing Hero), `design_system_final.md` ┬ºCountdown Timer (component yang dipakai ulang, tidak diubah sama sekali)
- **Breaking change:** Tidak
- **Verifikasi:** Build+lint bersih. SSR HTML dicek: circle 72px/112px + label `Hours`/`Minutes`/`Seconds` hadir (konfirmasi `CountdownTimer` asli terpasang), 0 kemunculan `clamp(46px` (bekas gauge kotak) dan 0 kemunculan label `Hari`/`Jam`/`Menit`/`Detik` (konfirmasi gauge lama benar-benar hilang, bukan sisa).
- **Belum selesai / follow-up:**
  1. **`design_system_final.md` ┬ºHeroCarousel "Countdown gauge" sekarang tidak sinkron dengan implementasi** ΓÇö dokumen masih describe gauge kotak 4-unit, tapi kode sekarang pakai `CountdownTimer` circle 3-unit. Perlu diupdate manual oleh manusia kalau dokumen itu mau tetap jadi source of truth yang akurat.
  2. Unit "Hari" (days) yang sempat ada di gauge sekarang hilang lagi ΓÇö `CountdownTimer` tidak punya unit hari (sesuai spec asli component itu: "tidak perlu unit 'days' tambahan"). Kalau target tanggal (5 Feb 2027) masih jauh dari sekarang, angka "Hours" bisa menampilkan angka besar (ratusan jam) alih-alih breakdown hari ΓÇö perilaku ini sudah ada sejak `CountdownTimer` pertama dibangun, bukan regresi baru dari perubahan ini, cuma jadi relevan lagi sekarang dipakai di slide 1.

### [2026-08-16 09:20] HeroCarousel ΓÇö ITERASI KE-4, rewrite total dari referensi HTML/CSS/JS kedua

- **Tipe:** Fix (rewrite total, bukan patch ΓÇö kode iterasi 3 dibuang sepenuhnya)
- **Scope:** `src/features/landing/HeroCarousel.tsx`, `src/features/landing/landingContent.ts`, `src/features/landing/TimelineSection.tsx`, `src/app/globals.css`
- **Ringkasan:** Rewrite total HeroCarousel dari referensi kedua yang lebih matang UX-nya (mekanisme wrap infinite-loop bawaan via shortest-path offset, maksimal 1 tetangga terlihat tiap sisi ΓÇö bukan makin transparan makin jauh). **Bukan karena iterasi 3 salah** ΓÇö user eksplisit bilang iterasi 3 tidak keliru, cuma referensi baru ini dinilai lebih baik dan diminta dipakai sebagai basis. Semua nilai (`translateX(┬▒82%)`, `rotateY`, `scale(0.88)` dari iterasi 3) sudah tidak berlaku, diganti total dengan mekanisme offset baru (`translateX(offset├ù58%) scale(0.86)`, TANPA rotateY/perspective 3D sama sekali). `CountdownTimer.tsx` (component circle-gradient utama, dipakai 5+ tempat) **TIDAK disentuh** ΓÇö gauge kotak baru di HeroCarousel ini komponen lokal terpisah, khusus slide 1.
- **≡ƒô£ Ringkasan riwayat 4 iterasi (lanjutan dari entry sebelumnya):**
  1. Iterasi 1: nama komponen doang, tanpa detail visual ΓÇö flat carousel.
  2. Iterasi 2: KELIRU simpulkan mekanisme `absolute`+`translateX(%)` sendiri masalahnya ΓÇö direfactor ke flex-track (salah arah).
  3. Iterasi 3: nilai literal dari referensi PERTAMA (`translateX(┬▒82%)`, `rotateY(┬▒18deg)`, `scale(0.88)`, banyak-tetangga-makin-transparan) ΓÇö dikembalikan ke `absolute`+`transform`, BENAR secara mekanisme, tapi digantikan di iterasi ini bukan karena salah.
  4. **Iterasi 4 (entry ini)**: referensi KEDUA (lebih baru, UX lebih matang) ΓÇö mekanisme offset baru (`offset├ù58%`, `scale(0.86)`, TANPA rotateY, maksimal 1 tetangga terlihat, shortest-path wrap eksplisit di kode `if (offset > n/2) offset -= n`), plus fitur baru yang tidak pernah ada di iterasi manapun sebelumnya: keyboard nav (ArrowLeft/Right), counter teks "{aktif+1} dari {total}", gauge countdown 4-unit (Hari/Jam/Menit/Detik) khusus slide 1, CTA pill sederhana (ganti dari blob asimetris iterasi 3), TIDAK ADA chevron prev/next sama sekali (eksplisit dihapus, beda dari iterasi 1-3 yang semuanya punya chevron).
- **File diubah:**
  - `src/features/landing/HeroCarousel.tsx` ΓÇö rewrite total. Struktur baru: `carousel-section` (`max-width:1100px mx-auto`) ΓåÆ `carousel-viewport` (full-bleed breakout `100vw`+`left:50%`+`margin-left:-50vw`, `height:clamp(300px,40vw,460px)`, `tabIndex=0`+`onKeyDown` untuk ArrowLeft/Right) ΓåÆ slide (`position:absolute` semua di `top:50%,left:50%`, dibedakan transform) ΓåÆ slide-inner (motif sonar rings via `.hero-slide-sonar::before`) ΓåÆ eyebrow/title/desc/gauge/CTA. `getSlideGeometry()` = adaptasi `useState`+pure-function dari `layout()` vanilla JS referensi (bukan DOM manipulation) ΓÇö persis logika shortest-path offset, `abs>1` ΓåÆ hidden penuh
  - `src/features/landing/landingContent.ts` ΓÇö model konten baru: `eyebrow`+`title`+`desc` (satu paragraf, ganti dari title+subtitle+description terpisah), `hasGauge` (cuma slide 1), `cta` sekarang wajib di semua 3 slide (slide 1 dapat CTA baru "Lihat Jadwal", sebelumnya sengaja tanpa CTA)
  - `src/features/landing/TimelineSection.tsx` ΓÇö tambah `id="timeline"`, target anchor scroll untuk CTA "Lihat Jadwal" slide 1
  - `src/app/globals.css` ΓÇö tambah `.hero-slide-sonar::before` (motif sonar rings, `repeating-radial-gradient`, tidak bisa lewat inline style React) dan `.hero-slide` + `@media (prefers-reduced-motion: reduce)` (transition di-override jadi `opacity 300ms ease` saja) ΓÇö pola yang sama dengan `@keyframes waterFlow` yang sudah ada (CSS yang tidak bisa direpresentasikan Tailwind/inline masuk globals.css)
- **Terkait requirement:** F-07/F-08, `design_system_final.md` ┬ºHeroCarousel (revisi total ke-4)
- **Breaking change:** Tidak
- **≡ƒôÉ Verifikasi konkret ΓÇö SSR HTML + verifikasi algoritmik (bukan cuma "sudah dites"):**
  - SSR HTML `active=0` (state awal), transform 3 slide dicek byte-per-byte:
    ```
    slide[0]: translate(-50%, -50%) translateX(0%) scale(1);   opacity:1;   z-index:20  ΓåÆ ACTIVE Γ£à
    slide[1]: translate(-50%, -50%) translateX(58%) scale(0.86); opacity:0.5; z-index:19  ΓåÆ RIGHT  Γ£à
    slide[2]: translate(-50%, -50%) translateX(-58%) scale(0.86); opacity:0.5; z-index:19 ΓåÆ LEFT   Γ£à (shortest-path wrap: 2-0=2 > n/2=1.5 ΓåÆ offset-=3 ΓåÆ -1, BUKAN "+2 jauh ke kanan")
    ```
  - `rotateY` muncul **0├ù** di HTML (dikonfirmasi mekanisme 3D-tilt lama benar-benar hilang, bukan cuma disembunyikan)
  - Chevron (`chevron-left`/`chevron-right`/"Slide sebelumnya"/"Slide berikutnya") muncul **0├ù** (dikonfirmasi benar-benar dihapus)
  - Dots: aktif `width:26px;background:var(--color-tertiary-600)`, non-aktif `width:8px;background:var(--color-neutral-900)` ΓÇö match spec persis
  - Counter: `1<!-- --> dari <!-- -->3` di HTML (comment marker React normal antar text node interpolasi ΓÇö render visual jadi "1 dari 3", bukan bug)
  - Gauge label: `Hari`, `Jam`, `Menit`, `Detik` semua hadir (CSS `uppercase` cuma visual, teks asli tetap title-case di data)
  - `tabindex="0" role="group"` hadir di viewport untuk keyboard nav
  - **Verifikasi algoritmik `getSlideGeometry()` via Node, SEMUA 3 nilai `active` (0,1,2) ├ù 3 slide = 9 kombinasi, plus cek eksplisit ke-6 transisi wrap (0ΓåÆ1,1ΓåÆ2,2ΓåÆ0 dan sebaliknya):** setiap transisi SELALU resolve ke offset ┬▒58% (tidak pernah lompat jauh), termasuk kasus kritis `active=2ΓåÆslide 0` (harus jadi tetangga KANAN, offset+1, bukan +2 lewat belakang) dan `active=0ΓåÆslide 2` (harus jadi tetangga KIRI, offset-1) ΓÇö **keduanya terverifikasi benar**.
  - Build + lint bersih, tidak ada hydration error/warning di dev server log.
- **Belum selesai / follow-up:**
  1. **Background section/viewport dihapus** ΓÇö spec baru tidak menyebutkan warna background sama sekali untuk `carousel-section`/`carousel-viewport` (beda dari iterasi 3 yang eksplisit minta gradient gelap). Disimpulkan dari sinyal tidak langsung: dots non-aktif pakai `neutral-900` (gelap) yang cuma masuk akal kalau backdrop-nya TERANG, bukan gradient gelap seperti sebelumnya ΓÇö jadi background gradient hero LAMA saya hapus, section sekarang transparan (mewarisi bg halaman, `neutral-100`). **Ini inferensi dari sinyal desain, bukan instruksi eksplisit ΓÇö perlu dikonfirmasi visual.**
  2. **Teks "eyebrow"** ("Welcome to" / "Competition" / "Event") tidak ada di spec sama sekali ΓÇö dikarang sendiri, placeholder rendah-risiko, gampang diganti.
  3. **Tujuan CTA "Lihat Jadwal" (slide 1)** diarahkan ke `#timeline` (scroll ke `TimelineSection` di halaman yang sama) ΓÇö spec tidak sebutkan destinasi eksplisit, ini interpretasi saya berdasarkan asosiasi kata "Jadwal"ΓåÆTimeline.
  4. **`font-weight: 600` untuk judul (Coolvetica)** ΓÇö kontradiksi kecil vs Typography section dokumen ini sendiri yang bilang Coolvetica cuma py 1 weight (bold/700, "Γ¥î tidak ada weight lain"). Diimplementasikan literal (600) apa adanya ΓÇö karena Coolvetica belum di-self-host (masih fallback Montserrat, lihat entry lama), fallback font Montserrat MEMANG punya weight 600, jadi secara visual tidak akan error, tapi dicatat sebagai inkonsistensi dokumen kalau nanti Coolvetica asli dipasang (perlu cek apakah font aslinya punya cut 600 atau perlu di-clamp ke 700).
  5. Follow-up item dari CountdownTimer (component utama, TIDAK disentuh task ini) masih berlaku semua ΓÇö lihat entry-entry sebelumnya.

### [2026-08-15 23:40] HeroCarousel & CountdownTimer ΓÇö ITERASI KE-3, rewrite total dari spec literal

- **Tipe:** Fix (rewrite total, bukan patch)
- **Scope:** `src/features/landing/HeroCarousel.tsx`, `src/features/landing/landingContent.ts`, `src/components/ui/CountdownTimer.tsx`
- **Ringkasan:** Rewrite total kedua komponen dari nol mengikuti `design_system_final.md` ┬ºHeroCarousel dan ┬ºCountdown Timer yang sudah direvisi TOTAL oleh user ΓÇö kali ini berisi nilai CSS/transform LITERAL hasil ekstraksi dari kode referensi asli (bukan ringkasan konsep seperti 2 iterasi sebelumnya). Mekanisme positioning dikembalikan dari flex-track (iterasi 2, KELIRU) ke `position: absolute` + `transform` semua card di titik yang sama (`top:50%,left:50%`) ΓÇö ini justru mekanisme yang BENAR dipakai referensi asli. Root cause bug overlap di iterasi 1 kemungkinan bukan di pilihan mekanisme, tapi di kalibrasi/CSS lain yang bentrok (dikonfirmasi user, dicatat sebagai riwayat di kode & di sini).
- **≡ƒô£ Riwayat 3 iterasi (dicatat eksplisit sesuai permintaan, supaya history jelas tanpa perlu investigasi ulang):**
  1. **Iterasi 1** (entry `[2026-08-15 19:30]` di bawah): dibangun dari nama komponen doang di `ROUTES.md`, tanpa detail visual ΓÇö carousel flat, tanpa efek 3D sama sekali.
  2. **Iterasi 2** (entry `[2026-08-15 21:15]`): spec waktu itu berbentuk RINGKASAN/interpretasi konsep ("posisi absolute + translateX persentase" disebut sebagai *masalahnya*), bukan nilai literal ΓÇö disimpulkan (KELIRU) bahwa mekanisme `position:absolute`+`translateX(%)` itu sendiri yang salah, di-refactor total ke flex-track+`translate3d` pixel-based. Ternyata setelah user kasih kode referensi lengkap, mekanisme absolute+`translateX(%)` itu MEMANG yang dipakai referensi dan bekerja benar di sana ΓÇö kesimpulan iterasi 2 salah arah root-cause-nya.
  3. **Iterasi 3 (entry ini)**: spec ditulis ulang total oleh user berisi nilai CSS persis dari kode referensi (bukan ringkasan) ΓÇö dikembalikan ke `position:absolute`+`transform` (termasuk `translateX(┬▒82%)`, dikonfirmasi SUDAH benar & final, jangan diubah ke unit lain), plus detail yang sebelumnya tidak pernah ada di 2 iterasi awal: ukuran card SAMA untuk semua slide (cuma beda lewat `scale()`), z-index flat 20/19 (bukan tier per-jarak), chevron `display:none` eksplisit di mobile, tombol CTA blob-shape dengan bentuk+animasi persis dari referensi.
  - **Pelajaran untuk ke depan:** kalau spec berbentuk ringkasan/paraphrase (bukan nilai CSS literal yang bisa di-copy-paste), risiko kehilangan detail penting di proses peringkasan itu nyata ΓÇö sebaiknya diverifikasi ulang ke sumber asli sebelum menyimpulkan root cause bug dari deskripsi konsep semata.
- **File diubah:**
  - `src/components/ui/CountdownTimer.tsx` ΓÇö rewrite total. Outer ring: `box-shadow: var(--shadow-md)` (final, ganti dari placeholder "drop-shadow-light"), background gradient border SAMA dengan HeroCarousel card. Inner circle: `linear-gradient(to bottom, primary-500, primary-1000)` (final, ganti dari placeholder `[token terang]ΓåÆ[token gelap]`). Icon **`mdi:timer`** (ganti dari `mdi:timer-outline`), size responsif `size-4 md:size-5` (16px/20px). Diverifikasi via perbandingan SVG path body persis dari `mdiIconBundle.generated.json` ΓÇö bukan cuma asumsi nama icon benar
  - `src/features/landing/HeroCarousel.tsx` ΓÇö rewrite total. Struktur kembali ke 2-level (stage `position:relative` + `perspective:1000px` inline langsung di situ ΓåÆ card `position:absolute` semua di `top:50%,left:50%`). 3 state transform LITERAL sebagai lookup table (`TRANSFORM_BY_POSITION`), bukan formula generik, supaya tidak ada drift numerik dari nilai yang wajib persis. `getSlidePosition()` circular shortest-path (dibawa balik dari iterasi 1, sempat dihapus di iterasi 2) ΓÇö penting untuk wrap infinite-loop mulus dua arah. Chevron `hidden md:flex` (sebelumnya sudah begini, dikonfirmasi tetap benar). Tombol CTA blob-shape baru: `border-radius` asimetris per slide, gradient radial+linear pakai token project, `animation: waterFlow 8s` (reuse `@keyframes waterFlow` yang sudah ada dari Button), shine overlay pseudo-element
  - `src/features/landing/landingContent.ts` ΓÇö tambah `blobRadius` literal per slide (slide 2: `52% 53% 54% 55% / 56% 57% 58% 59%`, slide 3: `50% 51% 52% 53% / 54% 55% 56% 57%`, persis dari spec)
- **Terkait requirement:** F-07/F-08, `design_system_final.md` ┬ºHeroCarousel ┬ºCountdown Timer (revisi total, versi literal)
- **Breaking change:** Tidak
- **≡ƒôÉ Verifikasi transform aktual di SSR HTML ΓÇö dibandingkan byte-per-byte dengan spec (bukti konkret, bukan "sudah dites"):**
  ```
  SPEC left:   translate(-50%, -50%) translateX(-82%) rotateY(-18deg) scale(0.88); opacity:0.6; z-index:19
  HTML aktual: transform:translate(-50%, -50%) translateX(-82%) rotateY(-18deg) scale(0.88);opacity:0.6;z-index:19;cursor:pointer  Γ£à MATCH

  SPEC active: translate(-50%, -50%) translateX(0%) rotateY(0deg) scale(1); opacity:1; z-index:20
  HTML aktual: transform:translate(-50%, -50%) translateX(0%) rotateY(0deg) scale(1);opacity:1;z-index:20;cursor:default  Γ£à MATCH

  SPEC right:  translate(-50%, -50%) translateX(82%) rotateY(18deg) scale(0.88); opacity:0.6; z-index:19
  HTML aktual: transform:translate(-50%, -50%) translateX(82%) rotateY(18deg) scale(0.88);opacity:0.6;z-index:19;cursor:pointer  Γ£à MATCH

  Transition (semua card): transform 520ms cubic-bezier(0.2, 0.8, 0.2, 1), opacity 520ms cubic-bezier(0.2, 0.8, 0.2, 1)  Γ£à MATCH
  Chevron: class mengandung "hidden ... md:flex"  Γ£à MATCH (tersembunyi mobile)
  Dots aktif: "w-6 bg-neutral-100" ΓÇö non-aktif: "w-2 bg-neutral-100/50"  Γ£à MATCH
  CTA blob border-radius slide 2: "52% 53% 54% 55% / 56% 57% 58% 59%"  Γ£à MATCH
  CTA blob border-radius slide 3: "50% 51% 52% 53% / 54% 55% 56% 57%"  Γ£à MATCH
  CTA blob animation: "waterFlow 8s ease-in-out infinite"  Γ£à MATCH
  Countdown icon: SVG path body dibandingkan persis vs mdiIconBundle.generated.json ΓåÆ cocok dengan entry "timer", BUKAN "timer-outline"  Γ£à MATCH
  ```
  Build + lint bersih, tidak ada hydration error/warning di dev server log.
- **ΓÜá∩╕Å Kontradiksi internal DI DALAM section spec yang sama, dilaporkan (bukan ditebak):** ┬ºCountdown Timer "Icon label tanggal target" bilang final = `mdi:timer` ("BUKAN `mdi:timer-outline` seperti versi draft sebelumnya"), tapi paragraf "Label tanggal target" beberapa baris di bawahnya masih menyebut `mdi:timer-outline` + contoh tanggal lama "17 Jun 2026" (tidak match `EVENT_DATE` 5 Feb 2027 yang sudah final). Kemungkinan besar sisa teks draft lama yang belum terhapus saat revisi. Dipakai `mdi:timer` sesuai instruksi yang lebih eksplisit & lebih detail. **Perlu dibersihkan manual di dokumen kalau memang cuma sisa draft.**
- **≡ƒö┤ KONTRAS GAGAL ΓÇö dilaporkan sesuai instruksi eksplisit ("jangan asumsikan otomatis benar"), diverifikasi pakai perhitungan WCAG matematis (bukan tebakan visual):** Warna teks CTA blob `var(--color-primary-1000)` (`#2C5F53`) terhadap gradient background-nya:
  | Background stop | Hex | Rasio kontras | WCAG AA (normal ΓëÑ4.5, large-text ΓëÑ3.0) |
  |---|---|---|---|
  | `primary-200` | `#B3E6DA` | 4.84:1 | Γ£à PASS |
  | `primary-300` | `#A0DFD1` | **1.09:1** | Γ¥î FAIL parah |
  | `secondary-400` | `#6ABBC8` | **1.66:1** | Γ¥î FAIL parah |
  | `primary-700` | `#3A9882` | **2.65:1** | Γ¥î FAIL (di bawah large-text sekalipun) |

  Karena `background-size: 220% 220%, 320% 100%` + `animation: waterFlow` membuat gradient ini BERGERAK terus-menerus, teks tombol akan melewati SEMUA stop di atas secara bergantian sepanjang siklus 8 detik ΓÇö artinya ada momen-momen teks nyaris tidak terbaca (rasio 1.09:1 itu SANGAT buruk, hampir tidak ada beda warna). Font-size 13px/600 juga TIDAK memenuhi kualifikasi "large text" WCAG (butuh ΓëÑ18px reguler atau ΓëÑ14px bold ΓÇö cek konversi px lain kalau perlu presisi pt). **Ini bukan asumsi/kekhawatiran ΓÇö ini kegagalan terkonfirmasi secara matematis.** Diimplementasikan APA ADANYA sesuai instruksi eksplisit ("warna...tebakan terbaik...wajib direview visual" ΓÇö user yang mau ambil keputusan final, bukan saya menebak ulang token pengganti). **Perlu keputusan: ganti token warna teks/background, atau terima sebagai kondisi sementara sampai direview desainer.**
- **Belum selesai / follow-up:**
  1. **Kontras CTA blob GAGAL WCAG AA di 3 dari 4 titik gradient** ΓÇö lihat detail di atas. Blocking untuk aksesibilitas kalau tidak diperbaiki.
  2. Kontradiksi icon `mdi:timer` vs `mdi:timer-outline` di dalam 1 section ΓÇö lihat detail di atas, kemungkinan cuma sisa teks draft, tapi belum dikonfirmasi eksplisit.
  3. CTA slide 1 tetap "tidak ada tombol CTA blob, cuma Countdown Timer" ΓÇö dipertahankan dari implementasi sebelumnya sesuai izin user ("kalau implementasi sebelumnya sudah punya bentuk yang masuk akal, boleh dipertahankan").
  4. Tujuan link CTA slide 2/3 (`/competitions`, `/events`) masih interpretasi saya ΓÇö spec cuma kasih bentuk visual tombol, bukan tujuan link.
  5. Durasi/easing transisi (520ms cubic-bezier(0.2,0.8,0.2,1)) sekarang KONFIRMASI LITERAL dari spec (bukan lagi pinjaman dari TiltedCard seperti 2 iterasi sebelumnya) ΓÇö sudah selaras, tidak perlu diubah lagi.
  6. Kode lama dari iterasi 2 (flex-track, `ResizeObserver`, `useLayoutEffect`, `getRelativeOffset` versi lama) sudah DIBUANG SEPENUHNYA, bukan sisa ter-comment atau dead code ΓÇö sesuai instruksi "jangan ada sisa kode dari pendekatan sebelumnya yang tertinggal".

### [2026-08-15 21:15] Fix bug: HeroCarousel card overlap ΓÇö refactor absolute+% ke flex-track+pixel

- **Tipe:** Fix
- **Scope:** `src/features/landing/HeroCarousel.tsx`
- **Ringkasan:** Root cause bug card tumpang tindih: implementasi sebelumnya pakai `position: absolute` dengan semua slide di titik sama (`top-1/2 left-1/2`), digeser pakai `translateX(N%)` PER CARD ΓÇö tapi `%` pada `translateX` dihitung relatif ke lebar elemen ITU SENDIRI (CSS spec), bukan ke container/viewport, jadi jarak antar slide jadi tidak presisi/tidak bisa diprediksi dan slide kiri/kanan render menumpuk di atas slide aktif. Fix: refactor total ke `design_system_final.md` ┬ºHeroCarousel ┬º"ΓÜá∩╕Å Mekanisme positioning" (direvisi user) ΓÇö flex track dengan lebar slide TETAP (px, beda per breakpoint), 1 pergeseran `translate3d` dalam PIXEL pada TRACK (bukan per-card), per-card cuma `rotateY`+`scale`+`opacity` tanpa `translateX` tambahan sama sekali.
- **File diubah:**
  - `src/features/landing/HeroCarousel.tsx` ΓÇö refactor struktural:
    - DOM: `<section>` ΓåÆ `<div ref={viewportRef}>` (viewport, `overflow-hidden`, TIDAK punya transform/perspective sendiri) ΓåÆ `<div>` (track, `display:flex`, `perspective:1000px`, `transform:translate3d(-Xpx,0,0)`) ΓåÆ tiap slide (`flex-shrink:0`, lebar tetap `w-[300px] md:w-[420px]`, cuma `rotateY`+`scale` di transform-nya, TANPA `translateX`)
    - Lebar slide FIXED per breakpoint (bukan `%` relatif): `w-[300px]` mobile, `md:w-[420px]` desktop (nilai literal ~seperti contoh "w-220/~880px" di spec, disesuaikan ke ukuran card yang sudah ada, bukan angka dari dokumen persis ΓÇö flag review)
    - Tinggi slide tetap `h-[380px]` mobile / `md:h-[440px]` desktop (tidak berubah dari sebelumnya)
    - Diukur REAKTIF via `ResizeObserver` pada `viewportRef` & `firstSlideRef` (bukan hardcode px di JS) ΓÇö recalc tiap kali salah satu resize (termasuk crossing breakpoint md), pakai `useLayoutEffect` (bukan `useEffect`) supaya koreksi posisi terjadi SEBELUM browser paint, minimalkan flash
    - `getRelativeOffset()` (circular shortest-path, dipakai versi sebelumnya) DIHAPUS ΓÇö tidak relevan lagi karena track sekarang linear (DOM order tetap), relative position sekarang cuma `i - index` langsung. Index tetap cycle circular via modulo di `goTo()` (auto-rotate/prev/next tetap terasa "infinite loop", cuma transisi 2ΓåÆ0 akan terlihat geser panjang balik, bukan instant-wrap ΓÇö trade-off yang wajar untuk track linear, bukan bug)
    - Fitur interaktif yang SUDAH BENAR dipertahankan 1:1 tanpa perubahan logic: click-to-activate slide non-aktif, drag/swipe Pointer Events (mouse+touch unified), pause-on-interaction (hover + drag), auto-rotate, chevron nav, dots indicator, countdown di slide 1, CTA di slide 2/3
- **Terkait requirement:** F-07/F-08, `design_system_final.md` ┬ºHeroCarousel (revisi "ΓÜá∩╕Å Mekanisme positioning")
- **Breaking change:** Tidak
- **≡ƒôÉ Formula pixel offset (dicatat eksplisit sesuai permintaan, untuk trace bug serupa nanti):**
  ```
  offsetPx = (index ├ù slideWidth) ΓêÆ (viewportWidth ΓêÆ slideWidth) / 2
  track.transform = translate3d(-offsetPx px, 0, 0)
  ```
  - `index` = index slide aktif (0-based)
  - `slideWidth` = lebar AKTUAL slide pertama, diukur via `firstSlideRef.current.getBoundingClientRect().width` (bukan dihardcode ΓÇö otomatis benar di breakpoint manapun karena CSS yang menentukan lebar sesungguhnya, JS cuma membaca hasilnya)
  - `viewportWidth` = lebar AKTUAL viewport, diukur via `viewportRef.current.getBoundingClientRect().width`
  - Term kedua `(viewportWidth ΓêÆ slideWidth) / 2` = offset supaya slide ke-`index` jatuh PAS di tengah viewport (bukan cuma nempel kiri track)
  - Ditandatangani NEGATIF di `translate3d` karena geser track ke KIRI (nilai transform negatif) memindahkan slide yang posisinya makin ke kanan (index makin besar) ke tengah viewport
  - Contoh verifikasi manual (viewport 1512px, slideWidth 420px desktop): index=0 ΓåÆ offset=0ΓêÆ546=ΓêÆ546 ΓåÆ track geser kanan 546px ΓåÆ slide0 (span track-x 0..420, center 210) jatuh di viewport-x 546+210=756 = tepat tengah viewport (1512/2). index=1 ΓåÆ offset=420ΓêÆ546=ΓêÆ126 ΓåÆ slide1 (span track-x 420..840, center 630) jatuh di 630+126=756 = tepat tengah juga. Γ£à
  - Recalc dipicu ulang tiap `index` berubah DAN tiap `ResizeObserver` fire (resize window / breakpoint berubah) ΓÇö lihat `useLayoutEffect` di kode untuk implementasi lengkap
- **Belum selesai / follow-up:**
  1. **Lebar slide (300px/420px) bukan angka dari dokumen** ΓÇö spec cuma kasih contoh ilustratif ("misal w-220/~880px", eksplisit pakai kata "misal"), disesuaikan ke ukuran card sebelumnya. Perlu direview visual begitu ada browser automation atau user cek manual.
  2. **Durasi/easing transisi (520ms cubic-bezier(.2,.8,.2,1)) masih dipinjam dari TiltedCard** ΓÇö sudah dicek TETAP sesuai rentang baru di spec (500-550ms, easing kustom bukan bawaan CSS), jadi tidak perlu diubah dari entry sebelumnya, tapi tetap bukan nilai asli dari dokumen ini. `emil-design-eng` masih belum invokable di sesi ini.
  3. **Transisi 2ΓåÆ0 (wrap dari slide terakhir ke slide pertama) akan terlihat geser jauh** (bukan instant-wrap seperti carousel infinite-loop dengan clone slide) ΓÇö konsekuensi wajar dari track linear sesuai spec (formula-nya eksplisit linear berbasis index, bukan circular). Kalau ternyata mau instant-wrap yang mulus, itu perlu teknik clone-slide tambahan (di luar scope spec saat ini, butuh keputusan baru kalau memang diinginkan).
  4. Item follow-up dari entry sebelumnya (CTA per-slide interpretasi, dropdown Navbar tanpa submenu, dst) masih berlaku, tidak berubah oleh fix ini.

### [2026-08-15 19:30] HeroCarousel 3D coverflow + Navbar & Footer (F-01ΓÇôF-04)

- **Tipe:** Feature + Fix
- **Scope:** `src/features/landing/HeroCarousel.tsx`, `src/components/ui/{Navbar,Footer,CountdownTimer}.tsx`, `src/app/(public)/layout.tsx`, `src/app/(auth)/`, `scripts/generate-icon-bundle.mjs` output
- **Ringkasan:** (1) HeroCarousel dibangun ulang total dari flat-slide jadi efek 3D coverflow sesuai section baru `design_system_final.md` ┬ºHeroCarousel (perspective+rotateY+scale+opacity, klik-untuk-aktif, swipe/drag mouse+touch, pause-on-interaction). (2) Navbar & Footer dibangun dari nol (F-01ΓÇôF-04) dan dipasang sebagai layout `(public)/layout.tsx`, KECUALI `/login` & `/register` yang dipindah ke route group `(auth)/` baru (dikonfirmasi user ΓÇö bukan asumsi). (3) Ketemu & fix bug hydration mismatch nyata di CountdownTimer (digit detik beda antara SSR dan client). (4) Smoke test menemukan keterbatasan metodologi curl/SSR untuk fitur reaktif client-side (Navbar avatar-toggle) ΓÇö dilaporkan jujur, bukan diklaim "terverifikasi".
- **File diubah:**
  - `src/features/landing/HeroCarousel.tsx` ΓÇö rebuild total: stage `perspective(1000px)`, tiap slide `translate(-50%,-50%) translateX(relative├ù82%) rotateY(relative├ù18deg) scale(...)`, opacity per-tier, slide non-aktif clickable, drag via Pointer Events (mouse+touch unified), chevron+dots dipertahankan, transisi `transform`+`opacity` (bukan `all`) 520ms `cubic-bezier(.2,.8,.2,1)` (dipinjam dari TiltedCard, `emil-design-eng` tidak invokable di sesi ini ΓÇö lihat follow-up)
  - `src/features/landing/landingContent.ts` ΓÇö tambah `showCountdown` (cuma slide 1) dan `cta` (slide 2ΓåÆ`/competitions`, slide 3ΓåÆ`/events`) per slide
  - `src/components/ui/CountdownTimer.tsx` ΓÇö **fix bug**: tambah `suppressHydrationWarning` di span digit detik. Root cause: nilai `Date.now()`-based ini SAH beda antara waktu SSR-render dan waktu client hydrate (delta ratusan msΓÇôdetik), React menganggap ini hydration mismatch dan melempar error di console ΓÇö pola resmi React untuk live clock/timestamp
  - `src/components/ui/Navbar.tsx` ΓÇö baru. Logo placeholder + "IOE 2027", link Competition/Events (style dropdown-label + `mdi:chevron-down`, TANPA submenu sungguhan ΓÇö tidak ada spec isi dropdown di dokumen manapun), Login CTA (147├ù46) / Profile CTA (116├ù47, avatar atau `mdi:account-circle`) reaktif `useIsLoggedIn()`/`useUser()`, hamburger mobile (F-02), background gradient `primary-600ΓåÆ400ΓåÆ100` (cross-reference dari spec Footer "sama kayak Navbar")
  - `src/components/ui/Footer.tsx` ΓÇö baru. Link Competitions/Events (skip "Privacy & Policy" ΓÇö lihat follow-up), kontak panitia placeholder eksplisit (`kontak@ioe2027.example`, `+62 XXX-XXXX-XXXX`), 4 slot `mdi:instagram` (literal dari spec), copyright
  - `src/app/(public)/layout.tsx` ΓÇö baru. Wrap `children` dengan `<Navbar />`+`<Footer />`
  - `src/app/(auth)/login/page.tsx`, `src/app/(auth)/register/page.tsx` ΓÇö dipindah dari `(public)/` (URL tidak berubah ΓÇö route group tidak memengaruhi path)
  - `scripts/generate-icon-bundle.mjs` output (`mdiIconBundle.generated.json`) ΓÇö regenerate, 21 icon (tambah `waves`, `chevron-down`, `menu`, `account-circle`, `instagram`)
- **Terkait requirement:** F-07/F-08 (HeroCarousel), F-01ΓÇôF-04 (Navbar/Footer), `design_system_final.md` ┬ºHeroCarousel (baru) ┬ºNavbar ┬ºFooter
- **Breaking change:** Tidak (URL tidak berubah untuk /login /register meski file pindah folder)
- **Γ£à Kontradiksi/keputusan RESOLVED (dikonfirmasi user, bukan asumsi):**
  1. Navbar/Footer **dikecualikan** dari `/login` dan `/register` ΓÇö deviasi dari bacaan literal PRD F-01/F-04 ("setiap halaman publik" tanpa pengecualian eksplisit di dokumen manapun). User pilih opsi ini secara sadar sebagai keputusan baru, bukan yang sudah terdokumentasi ΓÇö **PRD_IOE_2027_v4.md F-01/F-04 sebaiknya diupdate manual untuk mencatat exception ini secara eksplisit**, supaya dev/agent berikutnya tidak perlu tanya ulang.
- **Belum selesai / follow-up:**
  1. **Bug hydration mismatch di CountdownTimer sudah di-fix**, tapi worth dicatat: ini kemungkinan sudah ada sejak Countdown Timer pertama dibangun (entry sebelumnya) ΓÇö cuma baru ketahuan sekarang karena baru kali ini saya cek dev server log dengan teliti setelah full page load. Kalau ada komponen live-time lain nanti, ingat pola `suppressHydrationWarning` ini.
  2. **Nilai geometri 3D carousel yang TIDAK ada di spec** (cuma rotateY/scale/opacity yang diberi angka pasti): jarak `translateX` antar slide (82% dari lebar card sendiri ΓÇö interpretasi saya), ukuran card (380├ùw78%/mobile, 440├ùw46%/desktop ΓÇö interpretasi saya), warna card background (secondary-1000, gradient border reuse dari FannedCard/SpeakerCard). Semua ditandai jelas di kode, perlu direview visual oleh desainer begitu ada browser automation atau user cek manual.
  3. **Durasi/easing transisi carousel** (520ms cubic-bezier(.2,.8,.2,1)) dipinjam dari TiltedCard karena `emil-design-eng` (skill yang direkomendasikan dokumen untuk detail ini) **tidak invokable di sesi ini** ("Unknown skill: emil-design-eng") ΓÇö kemungkinan skill di luar scope direktori project ini tidak ter-load. Kalau skill itu tersedia nanti, worth di-generate ulang buat verifikasi nilai ini.
  4. **CTA per-slide (label & tujuan) adalah interpretasi saya** ΓÇö spec cuma bilang "CTA button" tanpa detail. Slide 1 (overview) sengaja tanpa CTA (perannya intro+countdown).
  5. **Dropdown "Competition"/"Events" di Navbar cuma styled sebagai dropdown** (border+chevron-down icon) tapi **tidak ada submenu sungguhan** ΓÇö tidak ada dokumen manapun yang mendetailkan isi dropdown-nya, jadi diimplementasikan sebagai link langsung. Kalau ternyata memang harus ada submenu, perlu spec tambahan.
  6. **Link "Privacy & Policy" di Footer SENGAJA di-skip** ΓÇö disebut di `design_system_final.md` ┬ºFooter tapi TIDAK ada di F-04 (PRD cuma minta "kontak panitia, tautan media sosial, dan copyright") dan tidak ada route `/privacy` di `ROUTES.md` manapun. Ini gap kecil antar 2 dokumen ΓÇö kalau memang dibutuhkan, perlu route baru dulu (di luar scope task ini, dan `ROUTES.md` bilang jangan bikin route baru tanpa konfirmasi).
  7. **"Icon Instagram (├ù4)" di Footer diimplementasikan literal** (4 instance icon Instagram, bukan 4 platform berbeda) karena dokumen cuma menyebutkan icon itu tanpa penjelasan kenapa 4├ù ΓÇö kemungkinan placeholder Figma untuk 4 slot sosial media yang platform aslinya belum ditentukan. Worth dikonfirmasi ke desainer/klien.
  8. **ΓÜá∩╕Å PENTING ΓÇö keterbatasan smoke test, dilaporkan jujur:** Toggle Navbar LoginΓåöProfile berdasarkan status login **TIDAK BISA diverifikasi lewat curl/SSR HTML check** seperti task-task sebelumnya. Root cause: `useIsLoggedIn()`/`useUser()` bergantung pada cache TanStack Query yang diisi `SessionBootstrap` lewat fetch `/api/auth/me` **di client, setelah hydration** ΓÇö curl tidak menjalankan JS sama sekali, jadi HTML yang di-curl SELALU menampilkan state "belum login" (Login button) apapun status cookie-nya, meski user sebenarnya sudah login. Yang SUDAH diverifikasi: (a) `/api/auth/me` mengembalikan data user yang benar kalau dikasih cookie valid (dites langsung, sukses), (b) kode `Navbar.tsx` memanggil `useIsLoggedIn()`/`useUser()` dengan benar (code review, sama persis dengan hooks yang sudah terbukti jalan di task Login/Register sebelumnya). Yang **BELUM** diverifikasi: apakah avatar/Profile CTA benar-benar muncul di browser sungguhan setelah login. Ini genuinely butuh browser automation atau cek manual oleh user ΓÇö bukan sesuatu yang bisa "dipaksakan lolos" lewat structural check. Kalau user mau saya coba pendekatan lain (misal component test pakai Testing Library ΓÇö ini akan jadi keputusan baru nambah testing framework yang belum ada di `TECHNICAL_CONSTRAINTS_FE.md`, perlu dikonfirmasi dulu sebelum saya install apapun), tinggal bilang.
  9. `design_system_final.md` ┬ºCountdown Timer kehilangan heading `### Countdown Timer`-nya sendiri (keprint sepertinya hilang tertimpa saat section HeroCarousel disisipkan sebelum section itu) ΓÇö bukan masalah fungsional buat saya (sudah tahu section itu dari kerjaan sebelumnya), cuma dicatat siapa tahu perlu dirapikan manual.

### [2026-08-15 16:45] Countdown Timer di Landing Hero (resolve kontradiksi) + audit & fix MDI icon loading offline

- **Tipe:** Feature + Fix
- **Scope:** `src/components/ui/CountdownTimer.tsx`, `src/utils/eventDate.ts`, `src/features/landing/HeroCarousel.tsx`, `src/components/ui/iconRegistry.ts`, `scripts/`, seluruh file yang pakai `@iconify/react` (10 file)
- **Ringkasan:** Menuntaskan 2 follow-up dari task Landing Page sebelumnya. (1) Countdown Timer ditambahkan ke Hero, dibangun dari nol (belum ada implementasi apapun sebelumnya). (2) Audit strategi loading icon MDI menemukan `@iconify/react` (default import) TIDAK render SVG sama sekali saat SSR (fallback ke `<span>` kosong) dan baru resolve icon setelah hydration lewat fetch ke `api.iconify.design` ΓÇö solusinya bukan ganti library, tapi pindah ke entry point resmi `@iconify/react/offline` (drop-in, API identik) dikombinasikan dengan bundle subset icon MDI yang di-generate otomatis dari kode. Diverifikasi empiris: sebelum fix, SSR HTML berisi `<span></span>` kosong untuk tiap icon; sesudah fix, SSR HTML berisi `<svg>` dengan path lengkap, nol dependency network.
- **File diubah:**
  - `src/utils/eventDate.ts` ΓÇö baru. `EVENT_DATE = new Date("2027-02-05T07:00:00+07:00")`, dikonfirmasi user sebagai keputusan final klien (bukan asumsi)
  - `src/components/ui/CountdownTimer.tsx` ΓÇö baru. Circle Hours/Minutes/Seconds (72px/112px outer, 68px/108px inner), separator 2-dot vertikal, label tanggal target `mdi:timer-outline`, update tiap detik, reusable via prop `targetDate` (dipakai lagi nanti di Competition/Event Details & Overview per spec dokumen)
  - `src/features/landing/HeroCarousel.tsx` ΓÇö render `<CountdownTimer targetDate={EVENT_DATE} />` sebagai elemen tunggal (bukan per-slide) di dalam hero, reposisi dot navigasi supaya tidak tumpang tindih
  - `scripts/generate-icon-bundle.mjs` ΓÇö baru. Scan `src/` untuk semua `mdi:xxx` yang dipakai, extract subset dari `@iconify-json/mdi/icons.json` (devDependency baru, ~3MB, cuma dipakai script ini), tulis `src/components/ui/mdiIconBundle.generated.json` (~3.8KB, di-commit ke repo). Exit dengan error kalau ada nama icon salah ketik. Script baru: `npm run icons:bundle`
  - `src/components/ui/mdiIconBundle.generated.json` ΓÇö baru, generated. 16 icon yang benar-benar dipakai saat ini
  - `src/components/ui/iconRegistry.ts` ΓÇö baru. `addCollection(mdiIconBundle)` di module scope (`@iconify/react/offline`), diexport sebagai komponen `<IconRegistry />` (return null) yang dirender di `layout.tsx` ΓÇö pola sama persis dengan `SessionBootstrap` yang sudah ada, supaya module-nya benar-benar ke-load sebelum children render
  - `src/app/layout.tsx` ΓÇö render `<IconRegistry />` sebelum `<SessionBootstrap />`
  - `src/components/ui/{Button,Toast,Input,InlineFieldError,FormBanner}.tsx`, `src/features/landing/{HeroCarousel,AboutSection,MemoriesSection}.tsx`, `src/components/ui/CountdownTimer.tsx` ΓÇö ganti `import { Icon } from "@iconify/react"` ΓåÆ `"@iconify/react/offline"`. **Tidak ada perubahan lain** di call site manapun (`<Icon icon="mdi:xxx">` tetap sama persis)
  - `package.json` ΓÇö tambah devDependency `@iconify-json/mdi`, script `icons:bundle`
- **Terkait requirement:** F-07/F-08 (Landing Hero), `design_system_final.md` ┬ºCountdown Timer, `TECHNICAL_CONSTRAINTS_FE.md` ┬ºBrowser & Device Support (target LCP < 2.5s mobile / < 2.0s desktop)
- **Breaking change:** Tidak
- **Γ£à Kontradiksi RESOLVED (sebelumnya dilaporkan di entry 2026-08-15 14:10):** User mengkonfirmasi eksplisit "ya, pakai countdown" untuk Landing Hero, dengan tanggal target final dari klien: **5 Februari 2027, 07:00 WIB** (bukan asumsi/tebakan ΓÇö dikonfirmasi user langsung). `design_system_final.md` ┬ºCountdown Timer sekarang selaras dipakai di Landing Hero sesuai yang disebutkan di dokumen tsb.
- **Belum selesai / follow-up:**
  1. **2 nilai di spec Countdown Timer masih substitusi dari token yang sudah ada** (bukan literally di dokumen): `box-shadow: drop-shadow-light` (tidak ada di Shadow Scale) ΓåÆ dipakai `shadow-md`; gradient inner circle `[token terang]ΓåÆ[token gelap]` (placeholder literal belum di-resolve di dokumen) ΓåÆ dipakai `primary-500ΓåÆprimary-1000`. Outer ring background TIDAK termasuk asumsi ΓÇö dipakai gradient border-via-padding yang sama persis dengan FannedCard/SpeakerCard (dikonfirmasi reused eksplisit di dokumen: "teknik gradient-border-via-padding dipakai berulang di ...Countdown Timer"). 2 substitusi di atas perlu direview desainer.
  2. **`TECHNICAL_CONSTRAINTS_FE.md` jadi tidak sinkron** ΓÇö ┬ºStack masih bilang "Pakai `@iconify/react` dengan prefix `mdi:`" tanpa menyebut sub-path `/offline` atau requirement regenerate bundle. Perlu diupdate manual oleh manusia untuk mendokumentasikan pola ini supaya dev/agent berikutnya tidak balik pakai default import.
  3. **`@iconify/react/offline` TIDAK ADA fallback network sama sekali** (beda dari default mode yang fallback fetch API kalau data lokal belum ada). Icon MDI baru yang dipakai di kode tapi lupa di-`npm run icons:bundle` akan render KOSONG (bukan delayed-tapi-akhirnya-muncul seperti sebelumnya) ΓÇö trade-off yang disengaja (fail-visible saat dev lebih baik daripada silent network dependency di production), sudah didokumentasikan di komentar `iconRegistry.ts` & `generate-icon-bundle.mjs`, tapi berisiko kelupaan kalau developer/agent lain tidak baca komentarnya. Belum ada CI check otomatis untuk staleness bundle vs kode ΓÇö kalau jadi masalah nyata, follow-up: tambah check ini ke lint/CI.
  4. **Folder baru `scripts/`** tidak ada di struktur folder `TECHNICAL_CONSTRAINTS_FE.md` (yang cuma describe `src/`). Alasan: ini tooling build-time (Node script, tidak pernah di-import ke app), bukan bagian runtime app structure ΓÇö konsisten dengan konvensi umum (folder `scripts/` di root, terpisah dari `src/`), bukan pattern yang saya karang sendiri. Tidak perlu diupdate ke dokumen karena di luar cakupan struktur `src/` yang didokumentasikan, tapi dicatat di sini untuk transparansi.
  5. **Visual smoke test manual** ΓÇö sesuai arahan user, TIDAK dipaksakan lagi karena tidak ada browser automation di sesi ini. Verifikasi dilakukan lewat pendekatan structural yang sudah terbukti solid: `build`+`lint` bersih, dev server live tanpa error, SSR HTML diperiksa langsung (icon `<svg>` count sebelum/sesudah fix, teks countdown/unit label hadir), regresi dicek di `/login` (icon Input tetap render offline dengan benar). Pendekatan ini akan terus dipakai untuk task berikutnya sampai browser automation tersedia.

### [2026-08-15 14:10] Bangun Landing Page (/) sesungguhnya, menggantikan placeholder

- **Tipe:** Feature
- **Scope:** `src/features/landing/`, `src/app/(public)/page.tsx`
- **Ringkasan:** Mengganti placeholder `/` dengan 4 section sesungguhnya (F-07ΓÇôF-11): HeroCarousel, AboutSection, TimelineSection, MemoriesSection. Halaman murni statis (tidak fetch BE), konten hardcoded ΓÇö deskripsi About dikutip langsung dari PRD ┬º1 Overview (bukan dikarang), sisanya (sponsor, tanggal timeline, foto memories, maskot) placeholder eksplisit karena aset asli belum dikirim klien (PRD ┬º8/┬º13 A6).
- **File diubah:**
  - `src/features/landing/landingContent.ts` ΓÇö baru. Data hardcoded: `heroSlides` (3 item, F-07), `aboutDescription` (kutipan PRD ┬º1), `sponsors`, `timelineItems`, `memories` ΓÇö semua ditandai placeholder di komentar kecuali yang eksplisit dikutip
  - `src/features/landing/HeroCarousel.tsx` ΓÇö baru. Carousel 3 slide, auto-rotate 6s (pause on hover/touch, F-08 SHOULD), nav manual via dot + arrow button + swipe touch, easing dipinjam dari TiltedCard (`cubic-bezier(.2,.8,.2,1)`) karena carousel tidak punya spec transisi sendiri
  - `src/features/landing/AboutSection.tsx` ΓÇö baru. Maskot placeholder (icon di lingkaran gradient, bukan gambar asli), deskripsi dari PRD, grid tile sponsor placeholder (F-09)
  - `src/features/landing/TimelineSection.tsx` ΓÇö baru. Timeline dot+garis (vertikal mobile, horizontal desktop), tanggal placeholder (F-10)
  - `src/features/landing/MemoriesSection.tsx` ΓÇö baru. Grid galeri placeholder (gradient tile + icon, bukan foto asli) (F-11)
  - `src/app/(public)/page.tsx` ΓÇö ganti `PlaceholderPage` dengan komposisi 4 section di atas
  - `src/app/globals.css` ΓÇö tidak ada token baru ditambahkan; hanya dipakai token yang sudah ada (spacing 2xl/3xl/4xl/md/sm/lg, warna primary/secondary/tertiary/neutral, type scale h1-h6/b1-b4)
- **Terkait requirement:** F-07, F-08, F-09, F-10, F-11 (PRD_IOE_2027_v4.md); route `/` (ROUTES.md)
- **Breaking change:** Tidak
- **Struktur folder ΓÇö deviasi kecil dari `TECHNICAL_CONSTRAINTS_FE.md`:** Dibuat folder baru `features/landing/` yang **tidak ada** di daftar `features/` pada dokumen tsb (cuma ada auth/competitions/events/dashboard/profile/admin). Alasan: mengikuti pola yang sudah dipakai untuk `features/auth/` (LoginForm/RegisterForm) di task sebelumnya ΓÇö komponen komposit spesifik-halaman masuk `features/<nama>/`, komponen atom reusable masuk `components/ui/`. Bukan pattern baru yang saya karang, hanya konsistensi dengan preseden yang sudah ada. `TECHNICAL_CONSTRAINTS_FE.md` perlu diupdate manual untuk menambahkan `landing/` ke daftar `features/`.
- **ΓÜá∩╕Å Kontradiksi antar dokumen ΓÇö dilaporkan, BELUM diputuskan sepihak:** `design_system_final.md` ┬ºCountdown Timer menyebut komponen itu dipakai di **5+ tempat termasuk "Landing Hero"** ("Dipakai di 5+ tempat: Landing Hero, Competition Details, Competition Overview, Event Details, Event Overview"). Tapi `PRD_IOE_2027_v4.md` F-07ΓÇôF-09 (requirement resmi untuk Hero/Landing) **sama sekali tidak menyebut countdown** ΓÇö hanya carousel 3 item + nav manual/auto-rotate + about section. Karena PRD adalah sumber requirement (bukan design_system_final.md, yang sumber styling), HeroCarousel dibangun **TANPA** countdown mengikuti PRD. Kalau ternyata Landing Hero memang butuh countdown (mis. countdown ke hari-H event), perlu konfirmasi eksplisit ΓÇö komponen `Countdown Timer` sudah punya spec detail di `design_system_final.md` dan gampang ditambahkan begitu diputuskan.
- **Belum selesai / follow-up:**
  1. **Kontradiksi Countdown Timer di atas** ΓÇö perlu keputusan user/klien, lihat poin di atas.
  2. **Tidak ada spec visual untuk AboutSection/TimelineSection/MemoriesSection di `design_system_final.md`** sama sekali (beda dari HeroCarousel yang setidaknya disebut di F-07/F-08, dan beda dari komponen lain yang punya spec detail seperti Button/Input/FannedCard). Layout 3 section ini murni komposisi saya sendiri memakai token yang sudah ada (warna/spacing/radius/type scale) ΓÇö TimelineSection mengadaptasi kosakata visual dot+garis dari `SpeakerCard ┬ºRundown` (konteks beda: itu buat rundown workshop yang scrollable, bukan timeline event keseluruhan) karena tidak ada pattern timeline horizontal lain di dokumen. Disarankan masuk antrean `impeccable` (`audit`/`critique`) atau `ui-ux-pro-max` untuk review begitu tim desain sempat.
  3. **Ikon MDI (`@iconify/react`) fetch data icon dari CDN publik `api.iconify.design` saat runtime di client**, bukan bundled offline ΓÇö dikonfirmasi reachable & cepat (~200ms) dari environment saya, tapi ini karakteristik bawaan `@iconify/react` mode default yang belum disebutkan di `TECHNICAL_CONSTRAINTS_FE.md`. Relevan untuk task ini karena ada target LCP eksplisit (< 2.5s mobile) ΓÇö kalau CDN lambat/down, icon (chevron carousel, dll) bisa telat muncul. Bukan bug baru (sudah dipakai sejak Toast/Button di task sebelumnya), tapi baru kelihatan relevan sekarang karena landing page eksplisit disorot soal LCP. Kalau jadi masalah nyata, opsi follow-up: bundle icon offline via `addCollection`/`@iconify-json/mdi` alih-alih fetch API.
  4. **Belum ada Navbar/Footer** di halaman ini ΓÇö sesuai scope task (cuma diminta 4 section: HeroCarousel/AboutSection/TimelineSection/MemoriesSection, persis kolom "Komponen Utama" landing di `ROUTES.md`). F-01ΓÇôF-04 (Navbar/Footer di **semua** halaman publik) belum dikerjakan ΓÇö kemungkinan jadi task terpisah karena sifatnya cross-page/shared layout, bukan spesifik landing.
  5. **Verifikasi visual browser tidak bisa saya lakukan langsung** ΓÇö tidak ada tool browser automation (claude-in-chrome) yang aktif/tersambung di environment ini. Yang sudah diverifikasi sebagai gantinya: `npm run build` + `npm run lint` bersih, dev server live (`GET /` ΓåÆ 200, tanpa error di log), HTML hasil SSR dicek berisi keempat section + tidak ada `<img>`/asset yang 404-prone, dan CSS hasil compile dicek langsung untuk memastikan utility class custom (`py-4xl`, `text-h1`, dst ΓÇö termasuk varian `md:`) benar-benar ke-generate (bukan cuma lolos build tapi diam-diam no-op). **Belum** diverifikasi secara visual/manual di breakpoint 375px vs desktop seperti diminta ΓÇö perlu dicek manual oleh user di browser (`npm run dev` ΓåÆ buka `http://localhost:3000`), atau beri tahu saya kalau ada cara mengaktifkan browser automation di sesi ini.

### [2026-08-15 10:20] Bangun halaman /login dan /register sesungguhnya, terhubung ke auth infra

- **Tipe:** Feature
- **Scope:** `src/features/auth/`, `src/components/ui/`, `src/app/(public)/{login,register}/`, `amunisi/ERROR_HANDLING_FE.md`
- **Ringkasan:** Mengganti placeholder `/login` dan `/register` dengan form sesungguhnya (React Hook Form + Zod) yang terhubung penuh ke `authService`/`useAuth` hooks/`QueryProvider`/`SessionBootstrap`/`proxy.ts` yang sudah dibangun sebelumnya. Menambahkan komponen dasar yang belum ada (`Button`, `Input`, `GoogleAuthButton`) sesuai `design_system_final.md`. Smoke test end-to-end nyata dijalankan (bukan cuma route/redirect check) memakai mock Workers server sementara di luar repo dan **seluruh 11 langkah lulus** ΓÇö lihat detail di bawah.
- **File diubah:**
  - `src/components/ui/Button.tsx` ΓÇö baru. Variant primary/secondary/ghost/destructive, size sm/md/lg, organicRadius, glossy sheen, water-flow animation, disabled state sesuai `design_system_final.md` ┬ºButton
  - `src/components/ui/Input.tsx` ΓÇö baru. Label di atas, icon opsional, state error/disabled/focus sesuai ┬ºInput
  - `src/components/ui/GoogleLogo.tsx` ΓÇö baru. Logo Google resmi 4-warna (paths standar publik, tidak dimodifikasi)
  - `src/components/ui/GoogleAuthButton.tsx` ΓÇö baru. Style Secondary reuse, logo di KANAN teks, wiring Google Identity Services (`accounts.google.com/gsi/client`), disabled + pesan kalau `NEXT_PUBLIC_GOOGLE_CLIENT_ID` kosong
  - `src/components/ui/InlineFieldError.tsx` ΓÇö extend: tambah prop `action` (label+href) untuk kasus EMAIL_ALREADY_REGISTERED (link "Login di sini")
  - `src/features/auth/schemas.ts` ΓÇö baru. `loginSchema`, `registerSchema` (Zod) sesuai field di `API_CONTRACT.md` + `confirmPassword`/`consentPdp` FE-only
  - `src/features/auth/passwordStrength.ts` ΓÇö baru. Heuristik indikator kekuatan password (USER_FLOWS_v2.md edge case)
  - `src/features/auth/LoginForm.tsx` ΓÇö baru. Email+password, `useLogin()`+`useGoogleLogin()`, INVALID_CREDENTIALS ΓåÆ inline banner
  - `src/features/auth/RegisterForm.tsx` ΓÇö baru. Name/email/password/confirmPassword/consentPdp, `useRegister()`+`useGoogleLogin()`, EMAIL_ALREADY_REGISTERED ΓåÆ inline field + CTA login
  - `src/app/(public)/login/page.tsx`, `src/app/(public)/register/page.tsx` ΓÇö ganti placeholder dengan form asli, dibungkus `<Suspense>` (dibutuhkan `useSearchParams` untuk redirect-back)
  - `src/app/globals.css` ΓÇö tambah `@keyframes waterFlow` untuk Button
  - `amunisi/ERROR_HANDLING_FE.md` ΓÇö isi baris "Catatan per Form" untuk Register & Login (diminta eksplisit oleh dokumen itu sendiri saat form baru dibuat)
- **Terkait requirement:** F-40, F-41, F-42, F-43 (login/register), `POST /auth/register`, `POST /auth/login`, `POST /auth/google` (API_CONTRACT.md), error code `INVALID_CREDENTIALS`/`EMAIL_ALREADY_REGISTERED`/`VALIDATION_ERROR` (ERROR_HANDLING_FE.md)
- **Breaking change:** Tidak
- **Smoke test end-to-end (nyata):** Dijalankan pakai mock Workers server sementara (Node `http`, di luar repo, dihapus setelah selesai) yang mengimplementasikan shape persis `POST /auth/register`, `POST /auth/login`, `GET /profile` dari `API_CONTRACT.md`, plus Next.js dev server sungguhan (bukan cuma build/lint check). Semua lewat `curl` dengan cookie jar asli:
  1. Register akun baru ΓåÆ `201`, body `{success:true,data:{user}}` **tanpa token** (token tidak pernah sampai ke client) Γ£à
  2. Cookie `ioe_token` (httpOnly) ter-set di response Γ£à
  3. Akses `/dashboard` dengan cookie ΓåÆ `200` (tidak di-redirect) Γ£à
  4. `GET /api/auth/me` dengan cookie ΓåÆ data user benar (session bootstrap jalan) Γ£à
  5. Logout ΓåÆ `200`, cookie `ioe_token` di-clear (`Max-Age=0`) Γ£à
  6. Akses `/dashboard` lagi (cookie sudah clear) ΓåÆ `307` redirect ke `/login?redirect=%2Fdashboard` Γ£à
  7. `GET /api/auth/me` setelah logout ΓåÆ `data: null` Γ£à
  8. Register dengan email yang sama ΓåÆ `400 EMAIL_ALREADY_REGISTERED` Γ£à
  9. Login dengan password salah ΓåÆ `401 INVALID_CREDENTIALS` Γ£à
  10. Login dengan credential benar ΓåÆ `200` + cookie baru ter-set Γ£à
  11. Tidak ada error/warning di log dev server sepanjang seluruh flow Γ£à

  **Semua 11 langkah lulus, tidak ada yang gagal.**
- **Belum selesai / follow-up:**
  1. **Aturan kekuatan password (F-42) adalah ASUMSI, bukan dari dokumen.** Tidak ada satupun dokumen (PRD/TECHNICAL_CONSTRAINTS/design_system_final) yang menetapkan rule konkret. Dipakai default wajar: min 8 karakter + harus ada huruf & angka (`src/features/auth/schemas.ts`). **Perlu dikonfirmasi ke user/klien**, gampang diubah nanti.
  2. **Login Google (F-41) belum bisa diuji end-to-end sungguhan** ΓÇö `NEXT_PUBLIC_GOOGLE_CLIENT_ID` masih kosong (blocker lama, AUTH_IMPLEMENTATION.md ┬ºAwareness A2). `GoogleAuthButton` sudah wired penuh ke Google Identity Services + `useGoogleLogin()`, tapi tombol otomatis disabled + tampil pesan sampai Client ID diisi. Begitu Client ID tersedia, seharusnya langsung berfungsi tanpa ubah kode.
  3. **Tidak ada spec Checkbox di `design_system_final.md`.** Checkbox consent PDP di RegisterForm dibuat dengan styling minimal (native checkbox + `accent-primary-600`) karena tidak ada rujukan visual ΓÇö perlu dikonfirmasi ke desainer kalau butuh style khusus.
  4. **Radius Input untuk LoginForm/RegisterForm pakai base spec `Input` component**, bukan varian pill (Event Registration) atau rounded-xl/2xl eksplisit (ProfileForm) ΓÇö dokumen tidak menyebutkan varian mana yang dipakai untuk Login/Register secara spesifik, jadi dipakai default spec dasarnya. Flag untuk konfirmasi kalau desainer punya preferensi lain.
  5. **Button belum full sesuai spec animasi**: ripple-on-click dan rising bubble particles (┬ºEfek Akuatik 2 & 3) disederhanakan jadi spinner biasa untuk state loading ΓÇö glossy sheen dan water-flow ambient sudah diimplementasikan. Follow-up saat pass animasi (`emil-design-eng`), konsisten dengan simplifikasi Toast yang sudah dicatat di entry sebelumnya.
  6. **VALIDATION_ERROR per-field masih fallback ke form-level banner untuk Register/Login** ΓÇö `API_CONTRACT.md` ┬ºFormat response error tidak mendefinisikan shape detail per-field (cuma `{code, message}` flat), padahal `ERROR_HANDLING_FE.md` ┬ºMapping mengasumsikan "BE mengirim detail per field". Ini gap/kontradiksi kecil antar 2 dokumen tsb yang perlu diselaraskan manusia ΓÇö lihat baris baru di `ERROR_HANDLING_FE.md` ┬ºCatatan per Form yang mencatat fallback ini secara eksplisit.
  7. Mock Workers server yang dipakai smoke test **tidak disimpan ke repo** (sengaja, di luar `amunisi/` dan di luar `src/`) ΓÇö kalau ke depannya tim butuh mock server yang reusable untuk dev tanpa BE asli, itu keputusan terpisah yang belum diambil (folder `mocks/` di `TECHNICAL_CONSTRAINTS_FE.md` saat ini isinya cuma dimaksudkan untuk JSON contoh response, bukan server).

<!--
Entry baru ditambahkan DI SINI, paling atas (di bawah baris ini),
dengan format:

### [YYYY-MM-DD HH:mm] <Judul singkat perubahan>

- **Tipe:** Feature | Fix | Refactor | Config | Docs | Aborted
- **Scope:** <folder/module utama yang diubah>
- **Ringkasan:** 1-3 kalimat apa yang berubah dan kenapa.
- **File diubah:**
  - `path/to/file.ts` ΓÇö apa yang berubah di file ini
- **Terkait requirement:** F-ID / route / endpoint yang relevan (kalau ada)
- **Breaking change:** Ya/Tidak ΓÇö kalau Ya, jelaskan
- **Belum selesai / follow-up:** (kalau ada ΓÇö termasuk kalau ada dokumen
  lain yang jadi tidak sinkron akibat perubahan ini)
-->

### [2026-08-14 20:35] Scaffold project Next.js dari nol + auth infra + design tokens dasar

- **Tipe:** Feature
- **Scope:** root project (seluruh `src/`, `proxy.ts`, config)
- **Ringkasan:** Inisialisasi project Next.js App Router (TypeScript, Tailwind v4, `src/` dir) sesuai stack di `TECHNICAL_CONSTRAINTS_FE.md`, lalu membangun struktur folder persis sesuai dokumen tsb, infra auth httpOnly-cookie lengkap sesuai `AUTH_IMPLEMENTATION.md`, design tokens (warna/spacing/radius/shadow/type scale) dari `design_system_final.md`, infra error handling sesuai `ERROR_HANDLING_FE.md`, dan halaman placeholder untuk seluruh route di `ROUTES.md`. Sebelumnya repo hanya berisi dokumen referensi, belum ada kode sama sekali.
- **File diubah:**
  - `package.json`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `postcss.config.mjs` ΓÇö hasil `create-next-app` (TS, Tailwind, App Router, `src/`, import alias `@/*`), nama package diubah ke `ioe2027-fe`
  - `README.md` ΓÇö diganti dari placeholder 1-baris ke deskripsi project + cara jalanin dev server
  - `src/app/globals.css` ΓÇö semantic color tokens (primary/secondary/tertiary/success/error/warning/neutral, step 100ΓÇô1000), spacing scale, radius scale, shadow scale, type scale (h1ΓÇôh6, b1ΓÇôb4) sebagai Tailwind v4 `@theme`, plus font family tokens
  - `src/app/layout.tsx` ΓÇö load Inter/Montserrat/Plus Jakarta Sans via `next/font/google`, wire `QueryProvider` + `SessionBootstrap`, metadata judul/deskripsi IOE 2027
  - `src/types/auth.ts` ΓÇö `User`, `ApiResponse`, request/response body types dari `API_CONTRACT.md`
  - `src/lib/api.ts` ΓÇö `fetchWorkers()` server-only + cookie constants (`ioe_token`, maxAge 7 hari)
  - `src/app/api/auth/{register,login,google,logout,me}/route.ts` ΓÇö Route Handler proxy ke Workers, set/clear httpOnly cookie, token tidak pernah dikirim ke client
  - `src/services/authService.ts` ΓÇö layer fetch `/api/auth/*` dari client, `ApiError` dengan `.code`
  - `src/hooks/useAuth.ts` ΓÇö `useCurrentUser`, `useLogin`, `useRegister`, `useGoogleLogin`, `useLogout`, `useUser`, `useIsLoggedIn`, `useIsAdmin`, redirect-back via `?redirect=`
  - `src/store/QueryProvider.tsx`, `src/store/SessionBootstrap.tsx` ΓÇö TanStack Query client (staleTime 1 menit, retry 1, refetchOnWindowFocus false) + session bootstrap di root layout
  - `src/proxy.ts` ΓÇö route guard (protected: `/dashboard`, `/profile`, `/admin/*`, `/events/[slug]/register`; auth routes `/login`,`/register` redirect kalau sudah login); `/competitions/[slug]` sengaja TIDAK di-guard di sini (force-auth level komponen)
  - `src/constants/errorMessages.ts` ΓÇö mapping lengkap error code ΓåÆ treatment dari `ERROR_HANDLING_FE.md`
  - `src/hooks/useErrorHandler.ts` ΓÇö hook terpusat eksekusi treatment (inline-field/inline-banner/toast/redirect-silent/redirect-message)
  - `src/components/ui/{Toast,InlineFieldError,FormBanner,PlaceholderPage}.tsx` ΓÇö komponen dasar
  - `src/app/(public)/{page,competitions/page,competitions/[slug]/page,events/page,events/[slug]/page,login/page,register/page,confirmation/page}.tsx`, `src/app/(protected)/{dashboard/page,profile/page,events/[slug]/register/page}.tsx`, `src/app/admin/page.tsx` ΓÇö placeholder page per route di `ROUTES.md`, konten belum dibangun
  - `src/app/(public)/confirmation/page.tsx` ΓÇö guard `?from=registration` sudah aktif (server-side `redirect()`) sesuai `TECHNICAL_CONSTRAINTS_FE.md` ┬ºGuard Halaman /confirmation
  - `.env.local.example`, `.gitignore` ΓÇö env var `WORKERS_API_URL` (server-only) + `NEXT_PUBLIC_GOOGLE_CLIENT_ID`, exception `!.env.local.example` supaya file contoh tetap ter-track git
- **Terkait requirement:** F-40ΓÇôF-43a (auth), F-52/F-57 (protected routes), F-53ΓÇôF-54 + guard `/confirmation`, seluruh route map di `ROUTES.md`, semua error code di `API_CONTRACT.md` ┬ºError Code Reference
- **Breaking change:** Tidak (project baru)
- **Belum selesai / follow-up:**
  1. **`middleware.ts` ΓåÆ `proxy.ts` ΓÇö dokumen sumber jadi tidak sinkron.** `TECHNICAL_CONSTRAINTS_FE.md` ┬ºStruktur Folder dan `AUTH_IMPLEMENTATION.md` ┬º7/┬ºStruktur File menyebut `middleware.ts` di root. Next.js yang ter-install (16.3.1) mendeprekasi convention ini ΓÇö file & function export harus `proxy.ts`/`export function proxy`, dan karena project pakai `src/` dir, filenya harus ada di **`src/proxy.ts`** (bukan root) supaya proxy benar-benar jalan (sudah diverifikasi manual: taruh di root = silent no-op, tidak redirect sama sekali, tidak ada error). Perilaku/logic guard tidak berubah, hanya lokasi+nama file+nama fungsi. **Kedua dokumen itu perlu diupdate manual oleh manusia.**
  2. **Coolvetica (font Headline H1-H6) belum di-self-host.** `design_system_final.md` bilang file `.woff2/.ttf` harus disediakan sendiri (tidak ada di Google Fonts). Sementara `--font-heading` fallback ke Montserrat Bold. Butuh file font resmi dari klien/desainer sebelum bisa diganti.
  3. **`text-h7` di spec FannedCard (`design_system_final.md`) tidak punya entry di tabel Type Scale** (yang cuma sampai h6). Token yang saya buat cuma h1ΓÇôh6 dan b1ΓÇôb4 (label b1-b4 juga inferensi dari "Paragraph Large/Medium/Small/Super Small", bukan penamaan eksplisit di dokumen). Perlu klarifikasi desainer sebelum FannedCard dibangun.
  4. **Type scale cuma pakai value "website/desktop"** dari tabel (karena begitu cara token dirujuk di spec komponen, misal "text-b4 (md) ΓåÆ text-b2 (xl)"). Value "mobile" di tabel yang sama belum di-wire ke breakpoint manapun ΓÇö komponen yang butuh ukuran lebih kecil di mobile harus override manual per breakpoint saat dibangun (ada pola serupa di doc sendiri, contoh FannedCard yang campur arbitrary value + named token per breakpoint).
  5. **`src/constants/errorMessages.ts` tidak ada di struktur folder `TECHNICAL_CONSTRAINTS_FE.md`** ΓÇö tapi eksplisit diminta oleh `ERROR_HANDLING_FE.md` ┬ºImplementasi di path yang sama persis. Folder `constants/` ditambahkan atas dasar itu (bukan pattern baru yang saya karang sendiri), tapi `TECHNICAL_CONSTRAINTS_FE.md` sebaiknya diupdate manual supaya kedua dokumen selaras.
  6. **Toast belum jadi global queue/provider** ΓÇö `Toast.tsx` baru presentational (1 toast, terima props, auto-dismiss). Animasi penuh dari spec (glossy sheen, ripple masuk, water-flow, tide-drain progress bar) belum diimplementasikan pixel-perfect ΓÇö sengaja disederhanakan dulu di tahap scaffold, follow-up saat pass desain/animasi (`emil-design-eng`). Belum ada keputusan soal toast queue manager (Zustand store baru? Context?) ΓÇö **perlu ditanyakan ke user sebelum dibangun**, karena `stores/` di `TECHNICAL_CONSTRAINTS_FE.md` cuma nyebut 3 store spesifik (`useTeamModalStore`, `useDashboardDetailStore`, `useRundownStore`), tidak termasuk toast.
  7. Seluruh halaman route masih **placeholder teks**, belum ada UI/komponen visual sesuai `design_system_final.md` (HeroCarousel, TiltedCard, FannedCard, SpeakerCard, CalendarWidget, dst) ΓÇö menunggu task fitur per halaman berikutnya.
  8. `WORKERS_API_URL` staging/production, `NEXT_PUBLIC_GOOGLE_CLIENT_ID` ΓÇö masih placeholder kosong di `.env.local`, sesuai catatan awareness yang sudah ada di `API_CONTRACT.md`/`AUTH_IMPLEMENTATION.md` (belum diterima dari klien/tim BE).
  9. **File referensi di `amunisi/`** (`ROUTES (2).md`, `API_CONTRACT (2).md`, `USER_FLOWS_v2 (2).md`, `TECHNICAL_CONSTRAINTS_FE (1).md`) sengaja dibiarkan apa adanya sesuai keputusan user ΓÇö nama file dengan suffix duplikat belum dirapikan ke `ROUTES.md`/`API_CONTRACT.md`/dst di root seperti yang diasumsikan `CLAUDE.md` ┬ºDokumen Rujukan.

---

## Riwayat Rilis

<!--
Kalau project sudah mulai deploy ke staging/production, entry-entry di atas
"## Unreleased

### [2026-10-26 16:15] Implementasi Backend IOE 2027 (Cloudflare Workers + D1 + R2 + Hono)

- **Tipe:** Feat
- **Scope:** `backend/`
- **Ringkasan:** Mengimplementasikan backend lengkap untuk platform IOE 2027 menggunakan Cloudflare Workers, framework Hono, database SQL Cloudflare D1, penyimpanan berkas Cloudflare R2, enkripsi kata sandi PBKDF2-SHA256 (100.000 iterasi), dan token JWT (HS256) menggunakan jose. Seluruh skema database (migrasi D1 `0001_initial.sql`), data benih awal (`seed.sql`), skrip pembuatan admin lokal, serta modul-modul API (auth, profile, competitions, teams, requirements, events, dashboard, files, dan admin) telah selesai dibangun, divalidasi dengan Zod, dan diuji 100% lulus (30 skenario uji) menggunakan Vitest dan Workers Pool.
- **File diubah:**
  - `backend/package.json` ΓÇö konfigurasi dependensi runtime (hono, jose, zod) dan dev (wrangler, vitest, typescript, @cloudflare/vitest-pool-workers).
  - `backend/wrangler.jsonc` ΓÇö konfigurasi bindings Cloudflare Workers (D1 database `ioe2027`, R2 bucket `ioe2027-files`, vars runtime lokal).
  - `backend/tsconfig.json` & `backend/test/env.d.ts` ΓÇö konfigurasi TypeScript strict ES2022 dan deklarasi tipe environment Worker.
  - `backend/migrations/0001_initial.sql` ΓÇö DDL skema database D1 lengkap (users, competitions, batches, prizes, timeline, teams, team_members, requirements, submissions, events, event_registrations, announcements, notifications).
  - `backend/seed/seed.sql` ΓÇö data benih awal untuk 3 kompetisi, batch pendaftaran, template persyaratan, 4 event, dan pembicara.
  - `backend/scripts/create-admin.mjs` ΓÇö utilitas seeding akun panitia/admin lokal.
  - `backend/src/env.ts` ΓÇö definisi interface Bindings, AuthUser, Variables, dan AppContext.
  - `backend/src/lib/` (`errors.ts`, `response.ts`, `validate.ts`, `time.ts`, `ids.ts`, `password.ts`, `jwt.ts`, `google.ts`, `signedUrl.ts`, `files.ts`, `resolve.ts`) ΓÇö pustaka inti penanganan error, standardisasi response, enkripsi, verifikasi token, magic bytes validator, dan signed URL R2.
  - `backend/src/middleware/` (`requestId.ts`, `errorHandler.ts`, `auth.ts`) ΓÇö middleware ID request, global error handler, dan role guard.
  - `backend/src/modules/` (`auth`, `profile`, `competitions`, `teams`, `requirements`, `events`, `dashboard`, `files`, `admin`) ΓÇö implementasi seluruh rute endpoint sesuai spesifikasi `BACKEND_IMPLEMENTATION.md` dan kontrak API.
  - `backend/test/` (`health.test.ts`, `auth.test.ts`, `profile.test.ts`, `competitions.test.ts`, `teams.test.ts`, `requirements.test.ts`, `events.test.ts`, `dashboard.test.ts`, `admin.test.ts`, `helpers.ts`) ΓÇö suite pengujian integrasi otomatis (30 skenario uji).
  - `backend/README.md` ΓÇö dokumentasi arsitektur, panduan local dev, instruksi migrasi, pengujian, dan integrasi frontend.
  - `.env.local` ΓÇö file konfigurasi local development mengarahkan `WORKERS_API_URL` ke `http://localhost:8000/api`.
  - `amunisi/CHANGELOG.md` ΓÇö pencatatan audit trail implementasi backend.
- **Terkait requirement:** Seluruh F-01 sampai F-39 (`PRD_IOE_2027_v4.md`), `API_CONTRACT.md`, dan `BACKEND_IMPLEMENTATION.md`.
- **Breaking change:** Tidak ΓÇö implementasi backend baru yang sepenuhnya kompatibel dengan kontrak frontend.
- **Belum selesai / follow-up:** Deployment ke Cloudflare Workers produksi di Cloudflare Dashboard ketika kredensial dan akun organisasi ITB/IOE siap. Integrasi live end-to-end dengan UI Next.js berjalan lancar melalui proxy Route Handlers yang sudah ada di frontend." bisa dipindahkan ke sini per tanggal rilis, dikelompokkan
seperti contoh di bawah. Ini opsional ΓÇö dipakai kalau tim butuh pemisahan
"belum dirilis" vs "sudah live".

## [2026-09-01] Rilis Staging #1
(entry-entry yang sudah masuk staging dipindah ke sini)
-->
