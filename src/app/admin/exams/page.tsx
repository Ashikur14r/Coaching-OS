import { ExamsWorkspace } from "@/components/exams/exams-workspace";
import { AppShell } from "@/components/layout/app-shell";
import { requireRole } from "@/lib/auth/guards";
import { listClassesAndBatches } from "@/services/admin";
import {
  getExaminationDetail,
  listAccessibleExaminations,
  listAccessibleStudentsForFeedback,
  listRecentTeacherComments,
} from "@/services/exams";

interface AdminExamsPageProps {
  searchParams: Promise<{ exam?: string; subject?: string }>;
}

export default async function AdminExamsPage({
  searchParams,
}: AdminExamsPageProps) {
  const { user, membership } = await requireRole(["admin"]);
  const params = await searchParams;

  const [{ classes, batches }, exams, feedbackStudents, recentComments] =
    await Promise.all([
      listClassesAndBatches(membership.centerId),
      listAccessibleExaminations(membership.centerId, user.profileId, "admin"),
      listAccessibleStudentsForFeedback(
        membership.centerId,
        user.profileId,
        "admin",
      ),
      listRecentTeacherComments(membership.centerId, user.profileId, "admin"),
    ]);

  const selectedExamId = params.exam ?? exams[0]?.id ?? "";
  const selectedExamDetail = selectedExamId
    ? await getExaminationDetail(
        membership.centerId,
        user.profileId,
        "admin",
        selectedExamId,
      )
    : null;

  return (
    <AppShell
      role="admin"
      centerName={membership.centerName}
      userName={user.fullName}
      showLogout
    >
      <ExamsWorkspace
        role="admin"
        basePath="/admin/exams"
        classes={classes}
        batches={batches}
        exams={exams}
        selectedExamDetail={selectedExamDetail}
        selectedSubjectId={params.subject ?? ""}
        feedbackStudents={feedbackStudents}
        recentComments={recentComments}
      />
    </AppShell>
  );
}
