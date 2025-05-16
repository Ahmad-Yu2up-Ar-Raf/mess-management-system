import { pgTable, foreignKey, unique, pgPolicy, uuid, text, bigint, date, boolean, timestamp } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"

export const usersInAuth = pgTable("auth.users", {
    id: uuid().primaryKey().notNull(),
    email: text(),
    created_at: timestamp("created_at", { withTimezone: true, mode: 'string' }),
    updated_at: timestamp("updated_at", { withTimezone: true, mode: 'string' })
})

export const profiles = pgTable("profiles", {
	id: uuid().primaryKey().notNull(),
	username: text(),
	email: text(),
	avatarUrl: text("avatar_url"),
}, (table) => [
	foreignKey({
			columns: [table.id],
			foreignColumns: [usersInAuth.id],
			name: "profiles_id_fkey"
		}).onDelete("cascade"),
	unique("profiles_email_key").on(table.email),
	pgPolicy("Enable users to view their own data only", { as: "permissive", for: "select", to: ["authenticated"], using: sql`(( SELECT auth.uid() AS uid) = id)` }),
	pgPolicy("Users can update own profile.", { as: "permissive", for: "update", to: ["public"] }),
	pgPolicy("Users can insert their own profile.", { as: "permissive", for: "insert", to: ["public"] }),
]);

export const employes = pgTable("employes", {
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	id: bigint({ mode: "number" }).primaryKey().generatedByDefaultAsIdentity({ name: "employes_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 9223372036854775807, cache: 1 }),
	userId: uuid("user_id"),
	name: text(),
	gender: text().default('male'),
	birth: date(),
	phone: text(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	nik: bigint({ mode: "number" }),
	role: text(),
	status: boolean().default(true),
	address: text(),
	email: text(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	bed: bigint({ mode: "number" }),
}, (table) => [
	foreignKey({
			columns: [table.bed],
			foreignColumns: [beds.id],
			name: "employes_bed_fkey"
		}).onUpdate("cascade").onDelete("restrict"),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [profiles.id],
			name: "employes_user_id_fkey"
		}).onUpdate("cascade").onDelete("restrict"),
	unique("employes_nik_key").on(table.nik),
]);

export const beds = pgTable("beds", {
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	id: bigint({ mode: "number" }).primaryKey().generatedByDefaultAsIdentity({ name: "beds_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 9223372036854775807, cache: 1 }),
	userId: uuid("user_id"),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	roomId: bigint("room_id", { mode: "number" }),
	name: text(),
	status: boolean(),
	deskripcion: text(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.roomId],
			foreignColumns: [rooms.id],
			name: "beds_room_id_fkey"
		}).onUpdate("cascade").onDelete("restrict"),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [profiles.id],
			name: "beds_user_id_fkey"
		}).onUpdate("cascade").onDelete("restrict"),
]);

export const mess = pgTable("mess", {
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	id: bigint({ mode: "number" }).primaryKey().generatedByDefaultAsIdentity({ name: "mess_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 9223372036854775807, cache: 1 }),
	userId: uuid("user_id"),
	name: text(),
	location: text(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	capacityRoom: bigint("capacity_room", { mode: "number" }).default(sql`'30'`),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	capacityEmployee: bigint("capacity_employee", { mode: "number" }).default(sql`'60'`),
	type: text(),
	status: boolean(),
	deskripcion: text(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.userId],
			foreignColumns: [profiles.id],
			name: "mess_user_id_fkey"
		}).onUpdate("cascade").onDelete("restrict"),
	unique("mess_name_key").on(table.name),
]);

export const rooms = pgTable("rooms", {
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	id: bigint({ mode: "number" }).primaryKey().generatedByDefaultAsIdentity({ name: "rooms_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 9223372036854775807, cache: 1 }),
	userId: uuid("user_id"),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	meesId: bigint("mees_id", { mode: "number" }),
	name: text(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	capacity: bigint({ mode: "number" }).default(sql`'6'`),
	type: text().default('standar'),
	status: boolean().default(true),
	deskripcion: text(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.meesId],
			foreignColumns: [mess.id],
			name: "rooms_mees_id_fkey"
		}).onUpdate("cascade").onDelete("restrict"),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [profiles.id],
			name: "rooms_user_id_fkey"
		}).onUpdate("cascade").onDelete("restrict"),
	unique("rooms_name_key").on(table.name),
]);
