import "server-only";
import { adminDb } from "@/lib/firebase/admin";
import { COLLECTIONS, DEFAULT_RUBRIC_ID } from "@/lib/constants";
import { RubricSchema, type Rubric, type RubricUpdate } from "@/lib/schemas/rubric";
import { DEFAULT_RUBRIC } from "./default";

export async function getActiveRubric(): Promise<Rubric> {
  const db = adminDb();
  const snap = await db
    .collection(COLLECTIONS.RUBRICS)
    .where("isActive", "==", true)
    .limit(1)
    .get();

  if (!snap.empty) {
    const doc = snap.docs[0]!;
    return RubricSchema.parse({ id: doc.id, ...doc.data() });
  }

  await db.collection(COLLECTIONS.RUBRICS).doc(DEFAULT_RUBRIC_ID).set(DEFAULT_RUBRIC, { merge: true });
  return DEFAULT_RUBRIC;
}

export async function getRubricById(id: string): Promise<Rubric | null> {
  const doc = await adminDb().collection(COLLECTIONS.RUBRICS).doc(id).get();
  if (!doc.exists) return null;
  return RubricSchema.parse({ id: doc.id, ...doc.data() });
}

export async function updateActiveRubric(input: RubricUpdate, updatedBy: string): Promise<Rubric> {
  const db = adminDb();
  const current = await getActiveRubric();
  const next: Rubric = {
    ...current,
    name: input.name,
    criteria: input.criteria,
    isActive: input.isActive ?? true,
    version: current.version + 1,
  };
  RubricSchema.parse(next);
  await db.collection(COLLECTIONS.RUBRICS).doc(next.id).set(
    {
      ...next,
      updatedAt: Date.now(),
      updatedBy,
    },
    { merge: true },
  );
  return next;
}
