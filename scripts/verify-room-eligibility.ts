import "dotenv/config";

import { randomUUID } from "node:crypto";
import { and, eq } from "drizzle-orm";

import { db } from "@/db";
import { mess, profiles, rooms } from "@/db/schema";
import {
  assignableMessWhere,
  assertRoomSlotAvailable,
} from "@/queries/rooms/room-eligibility";

class Rollback extends Error {}

let failures = 0;

function check(name: string, passed: boolean) {
  console.log(`${passed ? "PASS" : "FAIL"}  ${name}`);
  if (!passed) failures += 1;
}

async function main() {
  const [owner] = await db.select({ id: profiles.id }).from(profiles).limit(1);

  if (!owner) {
    throw new Error("No profile found; cannot run the fixture transaction.");
  }

  await db
    .transaction(async (tx) => {
      const suffix = randomUUID();
      const baseMess = {
        userId: owner.id,
        location: "QA fixture",
        type: "mixture" as const,
        status: "active" as const,
      };

      // Reported case: every room is full, but the room limit is not reached.
      const [fullMess] = await tx
        .insert(mess)
        .values({
          ...baseMess,
          name: `QA Full Mess ${suffix}`,
          capacityRoom: 2,
          statusCapacity: "full",
        })
        .returning({ id: mess.id });

      await tx.insert(rooms).values({
        userId: owner.id,
        meesId: fullMess.id,
        name: `QA Full Mess Room 1 ${suffix}`,
        capacity: 1,
        status: "active",
        type: "mixture",
      });

      const before = await tx
        .select({ id: mess.id })
        .from(mess)
        .where(and(eq(mess.id, fullMess.id), assignableMessWhere(owner.id)));
      check("full employee capacity + free room slot is offered", before.length === 1);

      let allowed = true;
      try {
        await assertRoomSlotAvailable(tx, owner.id, fullMess.id);
      } catch {
        allowed = false;
      }
      check("server check allows full employee capacity + free room slot", allowed);

      await tx.insert(rooms).values({
        userId: owner.id,
        meesId: fullMess.id,
        name: `QA Full Mess Room 2 ${suffix}`,
        capacity: 1,
        status: "active",
        type: "mixture",
      });

      const atLimit = await tx
        .select({ id: mess.id })
        .from(mess)
        .where(and(eq(mess.id, fullMess.id), assignableMessWhere(owner.id)));
      check("mess at its room limit is not offered", atLimit.length === 0);

      let rejected = false;
      try {
        await assertRoomSlotAvailable(tx, owner.id, fullMess.id);
      } catch (error) {
        rejected = error instanceof Error && error.message.includes("room limit");
      }
      check("server check rejects a mess at its room limit", rejected);

      const [unlimited] = await tx
        .insert(mess)
        .values({
          ...baseMess,
          name: `QA Unlimited Mess ${suffix}`,
          capacityRoom: null,
        })
        .returning({ id: mess.id });

      const unlimitedRows = await tx
        .select({ id: mess.id })
        .from(mess)
        .where(and(eq(mess.id, unlimited.id), assignableMessWhere(owner.id)));
      check("mess with no configured room limit is offered", unlimitedRows.length === 1);

      let unlimitedAllowed = true;
      try {
        await assertRoomSlotAvailable(tx, owner.id, unlimited.id);
      } catch {
        unlimitedAllowed = false;
      }
      check("server check allows a mess with no configured room limit", unlimitedAllowed);

      const [inactive] = await tx
        .insert(mess)
        .values({
          ...baseMess,
          name: `QA Inactive Mess ${suffix}`,
          capacityRoom: 5,
          status: "not-active",
        })
        .returning({ id: mess.id });

      const inactiveRows = await tx
        .select({ id: mess.id })
        .from(mess)
        .where(and(eq(mess.id, inactive.id), assignableMessWhere(owner.id)));
      check("inactive mess is not offered", inactiveRows.length === 0);

      let inactiveRejected = false;
      try {
        await assertRoomSlotAvailable(tx, owner.id, inactive.id);
      } catch (error) {
        inactiveRejected = error instanceof Error && error.message.includes("not active");
      }
      check("server check rejects an inactive mess", inactiveRejected);

      let foreignRejected = false;
      try {
        await assertRoomSlotAvailable(tx, randomUUID(), fullMess.id);
      } catch (error) {
        foreignRejected = error instanceof Error && error.message === "Mess not found.";
      }
      check("server check rejects another user's mess", foreignRejected);

      throw new Rollback("rollback fixture transaction");
    })
    .catch((error) => {
      if (!(error instanceof Rollback)) throw error;
    });

  if (failures > 0) {
    throw new Error(`${failures} check(s) failed.`);
  }

  console.log("All room eligibility checks passed (transaction rolled back).");
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$client.end({ timeout: 5 });
  });
