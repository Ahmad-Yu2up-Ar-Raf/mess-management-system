import { relations } from "drizzle-orm/relations";
import { rooms, employes, profiles, inventoryRoom, mess } from "./schema";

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
	inventoryRooms: many(inventoryRoom),
	mess: one(mess, {
		fields: [rooms.meesId],
		references: [mess.id]
	}),
	profile: one(profiles, {
		fields: [rooms.userId],
		references: [profiles.id]
	}),
}));

export const profilesRelations = relations(profiles, ({many}) => ({
	employes: many(employes),
	inventoryRooms: many(inventoryRoom),
	messes: many(mess),
	rooms: many(rooms),
}));

export const inventoryRoomRelations = relations(inventoryRoom, ({one}) => ({
	room: one(rooms, {
		fields: [inventoryRoom.roomId],
		references: [rooms.id]
	}),
	profile: one(profiles, {
		fields: [inventoryRoom.userId],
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