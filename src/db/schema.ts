import { pgTable, unique, pgPolicy, uuid, text, timestamp, foreignKey, bigint, date, pgEnum } from "drizzle-orm/pg-core"
import { and, sql } from "drizzle-orm"

export const capacity = pgEnum("capacity", ['full', 'available'])
export const gender = pgEnum("gender", ['male', 'female'])
export const messType = pgEnum("mess_type", ['male', 'female', 'mixture'])
export const role = pgEnum("role", ['supervisor', 'operator', 'engineer', 'mechanic', 'technician', 'driver'])
export const status = pgEnum("status", ['active', 'not-active'])


export const profiles = pgTable("profiles", {
	id: uuid().primaryKey().notNull(),
	username: text(),
	email: text(),
	avatarUrl: text("avatar_url"),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).default(sql`(now() AT TIME ZONE 'utc'::text)`).notNull(),
}, (table) => [
	unique("profiles_email_key").on(table.email),
	pgPolicy("Enable users to view their own data only", { as: "permissive", for: "select", to: ["authenticated"], using: sql`(( SELECT auth.uid() AS uid) = id)` }),
	pgPolicy("Users can insert their own profile.", { as: "permissive", for: "insert", to: ["public"] }),
	pgPolicy("Users can update own profile.", { as: "permissive", for: "update", to: ["public"] }),
]);

export const employes = pgTable("employes", {
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	id: bigint({ mode: "number" }).primaryKey().generatedByDefaultAsIdentity({ name: "employes_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 9223372036854775807, cache: 1 }),
	userId: uuid("user_id").notNull(),
	name: text().notNull(),
	birth: date(),
	phone: text(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	nik: bigint({ mode: "number" }),
	address: text(),
	email: text(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	gender: gender().default('male').notNull(),
	role: role().default('engineer').notNull(),
	status: status().default('active').notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	roomId: bigint({ mode: "number" }),
}, (table) => [
	foreignKey({
			columns: [table.roomId],
			foreignColumns: [rooms.id],
			name: "employes_roomId_fkey"
		}).onUpdate("cascade").onDelete("set null"),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [profiles.id],
			name: "employes_user_id_fkey"
		}).onUpdate("cascade").onDelete("cascade"),
	unique("employes_name_key").on(table.name),
	unique("employes_nik_key").on(table.nik),
	pgPolicy("Enable delete for users based on user_id", { as: "permissive", for: "delete", to: ["public"], using: sql`(( SELECT auth.uid() AS uid) = user_id)` }),
	pgPolicy("Enable insert for authenticated users only", { as: "permissive", for: "insert", to: ["authenticated"] }),
	pgPolicy("Enable insert for users based on user_id", { as: "permissive", for: "insert", to: ["public"] }),
	pgPolicy("Enable update for users based on user_id", { as: "permissive", for: "update", to: ["public"] }),
	pgPolicy("Enable users to view their own data only", { as: "permissive", for: "select", to: ["authenticated"] }),
]);

export const inventoryRoom = pgTable("inventory_room", {
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	id: bigint({ mode: "number" }).primaryKey().generatedByDefaultAsIdentity({ name: "beds_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 9223372036854775807, cache: 1 }),
	userId: uuid("user_id").notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	roomId: bigint("room_id", { mode: "number" }).notNull(),
	name: text().notNull(),
	deskripcion: text(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	status: status().default('active').notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	amount: bigint({ mode: "number" }).default(sql`'1'`).notNull(),
}, (table) => [
	foreignKey({
			columns: [table.roomId],
			foreignColumns: [rooms.id],
			name: "inventory_room_room_id_fkey"
		}).onUpdate("cascade").onDelete("cascade"),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [profiles.id],
			name: "inventory_room_user_id_fkey"
		}).onUpdate("cascade").onDelete("cascade"),
	unique("beds_name_key").on(table.name),
	pgPolicy("Enable delete for users based on user_id", { as: "permissive", for: "delete", to: ["public"], using: sql`(( SELECT auth.uid() AS uid) = user_id)` }),
	pgPolicy("Enable insert for authenticated users only", { as: "permissive", for: "insert", to: ["authenticated"] }),
	pgPolicy("Enable insert for users based on user_id", { as: "permissive", for: "insert", to: ["public"] }),
	pgPolicy("Enable update for users based on user_id", { as: "permissive", for: "update", to: ["public"] }),
	pgPolicy("Enable users to view their own data only", { as: "permissive", for: "select", to: ["authenticated"] }),
]);

export const mess = pgTable("mess", {
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	id: bigint({ mode: "number" }).primaryKey().generatedByDefaultAsIdentity({ name: "mess_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 9223372036854775807, cache: 1 }),
	userId: uuid("user_id").notNull(),
	name: text().notNull(),
	location: text(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	capacityRoom: bigint("capacity_room", { mode: "number" }).default(sql`'30'`),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations

	type: messType().default('mixture').notNull(),
	deskripcion: text(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	status: status().default('active').notNull(),
	statusCapacity: capacity("status_capacity").default('available').notNull(),
}, (table) => [
	foreignKey({
			columns: [table.userId],
			foreignColumns: [profiles.id],
			name: "mess_user_id_fkey"
		}).onUpdate("cascade").onDelete("cascade"),
	unique("mess_name_key").on(table.name),
	pgPolicy("Enable delete for users based on user_id", { as: "permissive", for: "delete", to: ["public"], using: sql`(( SELECT auth.uid() AS uid) = user_id)` }),
	pgPolicy("Enable insert for authenticated users only", { as: "permissive", for: "insert", to: ["authenticated"] }),
	pgPolicy("Enable insert for users based on user_id", { as: "permissive", for: "insert", to: ["public"] }),
	pgPolicy("Enable update for users based on email", { as: "permissive", for: "update", to: ["public"] }),
	pgPolicy("Enable users to view their own data only", { as: "permissive", for: "select", to: ["authenticated"] }),
]);

export const rooms = pgTable("rooms", {
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	id: bigint({ mode: "number" }).primaryKey().generatedByDefaultAsIdentity({ name: "rooms_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 9223372036854775807, cache: 1 }),
	userId: uuid("user_id").notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	meesId: bigint("mees_id", { mode: "number" }).notNull(),
	name: text().notNull(),
    type: messType().default('mixture').notNull(),
	capacity: bigint({ mode: "number" }).default(sql`'6'`),
	deskripcion: text(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	status: status().default('active').notNull(),
	statusCapacity: capacity("status_capacity").default('available').notNull(),
}, (table) => [
	foreignKey({
			columns: [table.meesId],
			foreignColumns: [mess.id],
			name: "rooms_mees_id_fkey"
		}).onUpdate("cascade").onDelete("cascade"),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [profiles.id],
			name: "rooms_user_id_fkey"
		}).onUpdate("cascade").onDelete("cascade"),
	pgPolicy("Enable delete for users based on user_id", { as: "permissive", for: "delete", to: ["public"], using: sql`(( SELECT auth.uid() AS uid) = user_id)` }),
	pgPolicy("Enable insert for authenticated users only", { as: "permissive", for: "insert", to: ["authenticated"] }),
	pgPolicy("Enable insert for users based on user_id", { as: "permissive", for: "insert", to: ["public"] }),
	pgPolicy("Enable update for users based on email", { as: "permissive", for: "update", to: ["public"] }),
	pgPolicy("Enable users to view their own data only", { as: "permissive", for: "select", to: ["authenticated"] }),
]);



export type Employes = typeof employes.$inferSelect ;
export type Rooms = typeof rooms.$inferSelect;
export type Mess = typeof mess.$inferSelect;