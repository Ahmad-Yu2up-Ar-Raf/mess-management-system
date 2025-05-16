import { relations } from "drizzle-orm/relations";
import { usersInAuth, profiles, beds, employes, rooms, mess } from "./schema";




export const profilesRelations = relations(profiles, ({one, many}) => ({
	usersInAuth: one(usersInAuth, {
		fields: [profiles.id],
		references: [usersInAuth.id]
	}),
	employes: many(employes),
	beds: many(beds),
	messes: many(mess),
	rooms: many(rooms),
}));

export const usersInAuthRelations = relations(usersInAuth, ({many}) => ({
	profiles: many(profiles),
}));

export const employesRelations = relations(employes, ({one}) => ({
	bed: one(beds, {
		fields: [employes.bed],
		references: [beds.id]
	}),
	profile: one(profiles, {
		fields: [employes.userId],
		references: [profiles.id]
	}),
}));

export const bedsRelations = relations(beds, ({one, many}) => ({
	employes: many(employes),
	room: one(rooms, {
		fields: [beds.roomId],
		references: [rooms.id]
	}),
	profile: one(profiles, {
		fields: [beds.userId],
		references: [profiles.id]
	}),
}));

export const roomsRelations = relations(rooms, ({one, many}) => ({
	beds: many(beds),
	mess: one(mess, {
		fields: [rooms.meesId],
		references: [mess.id]
	}),
	profile: one(profiles, {
		fields: [rooms.userId],
		references: [profiles.id]
	}),
}));

export const messRelations = relations(mess, ({one, many}) => ({
	profile: one(profiles, {
		fields: [mess.userId],
		references: [profiles.id]
	}),
	rooms: many(rooms),
}));