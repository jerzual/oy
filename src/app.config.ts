import config, { type ConfigOptions } from "@colyseus/tools";
import { defineRoom } from "@colyseus/core";
import { GameRoom } from "./server/GameRoom";

export default config({
	rooms: {
		game: defineRoom(GameRoom),
	},
	options: {
		// keeps rooms and clients across server restarts, saved in .devmode.json: development only
		devMode: process.env.NODE_ENV !== "production",
	},
});
