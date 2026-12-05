import { schema, t, type SchemaType } from "@colyseus/schema";

export const Vector2 = schema(
	{
		x: t.float32().default(0),
		y: t.float32().default(0),
	},
	"Vector2",
);
export type Vector2 = SchemaType<typeof Vector2>;

export const PlayerState = schema(
	{
		name: t.string().default("Player"),
		sessionId: t.string().default(""),
		position: Vector2,
		velocity: Vector2,
		life: t.uint8().default(12),
		score: t.uint16().default(0),
		gold: t.uint16().default(0),
	},
	"PlayerState",
);
export type PlayerState = SchemaType<typeof PlayerState>;

export const GameRoomState = schema(
	{
		players: t.map(PlayerState),
		seed: t.string().default(""),
		gameMode: t.string().default("freeroam"),
	},
	"GameRoomState",
);
export type GameRoomState = SchemaType<typeof GameRoomState>;
