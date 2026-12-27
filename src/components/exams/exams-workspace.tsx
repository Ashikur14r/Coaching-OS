import { ExamsWorkspaceClient } from "@/components/exams/exams-workspace-client";
import { getDhakaTodayIso } from "@/lib/attendance/rules";
import type { ExamDetailData, ExamListItem } from "@/services/exams";

interface ExamsWorkspaceProps {
  role: "admin" | "teacher";
  basePath: "/admin/exams" | "/teacher/exams";
  classes: Array<{ id: string; name: string }>;
  batches: Array<{ id: string; classId: string; className: string; name: string }>;
  exams: ExamListItem[];
  selectedExamDetail: ExamDetailData | null;
  selectedSubjectId: string;
  feedbackStudents: Array<{
    id: string;
    fullName: string;
    rollNumber: string;
    batchName: string;
  }>;
  recentComments: Array<{
    id: string;
    studentName: string;
    rollNumber: string;
    examTitle: string | null;
    teacherName: string;
    comment: string;
    isVisibleToGuardian: boolean;
    createdAt: Date;
  }>;
}

export function ExamsWorkspace(props: ExamsWorkspaceProps) {
  const todayIso = getDhakaTodayIso();

  return (
    <ExamsWorkspaceClient
      role={props.role}
      basePath={props.basePath}
      todayIso={todayIso}
      classes={props.classes}
      batches={props.batches}
      exams={props.exams}
      selectedExamDetail={props.selectedExamDetail}
      selectedSubjectId={props.selectedSubjectId}
      feedbackStudents={props.feedbackStudents}
      recentComments={props.recentComments.map((c) => ({
        id: c.id,
        studentName: c.studentName,
        rollNumber: c.rollNumber,
        examTitle: c.examTitle,
        teacherName: c.teacherName,
        comment: c.comment,
        isVisibleToGuardian: c.isVisibleToGuardian,
        createdAtIso: c.createdAt.toISOString(),
      }))}
    />
  );
}
