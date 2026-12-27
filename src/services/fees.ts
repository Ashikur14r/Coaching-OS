import { and, asc, eq, isNull } from "drizzle-orm";
import { getDb, schema } from "@/db";

export interface StudentFeeRow {
  studentId: string;
  fullName: string;
  rollNumber: string;
  className: string;
  batchId: string;
  batchName: string;
  defaultMonthlyFee: number | null;
  status: "paid" | "due";
  amount: number;
  paidAtIso: string | null;
  note: string | null;
}

export interface MonthlyFeeSheet {
  feeMonth: string;
  students: StudentFeeRow[];
  totalStudents: number;
  paidCount: number;
  dueCount: number;
  totalCollectedTaka: number;
}

/**
 * Loads all active students in the center (optionally filtered by batch) alongside
 * their payment status for `feeMonth` (`YYYY-MM`).
 */
export async function getAdminMonthlyFeeSheet(
  centerId: string,
  feeMonth: string,
  batchId?: string,
): Promise<MonthlyFeeSheet> {
  const db = getDb();

  const studentConditions = [
    eq(schema.students.centerId, centerId),
    eq(schema.students.status, "active"),
    isNull(schema.students.deletedAt),
  ];

  if (batchId) {
    studentConditions.push(eq(schema.students.batchId, batchId));
  }

  const [studentRows, feeRows] = await Promise.all([
    db
      .select({
        id: schema.students.id,
        fullName: schema.students.fullName,
        rollNumber: schema.students.rollNumber,
        className: schema.classes.name,
        batchId: schema.batches.id,
        batchName: schema.batches.name,
        monthlyFee: schema.students.monthlyFee,
      })
      .from(schema.students)
      .innerJoin(schema.classes, eq(schema.students.classId, schema.classes.id))
      .innerJoin(schema.batches, eq(schema.students.batchId, schema.batches.id))
      .where(and(...studentConditions))
      .orderBy(asc(schema.batches.name), asc(schema.students.rollNumber)),

    db
      .select({
        studentId: schema.studentFees.studentId,
        amount: schema.studentFees.amount,
        status: schema.studentFees.status,
        paidAt: schema.studentFees.paidAt,
        note: schema.studentFees.note,
      })
      .from(schema.studentFees)
      .where(
        and(
          eq(schema.studentFees.centerId, centerId),
          eq(schema.studentFees.feeMonth, feeMonth),
          isNull(schema.studentFees.deletedAt),
        ),
      ),
  ]);

  const feeByStudent = new Map(feeRows.map((f) => [f.studentId, f]));

  let paidCount = 0;
  let totalCollectedTaka = 0;

  const students: StudentFeeRow[] = studentRows.map((st) => {
    const rec = feeByStudent.get(st.id);
    const isPaid = rec?.status === "paid";
    const amount = rec?.amount ?? 0;

    if (isPaid) {
      paidCount += 1;
      totalCollectedTaka += amount;
    }

    return {
      studentId: st.id,
      fullName: st.fullName,
      rollNumber: st.rollNumber,
      className: st.className,
      batchId: st.batchId,
      batchName: st.batchName,
      defaultMonthlyFee: st.monthlyFee,
      status: isPaid ? "paid" : "due",
      amount,
      paidAtIso: rec?.paidAt ? rec.paidAt.toISOString() : null,
      note: rec?.note ?? null,
    };
  });

  return {
    feeMonth,
    students,
    totalStudents: students.length,
    paidCount,
    dueCount: students.length - paidCount,
    totalCollectedTaka,
  };
}

/**
 * Loads one authorized child's fee status for a specific month (`YYYY-MM`) for Guardian portal.
 */
export async function getChildFeeForMonth(
  centerId: string,
  authorizedStudentId: string,
  feeMonth: string,
) {
  const db = getDb();

  const [row] = await db
    .select({
      amount: schema.studentFees.amount,
      status: schema.studentFees.status,
      paidAt: schema.studentFees.paidAt,
      note: schema.studentFees.note,
    })
    .from(schema.studentFees)
    .where(
      and(
        eq(schema.studentFees.centerId, centerId),
        eq(schema.studentFees.studentId, authorizedStudentId),
        eq(schema.studentFees.feeMonth, feeMonth),
        isNull(schema.studentFees.deletedAt),
      ),
    )
    .limit(1);

  if (!row || row.status !== "paid") {
    return { status: "due" as const, amount: row?.amount ?? 0, paidAt: null, note: null };
  }

  return {
    status: "paid" as const,
    amount: row.amount,
    paidAt: row.paidAt,
    note: row.note,
  };
}

/**
 * Exports all non-deleted fee records for a center (used by Admin 1-click JSON backup).
 */
export async function listAllCenterFeesForBackup(centerId: string) {
  const db = getDb();
  return db
    .select({
      id: schema.studentFees.id,
      studentId: schema.studentFees.studentId,
      feeMonth: schema.studentFees.feeMonth,
      amount: schema.studentFees.amount,
      status: schema.studentFees.status,
      paidAt: schema.studentFees.paidAt,
      note: schema.studentFees.note,
    })
    .from(schema.studentFees)
    .where(
      and(
        eq(schema.studentFees.centerId, centerId),
        isNull(schema.studentFees.deletedAt),
      ),
    )
    .orderBy(asc(schema.studentFees.feeMonth));
}
