import "server-only";
import { adminDb } from "@/lib/firebase/admin";
import {
  COLLECTIONS,
  DAY_MS,
  MINUTE_MS,
  RATE_LIMIT_PER_DAY,
  RATE_LIMIT_PER_MINUTE,
} from "@/lib/constants";

export class RateLimitError extends Error {
  public readonly retryAfterSec: number;
  constructor(message: string, retryAfterSec: number) {
    super(message);
    this.retryAfterSec = retryAfterSec;
  }
}

interface Window {
  startAt: number;
  count: number;
}

interface RateLimitDoc {
  minuteWindow?: Window;
  dayWindow?: Window;
}

function nextWindow(current: Window | undefined, now: number, windowMs: number): Window {
  if (!current || now - current.startAt >= windowMs) {
    return { startAt: now, count: 0 };
  }
  return current;
}

export async function checkAndIncrementRateLimit(uid: string): Promise<void> {
  const db = adminDb();
  const ref = db.collection(COLLECTIONS.RATE_LIMITS).doc(uid);
  const now = Date.now();

  await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const data = (snap.data() as RateLimitDoc | undefined) ?? {};

    const minute = nextWindow(data.minuteWindow, now, MINUTE_MS);
    const day = nextWindow(data.dayWindow, now, DAY_MS);

    if (minute.count >= RATE_LIMIT_PER_MINUTE) {
      const retry = Math.ceil((MINUTE_MS - (now - minute.startAt)) / 1000);
      throw new RateLimitError(
        `Bạn đã đạt giới hạn ${RATE_LIMIT_PER_MINUTE} đánh giá/phút. Thử lại sau ${retry}s.`,
        retry,
      );
    }
    if (day.count >= RATE_LIMIT_PER_DAY) {
      const retry = Math.ceil((DAY_MS - (now - day.startAt)) / 1000);
      throw new RateLimitError(
        `Bạn đã đạt giới hạn ${RATE_LIMIT_PER_DAY} đánh giá/ngày.`,
        retry,
      );
    }

    minute.count += 1;
    day.count += 1;

    tx.set(ref, { minuteWindow: minute, dayWindow: day }, { merge: true });
  });
}
