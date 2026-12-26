-- ==============================================================================
-- CoachingOS Initial Row Level Security (RLS) Policies
-- Provider-agnostic PostgreSQL (works identically on Neon, Supabase, or VPS)
--
-- Session context variables set per transaction via `withTenantContext`:
--   app.current_center_id  (uuid)
--   app.current_profile_id (uuid)
--   app.current_role       ('admin' | 'teacher' | 'guardian')
-- ==============================================================================

CREATE OR REPLACE FUNCTION app_current_center_id() RETURNS uuid
LANGUAGE sql STABLE AS $$
  SELECT NULLIF(current_setting('app.current_center_id', true), '')::uuid;
$$;

CREATE OR REPLACE FUNCTION app_current_profile_id() RETURNS uuid
LANGUAGE sql STABLE AS $$
  SELECT NULLIF(current_setting('app.current_profile_id', true), '')::uuid;
$$;

CREATE OR REPLACE FUNCTION app_current_role() RETURNS text
LANGUAGE sql STABLE AS $$
  SELECT NULLIF(current_setting('app.current_role', true), '');
$$;

-- Enable Row Level Security on all multi-tenant tables
ALTER TABLE center_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE teacher_batch_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE guardians ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_guardians ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE examinations ENABLE ROW LEVEL SECURITY;
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE teacher_comments ENABLE ROW LEVEL SECURITY;

-- 1. Strict Center-Level Tenant Isolation Policies (Baseline for all tenant tables)
CREATE POLICY center_members_tenant_isolation ON center_members
  USING (center_id = app_current_center_id())
  WITH CHECK (center_id = app_current_center_id());

CREATE POLICY classes_tenant_isolation ON classes
  USING (center_id = app_current_center_id())
  WITH CHECK (center_id = app_current_center_id() AND app_current_role() = 'admin');

CREATE POLICY batches_tenant_isolation ON batches
  USING (
    center_id = app_current_center_id()
    AND (
      app_current_role() = 'admin'
      OR (
        app_current_role() = 'teacher'
        AND EXISTS (
          SELECT 1 FROM teacher_batch_assignments tba
          WHERE tba.batch_id = batches.id
            AND tba.teacher_profile_id = app_current_profile_id()
            AND tba.center_id = app_current_center_id()
        )
      )
      OR app_current_role() = 'guardian'
    )
  )
  WITH CHECK (center_id = app_current_center_id() AND app_current_role() = 'admin');

CREATE POLICY teacher_batch_assignments_tenant_isolation ON teacher_batch_assignments
  USING (
    center_id = app_current_center_id()
    AND (app_current_role() = 'admin' OR teacher_profile_id = app_current_profile_id())
  )
  WITH CHECK (center_id = app_current_center_id() AND app_current_role() = 'admin');

-- 2. Students: Admin sees all in center; Teacher sees assigned batches; Guardian sees ONLY linked children
CREATE POLICY students_role_isolation ON students
  USING (
    center_id = app_current_center_id()
    AND (
      app_current_role() = 'admin'
      OR (
        app_current_role() = 'teacher'
        AND EXISTS (
          SELECT 1 FROM teacher_batch_assignments tba
          WHERE tba.batch_id = students.batch_id
            AND tba.teacher_profile_id = app_current_profile_id()
            AND tba.center_id = app_current_center_id()
        )
      )
      OR (
        app_current_role() = 'guardian'
        AND EXISTS (
          SELECT 1
          FROM student_guardians sg
          JOIN guardians g ON g.id = sg.guardian_id
          WHERE sg.student_id = students.id
            AND g.profile_id = app_current_profile_id()
            AND sg.center_id = app_current_center_id()
        )
      )
    )
  )
  WITH CHECK (center_id = app_current_center_id() AND app_current_role() = 'admin');

CREATE POLICY guardians_role_isolation ON guardians
  USING (
    center_id = app_current_center_id()
    AND (app_current_role() = 'admin' OR profile_id = app_current_profile_id())
  )
  WITH CHECK (center_id = app_current_center_id() AND app_current_role() = 'admin');

CREATE POLICY student_guardians_role_isolation ON student_guardians
  USING (
    center_id = app_current_center_id()
    AND (
      app_current_role() = 'admin'
      OR EXISTS (
        SELECT 1 FROM guardians g
        WHERE g.id = student_guardians.guardian_id
          AND g.profile_id = app_current_profile_id()
      )
    )
  )
  WITH CHECK (center_id = app_current_center_id() AND app_current_role() = 'admin');

-- 3. Attendance Sessions, Records, and History (including teacher edit_deadline_at lock)
CREATE POLICY attendance_sessions_role_isolation ON attendance_sessions
  USING (
    center_id = app_current_center_id()
    AND (
      app_current_role() = 'admin'
      OR (
        app_current_role() = 'teacher'
        AND EXISTS (
          SELECT 1 FROM teacher_batch_assignments tba
          WHERE tba.batch_id = attendance_sessions.batch_id
            AND tba.teacher_profile_id = app_current_profile_id()
            AND tba.center_id = app_current_center_id()
        )
      )
      OR app_current_role() = 'guardian'
    )
  )
  WITH CHECK (
    center_id = app_current_center_id()
    AND (
      app_current_role() = 'admin'
      OR (
        app_current_role() = 'teacher'
        AND EXISTS (
          SELECT 1 FROM teacher_batch_assignments tba
          WHERE tba.batch_id = attendance_sessions.batch_id
            AND tba.teacher_profile_id = app_current_profile_id()
            AND tba.center_id = app_current_center_id()
        )
      )
    )
  );

CREATE POLICY attendance_records_select_isolation ON attendance_records
  FOR SELECT
  USING (
    center_id = app_current_center_id()
    AND (
      app_current_role() = 'admin'
      OR (
        app_current_role() = 'teacher'
        AND EXISTS (
          SELECT 1
          FROM attendance_sessions s
          JOIN teacher_batch_assignments tba ON tba.batch_id = s.batch_id
          WHERE s.id = attendance_records.session_id
            AND tba.teacher_profile_id = app_current_profile_id()
        )
      )
      OR (
        app_current_role() = 'guardian'
        AND EXISTS (
          SELECT 1
          FROM student_guardians sg
          JOIN guardians g ON g.id = sg.guardian_id
          WHERE sg.student_id = attendance_records.student_id
            AND g.profile_id = app_current_profile_id()
        )
      )
    )
  );

CREATE POLICY attendance_records_insert_isolation ON attendance_records
  FOR INSERT
  WITH CHECK (
    center_id = app_current_center_id()
    AND (
      app_current_role() = 'admin'
      OR (
        app_current_role() = 'teacher'
        AND EXISTS (
          SELECT 1
          FROM attendance_sessions s
          JOIN teacher_batch_assignments tba ON tba.batch_id = s.batch_id
          WHERE s.id = attendance_records.session_id
            AND tba.teacher_profile_id = app_current_profile_id()
        )
      )
    )
  );

CREATE POLICY attendance_records_update_isolation ON attendance_records
  FOR UPDATE
  USING (
    center_id = app_current_center_id()
    AND (
      app_current_role() = 'admin'
      OR (
        app_current_role() = 'teacher'
        AND EXISTS (
          SELECT 1
          FROM attendance_sessions s
          JOIN teacher_batch_assignments tba ON tba.batch_id = s.batch_id
          WHERE s.id = attendance_records.session_id
            AND tba.teacher_profile_id = app_current_profile_id()
            AND NOW() <= s.edit_deadline_at
        )
      )
    )
  )
  WITH CHECK (center_id = app_current_center_id());

CREATE POLICY attendance_history_tenant_isolation ON attendance_history
  USING (
    center_id = app_current_center_id()
    AND (app_current_role() = 'admin' OR changed_by = app_current_profile_id())
  )
  WITH CHECK (
    center_id = app_current_center_id()
    AND app_current_role() IN ('admin', 'teacher')
  );

-- 4. Examinations, Subjects, Results, and Teacher Comments
CREATE POLICY examinations_role_isolation ON examinations
  USING (
    center_id = app_current_center_id()
    AND (
      app_current_role() IN ('admin', 'teacher')
      OR (app_current_role() = 'guardian' AND status = 'published')
    )
  )
  WITH CHECK (
    center_id = app_current_center_id()
    AND app_current_role() IN ('admin', 'teacher')
  );

CREATE POLICY subjects_tenant_isolation ON subjects
  USING (center_id = app_current_center_id())
  WITH CHECK (
    center_id = app_current_center_id()
    AND app_current_role() IN ('admin', 'teacher')
  );

CREATE POLICY exam_subjects_tenant_isolation ON exam_subjects
  USING (center_id = app_current_center_id())
  WITH CHECK (
    center_id = app_current_center_id()
    AND app_current_role() IN ('admin', 'teacher')
  );

CREATE POLICY exam_results_role_isolation ON exam_results
  USING (
    center_id = app_current_center_id()
    AND (
      app_current_role() IN ('admin', 'teacher')
      OR (
        app_current_role() = 'guardian'
        AND EXISTS (
          SELECT 1 FROM examinations e
          WHERE e.id = exam_results.examination_id
            AND e.status = 'published'
        )
        AND EXISTS (
          SELECT 1
          FROM student_guardians sg
          JOIN guardians g ON g.id = sg.guardian_id
          WHERE sg.student_id = exam_results.student_id
            AND g.profile_id = app_current_profile_id()
        )
      )
    )
  )
  WITH CHECK (
    center_id = app_current_center_id()
    AND app_current_role() IN ('admin', 'teacher')
  );

CREATE POLICY teacher_comments_role_isolation ON teacher_comments
  USING (
    center_id = app_current_center_id()
    AND (
      app_current_role() IN ('admin', 'teacher')
      OR (
        app_current_role() = 'guardian'
        AND is_visible_to_guardian = true
        AND EXISTS (
          SELECT 1
          FROM student_guardians sg
          JOIN guardians g ON g.id = sg.guardian_id
          WHERE sg.student_id = teacher_comments.student_id
            AND g.profile_id = app_current_profile_id()
        )
      )
    )
  )
  WITH CHECK (
    center_id = app_current_center_id()
    AND app_current_role() IN ('admin', 'teacher')
  );
