import "server-only";
import { randomUUID } from "node:crypto";
import { adminStorage } from "@/lib/firebase/admin";
import { MIME_TO_EXT, STORAGE_PREFIX, type AllowedMimeType } from "@/lib/constants";

export async function uploadSyllabusBuffer(
  uid: string,
  buffer: Buffer,
  mimeType: AllowedMimeType,
): Promise<{ storagePath: string }> {
  const ext = MIME_TO_EXT[mimeType];
  const storagePath = `${STORAGE_PREFIX}/${uid}/${Date.now()}-${randomUUID()}.${ext}`;
  const file = adminStorage().bucket().file(storagePath);
  await file.save(buffer, {
    contentType: mimeType,
    resumable: false,
    metadata: { metadata: { ownerId: uid } },
  });
  return { storagePath };
}
