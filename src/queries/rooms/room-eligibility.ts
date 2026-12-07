import { and, count, eq, isNull, lt, or, sql } from "drizzle-orm";

import { db } from "@/db";
import { mess, rooms } from "@/db/schema";

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

/**
 * Messes that can accept another room. Employee capacity status is deliberately
 * ignored: `statusCapacity` describes whether all existing rooms are full, not
 * whether the room limit has been reached.
 */
export function assignableMessWhere(userId: string) {
  const roomCount = sql<number>`(select count(*)::int from ${rooms} where ${rooms.meesId} = ${mess.id})`;

  return and(
    eq(mess.userId, userId),
    eq(mess.status, "active"),
    or(isNull(mess.capacityRoom), lt(roomCount, mess.capacityRoom)),
  );
}

/**
 * Locks the Mess row and verifies it can accept another room. Must run inside
 * the same transaction as the room insert/update so concurrent creates cannot
 * claim the same last slot.
 */
export async function assertRoomSlotAvailable(tx: Tx, userId: string, messId: number) {
  const [target] = await tx
    .select({ id: mess.id, status: mess.status, capacityRoom: mess.capacityRoom })
    .from(mess)
    .where(and(eq(mess.id, messId), eq(mess.userId, userId)))
    .for("update");

  if (!target) {
    throw new Error("Mess not found.");
  }

  if (target.status !== "active") {
    throw new Error("This mess is not active.");
  }

  const [row] = await tx
    .select({ value: count() })
    .from(rooms)
    .where(eq(rooms.meesId, messId));
  const roomCount = row?.value ?? 0;

  if (target.capacityRoom !== null && roomCount >= target.capacityRoom) {
    throw new Error(`This mess has reached its room limit (${target.capacityRoom} rooms).`);
  }
}
