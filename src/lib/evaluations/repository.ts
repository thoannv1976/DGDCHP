import "server-only";
import { adminDb } from "@/lib/firebase/admin";
import { COLLECTIONS } from "@/lib/constants";
import { EvaluationDocSchema, type EvaluationDoc } from "@/lib/schemas/evaluation";

function toDoc(id: string, data: FirebaseFirestore.DocumentData): EvaluationDoc {
  return EvaluationDocSchema.parse({ id, ...data });
}

export async function createEvaluation(doc: Omit<EvaluationDoc, "id">): Promise<string> {
  const ref = await adminDb().collection(COLLECTIONS.EVALUATIONS).add(doc);
  return ref.id;
}

export async function updateEvaluation(
  id: string,
  patch: Partial<Omit<EvaluationDoc, "id" | "ownerId">>,
): Promise<void> {
  await adminDb().collection(COLLECTIONS.EVALUATIONS).doc(id).update(patch);
}

export async function getEvaluation(id: string, ownerId: string): Promise<EvaluationDoc | null> {
  const snap = await adminDb().collection(COLLECTIONS.EVALUATIONS).doc(id).get();
  if (!snap.exists) return null;
  const doc = toDoc(snap.id, snap.data() ?? {});
  if (doc.ownerId !== ownerId) return null;
  return doc;
}

export async function deleteEvaluation(id: string, ownerId: string): Promise<boolean> {
  const ref = adminDb().collection(COLLECTIONS.EVALUATIONS).doc(id);
  const snap = await ref.get();
  if (!snap.exists) return false;
  const data = snap.data() as { ownerId?: string } | undefined;
  if (data?.ownerId !== ownerId) return false;
  await ref.delete();
  return true;
}

export async function listEvaluations(ownerId: string, limit = 50): Promise<EvaluationDoc[]> {
  const snap = await adminDb()
    .collection(COLLECTIONS.EVALUATIONS)
    .where("ownerId", "==", ownerId)
    .orderBy("createdAt", "desc")
    .limit(limit)
    .get();
  return snap.docs.map((d) => toDoc(d.id, d.data()));
}

export async function listByGroup(
  ownerId: string,
  syllabusGroupId: string,
): Promise<EvaluationDoc[]> {
  const snap = await adminDb()
    .collection(COLLECTIONS.EVALUATIONS)
    .where("ownerId", "==", ownerId)
    .where("syllabusGroupId", "==", syllabusGroupId)
    .orderBy("createdAt", "desc")
    .get();
  return snap.docs.map((d) => toDoc(d.id, d.data()));
}
