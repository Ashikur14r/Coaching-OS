import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth/session";
import {
  getCenterProfile,
  listClassesAndBatches,
  listGuardiansWithChildren,
  listStudentsWithGuardians,
  listTeachersWithBatches,
} from "@/services/admin";
import { listAllCenterFeesForBackup } from "@/services/fees";

/**
 * 1-Click Admin JSON Data Backup Endpoint (Section 7.2).
 * Strictly scoped to the authenticated Admin's center_id; never exports password hashes or tokens.
 */
export async function GET() {
  const session = await getCurrentSession();
  const membership = session?.activeMembership;

  if (!session || !membership || membership.role !== "admin") {
    return NextResponse.json(
      { error: "অনুমতি নেই। অনুগ্রহ করে পরিচালক অ্যাকাউন্ট দিয়ে লগইন করুন।" },
      { status: 403 },
    );
  }

  const centerId = membership.centerId;
  const [
    center,
    classesAndBatches,
    teachers,
    students,
    guardians,
    studentFees,
  ] = await Promise.all([
    getCenterProfile(centerId),
    listClassesAndBatches(centerId),
    listTeachersWithBatches(centerId),
    listStudentsWithGuardians(centerId),
    listGuardiansWithChildren(centerId),
    listAllCenterFeesForBackup(centerId),
  ]);

  const payload = {
    exportedAt: new Date().toISOString(),
    app: "CoachingOS",
    center,
    classes: classesAndBatches.classes,
    batches: classesAndBatches.batches,
    teachers,
    students,
    guardians,
    studentFees,
  };

  const today = new Date().toISOString().slice(0, 10);
  const filename = `coachingos-backup-${center?.slug ?? "center"}-${today}.json`;

  return new NextResponse(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
