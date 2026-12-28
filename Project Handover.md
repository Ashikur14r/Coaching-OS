# CoachingOS
## Complete Project Handover Document

**Project:** CoachingOS  
**Product type:** Student Progress & Parent Communication System  
**Initial market:** Small coaching centers in Bangladesh  
**Target center size:** Approximately 50–100 students  
**Primary interface language:** Bangla  
**Development approach:** Hybrid (AI-assisted development with human understanding and review)  
**Document status:** Pilot-Ready Product & Technical Handover  
**Version:** 1.1

---

# 1. Project Overview

## 1.1 What is CoachingOS?

CoachingOS is a Bangla-first web application designed for small coaching centers in Bangladesh.

Many small coaching centers manage student attendance, examination results, and academic progress using notebooks and paper records.

This creates several problems:

- Student records are difficult to organize.
- Guardians cannot easily track their children's progress.
- Teachers and owners may struggle to maintain accurate records.
- Communicating examination results and attendance takes time.
- Historical student performance is difficult to review.

CoachingOS aims to solve these problems through a simple digital system.

### Core product promise

**Help coaching centers manage student progress digitally and allow guardians to understand their children's academic progress easily.**

The product should prioritize simplicity, usability, and reliability over a large number of features.

## 1.2 Product positioning

**CoachingOS: A Student Progress & Parent Communication System for Small Coaching Centers.**

This is not intended to be a full educational ERP initially.

The first version will focus on:

1. Student management
2. Batch management
3. Attendance tracking
4. Examination results
5. Teacher feedback
6. Guardian access
7. Monthly progress reports

---

# 2. Target Users

CoachingOS has three primary user roles.

## 2.1 Owner / Admin

The coaching center owner or authorized administrator manages the entire center.

Responsibilities:

- Manage coaching center information.
- Add and manage teachers.
- Register students.
- Create classes and batches.
- Assign teachers to batches.
- Link guardians with students.
- View attendance across all batches.
- Take or correct attendance.
- Monitor examination results.
- View student progress.
- Monitor teacher activity.

## 2.2 Teacher

Teachers manage the academic records of their assigned batches.

Responsibilities:

- View assigned batches.
- View students in assigned batches.
- Take daily attendance.
- Submit attendance.
- Add examination records.
- Enter subject-wise marks.
- Add individual student feedback.
- View their own activity history.

Teachers should not have unrestricted access to other teachers' batches or administrative functions.

## 2.3 Guardian

Guardians can monitor the academic progress of their linked children.

Responsibilities:

- View their children's attendance.
- View examination results.
- Read teacher feedback.
- View monthly progress reports.
- Switch between multiple linked children.

Each guardian should have an individual account.

One guardian account may be linked to multiple students.

A student may also be linked to multiple guardians, where necessary.

Guardians must never be able to access another family's student information.

---

# 3. Product Decisions Already Made

The following decisions are approved and should be treated as the current product baseline.

| Area | Decision |
|---|---|
| Product | Student Progress & Parent Communication System |
| Target market | Small coaching centers |
| Initial student capacity | 50–100 students |
| Primary language | Bangla |
| UI design | Simple, visual, card-based |
| Primary device | Smartphone |
| User roles | Admin, Teacher, Guardian |
| Attendance | Both teachers and admins |
| Guardian access | Individual accounts and multiple children per account |
| Payment responsibility | Coaching center owner |
| Guardian subscription | Free |
| Teacher access | Provided by coaching center |
| Initial deployment | Web application |
| Development approach | Hybrid AI-assisted development |

## 3.1 Attendance decision

Both teachers and admins can take attendance according to their permissions.

- Attendance is recorded per **class session** (if a batch has one class per day, attendance is taken once; if multiple classes occur on the same day, each class session has its own attendance).
- Teachers can take attendance for their assigned batches.
- Attendance can **only be taken and edited on the same calendar day** (Asia/Dhaka). On the same day, Teachers can edit submitted attendance until `edit_deadline_at` (class end time) and Admins can edit anytime on that day; once the day ends, historical attendance is permanently locked for everyone (with full audit history).
- Admins can take and correct attendance for any batch at any time.
- Attendance entry defaults all students to **Present (`উপস্থিত`)** so teachers can mark **Absent (`অনুপস্থিত`)** with a single tap and review a clear summary before submitting.
- The system automatically records who submitted attendance and when.
- Every correction (by teacher or admin) must be traceable in `attendance_history`.

## 3.2 Guardian and Teacher account & login decision

Support both individual guardian accounts and multiple children under one account.

- **Login method:** Phone number is the **default** login identifier (especially for guardians), with an easy option to switch to **Email** login. Both teachers and guardians can log in using either phone number or email, and update them later.
- **No SMS OTP in MVP:** Accounts are created by the Admin with a phone number (and/or email) and an initial password (which users can change after login).
- **Phone normalization:** The system automatically converts Bangla digits (`০-৯` → `0-9`) and normalizes Bangladesh phone formats (`01...`, `8801...`, `+8801...`).
- **Easy onboarding without SMS:** After creating an account, Admin gets a one-click **"লগইন তথ্য কপি করুন"** button to share login details via WhatsApp/Messenger/SMS manually.

Examples:

- One parent with two children can use one account.
- Two guardians can have separate accounts linked to the same child.

## 3.3 Payment decision

The coaching center owner pays for the subscription.

- Teachers get access through the center.
- Guardians get free access.
- Do not implement guardian subscription payments in the MVP.

---

# 4. MVP Scope

The MVP must be small enough to build, test, and deploy with one real coaching center.

## 4.1 Features included

### Authentication and user management

- Login and logout.
- User roles.
- Admin account.
- Teacher accounts.
- Guardian accounts.
- Role-based navigation.
- Secure account-to-center association.

### Coaching center management

- Center profile.
- Class management.
- Batch management.
- Teacher assignment.
- Student registration.

### Student management

- Student name.
- Student roll number.
- Class.
- Batch.
- Contact information where necessary.
- Guardian linking.
- Student status.

### Teacher management

- Teacher registration.
- Teacher profile.
- Assigned batches.
- Account activation and deactivation.

### Attendance management

- Daily attendance.
- Present and absent status.
- Batch-wise attendance.
- Teacher and admin attendance access.
- Attendance submission.
- Attendance correction.
- Attendance activity history.
- Monthly attendance summary.

### Examination and academic records

- Create examination.
- Add subject.
- Enter student marks.
- View subject-wise results.
- Add individual teacher comments.
- View academic history.

### Guardian portal

- Individual guardian login.
- Multiple children per guardian account.
- Attendance overview.
- Examination results.
- Teacher comments.
- Monthly progress report.

### Reporting

- Monthly attendance summary.
- Examination performance summary.
- Teacher feedback.
- Individual student progress report.

## 4.2 Features excluded from the MVP

Do not implement these unless real customer feedback establishes a clear need.

- Online payment collection.
- SMS notifications.
- WhatsApp integration.
- QR-based attendance.
- AI-powered student analysis.
- Native Android application.
- Native iOS application.
- Complex analytics.
- Full accounting system.
- Teacher payroll.
- Multi-branch management.
- Advanced homework management.
- Advanced syllabus tracking.

---

# 5. Main Application Workflows

## 5.1 Initial setup workflow

1. Owner creates an account.
2. Owner creates a coaching center profile.
3. Owner adds classes.
4. Owner creates batches.
5. Owner adds teachers.
6. Owner assigns teachers to batches.
7. Owner registers students.
8. Owner links guardians to students.
9. Teachers receive their login access.
10. Guardians receive their login access.

The system should make initial setup simple enough for a non-technical coaching owner.

## 5.2 Attendance workflow

This is one of the most important workflows in CoachingOS.

### Teacher workflow

1. Teacher logs in.
2. Teacher sees assigned batches.
3. Teacher selects a batch.
4. Teacher selects the attendance date.
5. The student list appears.
6. Teacher marks students Present or Absent.
7. Teacher reviews the attendance.
8. Teacher submits it.
9. The system saves the attendance records.
10. The guardian portal reflects the updated information.

### Admin workflow

1. Admin logs in.
2. Admin opens attendance management.
3. Admin selects a batch.
4. Admin selects a date.
5. Admin views or takes attendance.
6. Admin can correct existing attendance.
7. The system records every change.

### Attendance audit requirements

The system must automatically track:

- Original submitter.
- Original submission timestamp.
- Last editor.
- Last update timestamp.
- Previous attendance status.
- New attendance status.
- Reason for correction, where required.

Recommended record fields:

- `created_by`
- `created_at`
- `updated_by`
- `updated_at`

A separate attendance history table should preserve the individual changes.

**Important:** Use server-generated timestamps. Never rely on a teacher's device clock for audit records.

The system must prevent duplicate attendance submissions for the same student, batch, and date.

## 5.3 Academic workflow

1. Teacher or authorized admin creates an examination.
2. Examination is assigned to a class or batch.
3. Subjects and maximum marks are defined.
4. Teacher enters student marks.
5. Teacher adds optional individual comments.
6. Records are saved.
7. Guardians can view the published results.

Results should not become visible to guardians until they are published or explicitly made available by an authorized user.

## 5.4 Guardian workflow

1. Guardian logs in.
2. Guardian sees linked children.
3. Guardian selects a child.
4. Guardian sees the child's progress overview.
5. Guardian views attendance.
6. Guardian views examination results.
7. Guardian reads teacher feedback.
8. Guardian opens the monthly report.

The interface should explain information in plain Bangla rather than relying on percentages and technical terminology alone.

---

# 6. Bangla-First UI/UX Requirements

This is a core product requirement, not an optional design preference.

The initial target market includes rural and small-town coaching centers where users may have limited English proficiency or limited experience using digital applications.

## 6.1 Language

Bangla must be the default interface language.

Examples:

| English | Bangla |
|---|---|
| Dashboard | মূল পাতা |
| Attendance | হাজিরা |
| Students | শিক্ষার্থী |
| Teachers | শিক্ষক |
| Results | পরীক্ষার ফল |
| Performance | পড়াশোনার অগ্রগতি |
| Present | উপস্থিত |
| Absent | অনুপস্থিত |
| Submit | জমা দিন |
| Pending | বাকি আছে |
| Monthly Report | মাসিক প্রতিবেদন |
| Guardian | অভিভাবক |

Technical terms may appear where necessary, but important actions and instructions must be understandable in Bangla.

## 6.2 Typography

Recommended font:

- Noto Sans Bengali.

Requirements:

- Clear Bangla letter rendering.
- Comfortable font sizes.
- Good line spacing.
- Strong contrast.
- Avoid excessively small text.

## 6.3 Visual design (Ultra-Simple, Visual-First)

The UI must be **extremely simple and self-explanatory**—even a user who struggles to read long text or has never used a web app should immediately understand every screen from visual cues, cards, and unmistakable icons/signs.

Use:

- Large, clean visual cards with clear icons/signs (e.g., green `✓` for উপস্থিত, red `✗` for অনুপস্থিত, lock icon `🔒` for locked attendance, calendar icon for dates, trophy/star for results).
- One clear primary action per screen; avoid dense tables, crowded menus, or multi-step hidden drawers.
- Large touch-friendly buttons (minimum 48px tap height on mobile).
- Simple bottom/top navigation with icon + short Bangla label.
- Consistent status indicators (Color + Icon + Short Bangla word—never color alone).
- Readable student lists with big tap targets.
- Minimal forms with clear placeholders and smart defaults.
- Short, reassuring Bangla success and error messages (e.g., `"হাজিরা জমা হয়েছে ✓"`, `"সংযোগ পাওয়া যাচ্ছে না, আবার চেষ্টা করুন"`).
- Lightweight pages optimized for slower mobile internet (3G/4G) and print-friendly monthly reports (`window.print()` / Save as PDF).

## 6.4 Mobile-first design

The application must work well on:

- Android smartphones.
- Desktop computers.
- Laptops.
- Smaller mobile screens.

Teachers may use either phones or computers.

Guardians are expected to use smartphones where available.

The interface should not require users to understand complex menus or technical instructions.

## 6.5 Role-specific dashboards

Create three separate dashboard experiences:

**Admin dashboard**

- Total students.
- Total teachers.
- Today's attendance.
- Pending attendance.
- Recent activity.
- Main management shortcuts.

**Teacher dashboard**

- Assigned batches.
- Today's classes.
- Attendance shortcuts.
- Pending attendance.
- Recent academic activity.

**Guardian dashboard**

- Linked children.
- Attendance summary.
- Recent examination results.
- Teacher feedback.
- Monthly progress.

Do not expose admin functionality to teachers or guardians.

---

# 7. Recommended Technology Stack

Use a modern, maintainable stack that supports a small team and fast MVP development.

| Layer | Technology |
|---|---|
| Frontend | Next.js (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| UI components | shadcn/ui |
| Database | PostgreSQL (Neon — AWS Asia Pacific Singapore; provider-agnostic via Drizzle ORM) |
| ORM / Migrations | Drizzle ORM (provider-agnostic standard PostgreSQL) |
| Authentication | Server-side session auth (Phone default + Email + Password, no SMS OTP in MVP; compatible with both Neon and Supabase) |
| Hosting | Vercel |
| Version control | Git and GitHub |

## 7.1 Frontend

Use Next.js with TypeScript.

Requirements:

- Responsive application.
- Reusable components.
- Role-specific layouts.
- Consistent design system.
- Form validation.
- Loading, empty, and error states.

## 7.2 Backend, database, and data safety

Use standard **PostgreSQL** via **Drizzle ORM** so the database layer stays provider-agnostic (works identically on **Neon**, **Supabase**, or a self-hosted VPS simply by changing `DATABASE_URL`). The final choice between Neon and Supabase is intentionally deferred until Phase 2.

Key requirements:

- Multi-tenant data isolation (server-side authorization + PostgreSQL Row Level Security).
- Keep business logic and permission checks in trusted server-side code and database policies where appropriate.
- Do not rely on frontend-only access restrictions.
- **Data safety & backups:**
  - Use **soft deletes** for critical student, attendance, and examination records so accidental deletions can be recovered.
  - Provide a **1-click Admin backup/export** (JSON/CSV download) so coaching centers or the platform owner can save local backups anytime.
  - Set up automated scheduled PostgreSQL backups (`pg_dump`, e.g. via GitHub Actions) before going live with a pilot center.

## 7.3 Hosting

Initial deployment (SaaS multi-tenant model — individual coaching centers do NOT need to buy hosting or domains):

- Frontend: Vercel (Free tier initially).
- Database: Neon or Supabase PostgreSQL (Free tier initially; finalized in Phase 2).
- Source code: GitHub.

AWS and Docker are not mandatory for the first MVP.

Avoid unnecessary infrastructure complexity until the product has real customers and measurable usage.

---

# 8. Database Architecture Requirements

The application must support multiple coaching centers from the beginning, even if the first pilot uses only one center.

This is a multi-tenant application.

Every center-owned record must be associated with the correct coaching center.

## 8.1 Proposed database entities

The initial database design should include:

1. `profiles`
2. `coaching_centers`
3. `center_members`
4. `classes`
5. `batches`
6. `teacher_batch_assignments`
7. `students`
8. `guardians`
9. `student_guardians`
10. `attendance_sessions`
11. `attendance_records`
12. `attendance_history`
13. `examinations`
14. `subjects`
15. `exam_subjects`
16. `exam_results`
17. `teacher_comments`

This is a conceptual starting point, not a finalized SQL schema.

## 8.2 Important relationships

- One coaching center has multiple classes.
- One class can have multiple batches.
- One batch has multiple students.
- One teacher can be assigned to multiple batches.
- One student can have multiple guardians.
- One guardian can be linked to multiple students.
- One attendance session belongs to one batch and date.
- One attendance session contains multiple attendance records.
- One examination can contain multiple subjects.
- One student can have multiple examination results.
- Teachers can add comments for individual students.

## 8.3 Multi-tenant architecture

All center-specific data must be isolated.

Example:

- Center A must not access Center B's students.
- Center A's teacher must not access Center B's batches.
- A guardian must only access students linked to that guardian.

Enforce these restrictions through PostgreSQL Row Level Security and carefully designed server-side authorization.

Do not trust user-submitted `center_id`, `student_id`, or `role` values without verifying authorization.

## 8.4 Data integrity

Important database constraints should include:

- Unique student roll number within the appropriate class or batch scope.
- Unique attendance record per student per attendance session.
- Valid mark ranges.
- Required relationships between students, batches, and centers.
- Foreign key constraints.
- Appropriate indexes for frequently queried records.

Use database transactions where multiple related records must be written together.

---

# 9. Security and Privacy Requirements

CoachingOS handles student information and academic records. Security must be considered from the beginning.

Required controls:

- Secure authentication.
- Role-based authorization.
- Row Level Security.
- Center-level data isolation.
- Guardian-to-student access restrictions.
- Protected administrative functions.
- Server-side validation.
- Secure handling of environment variables.
- No service-role keys in frontend code.
- Audit logs for sensitive record changes.

Collect only the personal information necessary to operate the service.

Do not expose student contact information, guardian phone numbers, or academic records to unauthorized users.

Before onboarding real students, establish appropriate consent, data-handling, and account-recovery procedures with the coaching center.

---

# 10. Business Model

## 10.1 Revenue model

CoachingOS will operate as a B2B subscription service.

The coaching center owner pays for the service.

- Owner: Paid account.
- Teachers: Included access.
- Guardians: Free access.

## 10.2 Initial pricing hypothesis

These prices are proposed testing prices, not verified market rates.

| Plan | Monthly price | Intended customer |
|---|---:|---|
| Starter | ৳300 | Very small centers |
| Standard | ৳500 | Centers with 50–100 students |
| Growth | ৳800 | Larger centers |

## 10.3 First paid pilot

Proposed introductory offer:

**৳500 for the first month**

Includes:

- Up to 100 students.
- Up to 3 teachers.
- Student management.
- Batch management.
- Attendance management.
- Examination marks.
- Teacher comments.
- Guardian portal.
- Monthly progress reports.
- Basic onboarding support.

The pilot price and plan limits must be validated with actual coaching center owners.

Hosting, domain, support, and future SMS expenses must be considered before setting final commercial prices.

---

# 11. Customer Validation and Pilot Strategy

Do not assume that building the application automatically creates demand.

The product must be validated with actual users.

## 11.1 Initial customer target

Start with:

- Five local coaching centers.
- Approximately ten owner/teacher conversations.
- At least five guardian conversations.
- One potential paid pilot customer.

Use existing coaching center contacts to arrange initial interviews.

## 11.2 Important questions

Ask owners:

- How do you currently maintain student attendance?
- How do you record examination results?
- Do guardians regularly ask about student progress?
- How much time does record management take?
- What mistakes happen with the current system?
- Would you pay to solve this problem?
- Would you agree to a one-month paid pilot?

Ask teachers:

- Can you realistically update attendance after every class?
- How long does it take to record attendance?
- Would a mobile interface be easier?
- What information do you need to enter after an examination?

Ask guardians:

- How do you currently receive attendance information?
- How do you receive examination results?
- Would you use a website to check progress?
- Do you have access to a smartphone and internet?
- Would Bangla instructions make the system easier?

Do not rely on polite statements such as "Yes, I would use this app."

Look for actual commitments, current problems, and willingness to pay.

---

# 12. Development Roadmap

Development should happen in small, testable phases.

## Phase 1: Project Foundation

- Create Next.js (App Router) + TypeScript project.
- Configure Tailwind CSS and shadcn/ui.
- Configure `Noto Sans Bengali` font and the ultra-simple, visual-first Bangla design system (large icon cards, status indicators, touch-friendly buttons).
- Build the responsive mobile-first application shell (role-ready layout & simple icon + Bangla navigation).
- Define the provider-agnostic PostgreSQL database schema & migrations (Drizzle ORM) — ready for either Neon or Supabase.
- Configure `.env.example` and initialize Git repository.

**Deliverable:** Running application with an ultra-simple, visual-first Bangla layout and provider-agnostic PostgreSQL schema ready for Phase 2.

## Phase 2: Authentication and Roles

- Login.
- Logout.
- User profiles.
- Admin role.
- Teacher role.
- Guardian role.
- Role-specific routing.
- Initial RLS policies.

**Deliverable:** Secure role-based access.

## Phase 3: Admin Management

- Center profile.
- Class management.
- Batch management.
- Teacher management.
- Student registration.
- Guardian linking.
- Teacher-batch assignment.

**Deliverable:** Admin can configure and manage a coaching center.

## Phase 4: Attendance

- Batch-wise student lists.
- Daily attendance.
- Teacher permissions.
- Admin permissions.
- Attendance submission.
- Duplicate prevention.
- Automatic timestamps.
- Attendance activity log.
- Correction history.

**Deliverable:** Complete attendance workflow.

## Phase 5: Academic Records

- Examination creation.
- Subject management.
- Mark entry.
- Result publication.
- Teacher comments.
- Student academic history.

**Deliverable:** Academic progress management.

## Phase 6: Guardian Portal

- Guardian login.
- Multiple linked children.
- Student switching.
- Attendance view.
- Result view.
- Teacher feedback.
- Monthly progress report.

**Deliverable:** Complete guardian experience.

## Phase 7: Testing and Pilot

- Test with sample data.
- Test all roles.
- Verify database security.
- Test mobile usability.
- Fix critical bugs.
- Onboard one real coaching center.
- Collect feedback.
- Measure actual usage.
- Evaluate paid renewal.

**Deliverable:** First operational CoachingOS pilot.

---

# 13. Quality and Acceptance Criteria

The MVP should not be considered complete merely because the pages exist.

It must pass the following practical tests.

### Admin

- Can create a coaching center.
- Can add teachers.
- Can create batches.
- Can register students.
- Can link guardians.
- Can view attendance activity.

### Teacher

- Can only access assigned batches.
- Can take attendance.
- Can submit attendance.
- Can enter examination marks.
- Can add student feedback.
- Cannot access unauthorized administrative functions.

### Guardian

- Can log in.
- Can see linked children.
- Can switch between children.
- Can view attendance and published results.
- Cannot access unrelated student records.

### Attendance audit

- Original submitter is recorded.
- Submission time is recorded.
- Last editor is recorded.
- Changes are preserved in history.
- Duplicate submissions are prevented.

### UX

- Bangla is the default interface language.
- Important buttons are clearly labeled.
- Forms are easy to understand.
- Layout works on smartphones.
- Empty states and error messages are in simple Bangla.

---

# 14. Success Metrics

Initial pilot targets:

| Metric | Initial target |
|---|---:|
| Daily attendance submission | 90%+ of class days |
| Attendance entry time | 2–3 minutes per batch |
| Active guardian accounts | 50%+ of linked guardians |
| Monthly report completion | 100% |
| Paid renewal | At least one center |

These are initial goals for the pilot, not established industry benchmarks.

The first pilot should tell us whether the product is genuinely useful.

---

# 15. Future Features

Only consider these after validating the MVP.

Potential future improvements:

- SMS notifications.
- WhatsApp notifications.
- PDF report generation.
- Fee management.
- Homework tracking.
- Syllabus progress.
- Parent-teacher messaging.
- Advanced analytics.
- Multi-branch management.
- Subscription billing.
- Android application.
- More detailed activity monitoring.

Do not allow future features to delay the initial release.

---

# 16. Development Rules for AI Coding Agents

Any AI coding agent working on CoachingOS must follow these instructions.

1. Read this document before implementing features.
2. Do not change approved product decisions without discussing them.
3. Do not implement features outside the MVP without approval.
4. Use TypeScript consistently.
5. Prefer reusable components.
6. Maintain a clear separation between UI, business logic, and data access.
7. Keep all user-facing text in Bangla by default.
8. Use proper form validation.
9. Implement server-side authorization and database RLS.
10. Never expose database credentials, auth secrets, or service-role keys in client code.
11. Never assume frontend route protection is sufficient security.
12. Use migrations for database schema changes.
13. Do not store secrets in GitHub.
14. Test every role after implementing access-control changes.
15. Do not use fake data in production.
16. Keep the application mobile-responsive.
17. Provide clear explanations of important architectural decisions.
18. Do not claim that a feature is complete without testing it.

### Production-Grade Engineering Standards (Mandatory from Day 1)

CoachingOS is a **production-bound, commercial product** going directly to real coaching centers. No prototype shortcuts, hacky workarounds, or throwaway code are allowed—every layer must be production-grade from Phase 1:

- **Architecture & Code Quality:** Strict TypeScript (`strict: true`, avoid `any`), clean layered structure (UI components / Server Actions & Route Handlers / Service & Authorization layer / Data Access & Drizzle ORM layer), and end-to-end schema validation with Zod.
- **Security (Defense in Depth):** Server-side authorization + multi-tenant `center_id` scoping on every query, PostgreSQL RLS, strong password hashing (`scrypt`/`argon2`/`bcrypt`), `HttpOnly` + `Secure` + `SameSite` session cookies, rate limiting on login/auth endpoints, secure HTTP headers, and never leaking stack traces or PII to clients.
- **Database Integrity & Reliability:** Strict foreign keys, composite unique constraints, proper indexes, atomic database transactions for multi-table writes (e.g., attendance submit + audit history), soft deletes for critical records, and versioned migrations only.
- **Production UX & Resilience:** Real loading states/skeletons, `error.tsx` and `not-found.tsx` boundaries in clear Bangla, double-submit protection on all forms/buttons, graceful network-error handling for slow mobile connections, accessible contrast & touch targets, and fast mobile performance.
- **Verification Gate:** Every phase must pass `typecheck`, `lint`, production `build`, and tests for critical business rules (multi-tenant isolation, role permissions, attendance edit-lock, duplicate prevention) before being marked complete.

### What to Strictly Avoid (Anti-Patterns)

- **Code & Architecture:**
  - Do NOT use TypeScript `any`, `@ts-ignore`, or bypass type/lint checks.
  - Do NOT mix database queries or business logic directly inside UI components; avoid giant monolithic files.
  - Do NOT swallow errors silently (`catch {}`) or leave unhandled promise rejections.
  - Do NOT over-engineer with unnecessary infrastructure or libraries (no Redux, microservices, Docker/K8s, or heavy third-party packages when Next.js App Router + Server Actions suffice).
- **Security & Data Integrity:**
  - Do NOT trust client-submitted `center_id`, `user_id`, `role`, or device clocks/timestamps (always derive identity/tenant from the verified server session and use server/DB timestamps).
  - Do NOT run queries without strict `center_id` / ownership scoping or skip server-side Zod validation.
  - Do NOT hard-delete critical student, attendance, or exam records (use soft delete).
  - Do NOT expose raw database errors, stack traces, secrets, or another family's/center's PII to the client.
- **UX & Scope Discipline:**
  - Do NOT build dense, text-heavy tables, tiny buttons, hidden multi-level menus, or English-only/jargon-heavy screens.
  - Do NOT rely on color alone to show status (always pair color + icon/sign + short Bangla label).
  - Do NOT use heavy animations, large unoptimized assets, or bloated client JS that slow down budget Android phones on 3G/4G.
  - Do NOT allow double-submit on attendance or marks forms.
  - Do NOT add unapproved post-MVP features (SMS, WhatsApp API, online payments, QR attendance, AI analytics, payroll, multi-branch) before validating the MVP.

### Git workflow

Use small, meaningful commits.

Suggested branch structure:

- `main`: Stable code.
- `develop`: Integration branch.
- `feature/authentication`
- `feature/admin-dashboard`
- `feature/attendance`
- `feature/academic-records`
- `feature/guardian-portal`

Avoid committing unfinished or untested work directly to `main`.

---

# 17. Current Project Status

| Area | Status |
|---|---|
| Product concept | Defined |
| Target customer | Defined |
| User roles | Defined |
| Attendance permissions | Defined |
| Attendance audit requirements | Defined |
| Guardian account model | Defined |
| Payment model | Defined |
| Bangla-first UX | Defined |
| MVP scope | Defined |
| Technology stack | Selected |
| Database architecture | Implemented (21 multi-tenant tables; app-layer tenant isolation enforced & CI-tested; Postgres RLS schema prepared for post-pilot non-owner role enforcement) |
| Detailed database schema | Implemented (Drizzle ORM migrations `0000`–`0005` applied on Neon, including monthly fees & persistent rate limits) |
| UI design | Implemented (Bangla-first mobile-first cards & print report) |
| Customer validation | Pending |
| First paid pilot | Ready for onboarding (Live on Vercel: https://coaching-os-pi.vercel.app) |
| Coding | MVP Complete (Phases 1–7) |

## Finalized decisions (from pre-coding alignment)

- **Student registration fields:** Required: Name, Roll number, Class, Batch, Admission date (default today), Status (Active/Inactive). Optional: Gender, School name, Student phone, Address, Notes. (Guardian details stored separately and linked via `student_guardians`.)
- **Attendance granularity:** Per class session (once per day if one class; per class session if multiple classes in a day). Batches can define default class start/end times.
- **Attendance take & edit window:** Strictly same calendar day (Asia/Dhaka) for both taking and editing attendance. On the same day, Teachers can edit until `edit_deadline_at` and Admins can edit anytime; after the day ends, records are permanently locked for everyone, with full audit history.
- **Account creation & login:** Admin-created credentials (Phone/Email + initial password) with Phone as default login UI, Email toggle, Bangla digit/format normalization, and a "Copy login info" button.
- **Monthly report export:** Print-friendly web view (`window.print()` / Save as PDF) in MVP; server-side PDF generation remains a post-MVP option.
- **UI principle:** Ultra-simple, visual-first cards and unmistakable signs/icons so users understand screens even without reading much text.
- **Database provider flexibility:** Keep the database layer provider-agnostic using standard PostgreSQL + Drizzle ORM; finalize **Neon vs Supabase** in Phase 2 (note: user already has 2 active Supabase free-tier projects, so Neon is a strong candidate).
- **Data safety & backups:** Soft deletes for critical records, 1-click Admin JSON/CSV backup export, and automated scheduled `pg_dump` backups before live pilot.
- **SaaS deployment model:** Single multi-tenant platform hosted by the product owner (Vercel + Postgres); small coaching centers do not buy hosting or domains.

## Remaining decisions

These will be finalized in Phase 2 or during customer validation and pilot onboarding:

- Final PostgreSQL hosting provider (**Neon vs Supabase** — deferred to Phase 2).
- Exact subscription limits and commercial pricing.
- Data retention and account recovery procedures.

---

# 18. Immediate Next Steps

The development sequence should be:

1. Initialize Git and the Next.js (App Router) + TypeScript project.
2. Configure Tailwind CSS, shadcn/ui, and `Noto Sans Bengali`.
3. Create the ultra-simple, visual-first Bangla design system (large cards, unmistakable icons/signs, touch-friendly controls).
4. Build the mobile-first application shell.
5. Define the provider-agnostic PostgreSQL schema (Drizzle ORM) covering multi-tenancy, class-session attendance, class-end-time edit lock, and audit history.
6. In Phase 2: finalize Neon vs Supabase, connect `DATABASE_URL`, and implement authentication (Phone default + Email) and role-based access control.
7. Continue with the Admin module (Phase 3).

**Do not begin with the guardian dashboard or decorative UI before establishing the application architecture and access-control foundation.**

---

# Final Product Direction

CoachingOS should remain focused on solving one practical problem exceptionally well:

**Helping small coaching centers maintain reliable student records and helping guardians understand their children's progress without needing technical knowledge or English proficiency.**

The first milestone is not a large feature-rich platform.

The first milestone is one real coaching center successfully using CoachingOS and being willing to pay for another month.

**End of Project Handover Document — CoachingOS v1.0**