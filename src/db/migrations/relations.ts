import { relations } from "drizzle-orm/relations";
import { profiles, mess, rooms, employes } from "./schema";

export const messRelations = relations(mess, ({one, many}) => ({
	profile: one(profiles, {
		fields: [mess.userId],
		references: [profiles.id]
	}),
	rooms: many(rooms),
}));

export const profilesRelations = relations(profiles, ({many}) => ({
	messes: many(mess),
	employes: many(employes),
	rooms: many(rooms),
}));

export const employesRelations = relations(employes, ({one}) => ({
	room: one(rooms, {
		fields: [employes.roomId],
		references: [rooms.id]
	}),
	profile: one(profiles, {
		fields: [employes.userId],
		references: [profiles.id]
	}),
}));

export const roomsRelations = relations(rooms, ({one, many}) => ({
	employes: many(employes),
	mess: one(mess, {
		fields: [rooms.meesId],
		references: [mess.id]
	}),
	profile: one(profiles, {
		fields: [rooms.userId],
		references: [profiles.id]
	}),
}));