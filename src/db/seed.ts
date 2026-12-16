import "dotenv/config";

import { count, eq, inArray, like, sql } from "drizzle-orm";

import { db } from "./index";
import { employes, mess, profiles, rooms } from "./schema";

const OWNER_ID = "8dd14601-b837-45a6-b77a-24e2b0f39882";
const SEED_PREFIX = "Floor ";
const EMPLOYEE_EMAIL_DOMAIN = "@Floor.local";

const messSpecs = [
  {
    name: `${SEED_PREFIX}Cendana`,
    type: "male" as const,
    location: "Block A",
    description: "Male workforce mess hall, Block A.",
  },
  {
    name: `${SEED_PREFIX}Mahoni`,
    type: "female" as const,
    location: "Block B",
    description: "Female workforce mess hall, Block B.",
  },
  {
    name: `${SEED_PREFIX}Akasia`,
    type: "mixture" as const,
    location: "Block C",
    description: "Mixed workforce mess hall, Block C.",
  },
  {
    name: `${SEED_PREFIX}Beringin`,
    type: "male" as const,
    location: "Block D",
    description: "Male workforce mess hall, Block D.",
  },
  {
    name: `${SEED_PREFIX}Meranti`,
    type: "female" as const,
    location: "Block E",
    description: "Female workforce mess hall, Block E.",
  },
];

const maleFirstNames = [
  "Adi",
  "Bagus",
  "Eko",
  "Fajar",
  "Hadi",
  "Indra",
  "Joko",
  "Oki",
  "Putra",
  "Teguh",
  "Rizky",
  "Bayu",
];
const femaleFirstNames = [
  "Citra",
  "Dewi",
  "Gita",
  "Kartika",
  "Lestari",
  "Mega",
  "Nanda",
  "Rina",
  "Sari",
  "Wulan",
  "Ayu",
  "Sinta",
];
const lastNames = [
  "Pratama",
  "Saputra",
  "Wijaya",
  "Nugroho",
  "Hidayat",
  "Kusuma",
  "Maulana",
  "Permata",
  "Santoso",
  "Utami",
];
const employeeRoles = [
  "supervisor",
  "operator",
  "engineer",
  "mechanic",
  "technician",
  "driver",
  "HRD",
  "other",
] as const;
const cities = [
  "Jakarta",
  "Bandung",
  "Surabaya",
  "Medan",
  "Makassar",
  "Semarang",
];

type Gender = "male" | "female";

function buildEmployees() {
  let maleIndex = 0;
  let femaleIndex = 0;
  let serial = 1;

  return messSpecs
    .flatMap((messSpec) =>
      Array.from({ length: 5 }, (_, roomIndex) =>
        Array.from({ length: 8 }, (_, employeeIndex) => {
          const gender: Gender =
            messSpec.type === "mixture"
              ? (roomIndex * 8 + employeeIndex) % 2 === 0
                ? "male"
                : "female"
              : (messSpec.type as Gender);

          const index = gender === "male" ? maleIndex++ : femaleIndex++;
          const firstNames =
            gender === "male" ? maleFirstNames : femaleFirstNames;
          const firstName = firstNames[index % firstNames.length];
          const lastName =
            lastNames[Math.floor(index / firstNames.length) % lastNames.length];
          const sequence = serial++;
          const createdAt = new Date(
            Date.UTC(2025, 5, 1) + (sequence % 540) * 86_400_000,
          ).toISOString();
          const birth = new Date(
            Date.UTC(1985, 0, 1) + ((sequence * 71) % 6_500) * 86_400_000,
          )
            .toISOString()
            .slice(0, 10);

          return {
            name: `${firstName} ${lastName}`,
            birth,
            phone: `+62 812-0000-${String(sequence).padStart(4, "0")}`,
            nik: 317_101_000_000_000 + sequence,
            address: `Jl. Melati No. ${(sequence % 80) + 1}, ${cities[sequence % cities.length]}`,
            email: `employee${String(sequence).padStart(3, "0")}${EMPLOYEE_EMAIL_DOMAIN}`,
            createdAt,
            gender,
            role: employeeRoles[sequence % employeeRoles.length],
            status:
              sequence % 9 === 0
                ? ("not-active" as const)
                : ("active" as const),
            roomName: `${messSpec.name} - Room ${String(roomIndex + 1).padStart(2, "0")}`,
          };
        }),
      ),
    )
    .flat();
}

const roomSpecs = messSpecs.flatMap((messSpec) =>
  Array.from({ length: 5 }, (_, roomIndex) => ({
    name: `${messSpec.name} - Room ${String(roomIndex + 1).padStart(2, "0")}`,
    messName: messSpec.name,
    capacity: 8,
    type: messSpec.type,
    description: `Standard 8-person room in ${messSpec.name}, ${messSpec.location}.`,
    createdAt: new Date(
      Date.UTC(2025, 4, 1) + roomIndex * 7 * 86_400_000,
    ).toISOString(),
  })),
);

const employeeSpecs = buildEmployees();

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required");
  }

  const owner = await db
    .select({ id: profiles.id })
    .from(profiles)
    .where(eq(profiles.id, OWNER_ID))
    .limit(1);
  if (owner.length === 0) {
    throw new Error(`Owner profile not found: ${OWNER_ID}`);
  }

  const conflictingMess = await db
    .select({ userId: mess.userId })
    .from(mess)
    .where(
      inArray(
        mess.name,
        messSpecs.map((spec) => spec.name),
      ),
    );
  const conflictingRooms = await db
    .select({ userId: rooms.userId })
    .from(rooms)
    .where(
      inArray(
        rooms.name,
        roomSpecs.map((spec) => spec.name),
      ),
    );
  const conflictingEmployees = await db
    .select({ userId: employes.userId })
    .from(employes)
    .where(
      inArray(
        employes.name,
        employeeSpecs.map((spec) => spec.name),
      ),
    );

  for (const row of [
    ...conflictingMess,
    ...conflictingRooms,
    ...conflictingEmployees,
  ]) {
    if (row.userId !== OWNER_ID) {
      throw new Error(
        "A planned seed name is already owned by another user; aborting without writes.",
      );
    }
  }

  const insertedMesses = await db
    .insert(mess)
    .values(
      messSpecs.map((spec, index) => ({
        userId: OWNER_ID,
        name: spec.name,
        location: spec.location,
        capacityRoom: 10,
        capacityEmploye: 8,
        type: spec.type,
        deskripcion: spec.description,
        status: "active" as const,
        createdAt: new Date(
          Date.UTC(2025, 3, 1) + index * 10 * 86_400_000,
        ).toISOString(),
      })),
    )
    .onConflictDoUpdate({
      target: mess.name,
      set: {
        userId: sql.raw("excluded.user_id"),
        location: sql.raw("excluded.location"),
        capacityRoom: sql.raw("excluded.capacity_room"),
        capacityEmploye: sql.raw("excluded.capacity_employe"),
        type: sql.raw("excluded.type"),
        deskripcion: sql.raw("excluded.deskripcion"),
        status: sql.raw("excluded.status"),
      },
    })
    .returning({ id: mess.id, name: mess.name });

  const messIdByName = new Map(insertedMesses.map((row) => [row.name, row.id]));

  const insertedRooms = await db
    .insert(rooms)
    .values(
      roomSpecs.map((spec) => ({
        userId: OWNER_ID,
        meesId: messIdByName.get(spec.messName)!,
        name: spec.name,
        capacity: spec.capacity,
        type: spec.type,
        deskripcion: spec.description,
        status: "active" as const,
        createdAt: spec.createdAt,
      })),
    )
    .onConflictDoUpdate({
      target: rooms.name,
      set: {
        userId: sql.raw("excluded.user_id"),
        meesId: sql.raw("excluded.mees_id"),
        capacity: sql.raw("excluded.capacity"),
        type: sql.raw("excluded.type"),
        deskripcion: sql.raw("excluded.deskripcion"),
        status: sql.raw("excluded.status"),
      },
    })
    .returning({ id: rooms.id, name: rooms.name, meesId: rooms.meesId });

  const roomIdByName = new Map(insertedRooms.map((row) => [row.name, row.id]));

  for (let start = 0; start < employeeSpecs.length; start += 50) {
    const batch = employeeSpecs.slice(start, start + 50);
    await db
      .insert(employes)
      .values(
        batch.map((spec) => ({
          userId: OWNER_ID,
          name: spec.name,
          birth: spec.birth,
          phone: spec.phone,
          nik: spec.nik,
          address: spec.address,
          email: spec.email,
          createdAt: spec.createdAt,
          gender: spec.gender,
          role: spec.role,
          status: spec.status,
          roomId: roomIdByName.get(spec.roomName)!,
        })),
      )
      .onConflictDoUpdate({
        target: employes.name,
        set: {
          userId: sql.raw("excluded.user_id"),
          birth: sql.raw("excluded.birth"),
          phone: sql.raw("excluded.phone"),
          nik: sql.raw("excluded.nik"),
          address: sql.raw("excluded.address"),
          email: sql.raw("excluded.email"),
          gender: sql.raw("excluded.gender"),
          role: sql.raw("excluded.role"),
          status: sql.raw("excluded.status"),
          roomId: sql.raw('excluded."roomId"'),
        },
      });
  }

  const [messCount] = await db
    .select({ value: count() })
    .from(mess)
    .where(eq(mess.userId, OWNER_ID));
  const [roomCount] = await db
    .select({ value: count() })
    .from(rooms)
    .where(eq(rooms.userId, OWNER_ID));
  const [employeeCount] = await db
    .select({ value: count() })
    .from(employes)
    .where(eq(employes.userId, OWNER_ID));

  const seededMessCount = await db
    .select({ value: count() })
    .from(mess)
    .where(like(mess.name, `${SEED_PREFIX}%`));
  const seededRoomCount = await db
    .select({ value: count() })
    .from(rooms)
    .where(like(rooms.name, `${SEED_PREFIX}%`));
  const seededEmployeeCount = await db
    .select({ value: count() })
    .from(employes)
    .where(like(employes.email, `%${EMPLOYEE_EMAIL_DOMAIN}`));

  const roomIds = insertedRooms.map((row) => row.id);
  const messIds = insertedMesses.map((row) => row.id);

  const occupancy = await db
    .select({ roomId: employes.roomId, value: count() })
    .from(employes)
    .where(inArray(employes.roomId, roomIds))
    .groupBy(employes.roomId);

  const roomStatuses = await db
    .select({ id: rooms.id, statusCapacity: rooms.statusCapacity })
    .from(rooms)
    .where(inArray(rooms.id, roomIds));

  const messStatuses = await db
    .select({ id: mess.id, statusCapacity: mess.statusCapacity })
    .from(mess)
    .where(inArray(mess.id, messIds));

  const badOccupancy = occupancy.filter((row) => row.value !== 8);
  const badRooms = roomStatuses.filter((row) => row.statusCapacity !== "full");
  const badMesses = messStatuses.filter(
    (row) => row.statusCapacity !== "available",
  );

  const summary = {
    owner: OWNER_ID,
    totals: {
      mess: messCount.value,
      rooms: roomCount.value,
      employes: employeeCount.value,
    },
    seeded: {
      mess: seededMessCount[0].value,
      rooms: seededRoomCount[0].value,
      employes: seededEmployeeCount[0].value,
    },
    occupancy: `${occupancy.length}/25 rooms have 8 employees`,
    roomStatus:
      badRooms.length === 0
        ? "all seeded rooms full"
        : `${badRooms.length} rooms not full`,
    messStatus:
      badMesses.length === 0
        ? "all seeded messes available"
        : `${badMesses.length} messes not available`,
  };

  if (
    seededMessCount[0].value !== 5 ||
    seededRoomCount[0].value !== 25 ||
    seededEmployeeCount[0].value !== 200 ||
    occupancy.length !== 25 ||
    badOccupancy.length > 0 ||
    badRooms.length > 0 ||
    badMesses.length > 0
  ) {
    throw new Error(
      `Seed verification failed: ${JSON.stringify({ ...summary, badOccupancy, badRooms, badMesses })}`,
    );
  }

  console.table(summary);
}

main()
  .catch((error) => {
    console.error(
      "Seed failed:",
      error instanceof Error ? error.message : error,
    );
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$client.end({ timeout: 5 });
  });
