import { ExamsWorkspace } from "@/components/exams/exams-workspace";
import { AppShell } from "@/components/layout/app-shell";
import { requireRole } from "@/lib/auth/guards";
import { getAccessibleBatchesForAttendance } from "@/services/attendance";
import { listClassesAndBatches } from "@/services/admin";
import {
  getExaminationDetail,
  listAccessibleExaminations,
  listAccessibleStudentsForFeedback,
  listRecentTeacherComments,
} from "@/services/exams";

interface TeacherExamsPageProps {
  searchParams: Promise<{ exam?: string; subject?: string }>;
}

export default async function TeacherExamsPage({
  searchParams,
}: TeacherExamsPageProps) {
  const { user, membership } = await requireRole(["teacher"]);
  const params = await searchParams;

  const [
    assignedBatches,
    { classes, batches: allBatches },
    exams,
    feedbackStudents,
    recentComments,
  ] = await Promise.all([
    getAccessibleBatchesForAttendance(
      membership.centerId,
      user.profileId,
      "teacher",
    ),
    listClassesAndBatches(membership.centerId),
    listAccessibleExaminations(membership.centerId, user.profileId, "teacher"),
    listAccessibleStudentsForFeedback(
      membership.centerId,
      user.profileId,
      "teacher",
    ),
    listRecentTeacherComments(membership.centerId, user.profileId, "teacher"),
  ]);

  const assignedBatchIdSet = new Set(assignedBatches.map((b) => b.id));
  const teacherBatches = allBatches.filter((b) => assignedBatchIdSet.has(b.id));
  const teacherClassIdSet = new Set(teacherBatches.map((b) => b.classId));
  const teacherClasses = classes.filter((c) => teacherClassIdSet.has(c.id));

  const selectedExamId = params.exam ?? exams[0]?.id ?? "";
  const selectedExamDetail = selectedExamId
    ? await getExaminationDetail(
        membership.centerId,
        user.profileId,
        "teacher",
        selectedExamId,
      )
    : null;

  return (
    <AppShell
      role="teacher"
      centerName={membership.centerName}
      userName={user.fullName}
      showLogout
    >
      <ExamsWorkspace
        role="teacher"
        basePath="/teacher/exams"
        classes={teacherClasses}
        batches={teacherBatches}
        exams={exams}
        selectedExamDetail={selectedExamDetail}
        selectedSubjectId={params.subject ?? ""}
        feedbackStudents={feedbackStudents}
        recentComments={recentComments}
      />
    </AppShell>
  );
}
