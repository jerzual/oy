import type { Vector2 } from "three";
import { nanoid } from "nanoid";
import { create } from "zustand";

export interface GameState {
	status: "paused" | "playing" | "lost";
	mode: "rogue" | "capture-the-flag" | "last-man-standing" | "deathmatch";
	entities: { [id: number]: EntityState };
	frame: number;
}
export interface LevelState {
	status: "generating" | "loading" | "cached" | "loaded";
}
export interface EntityState {
	id: number;
	position: Vector2;
	velocity: number;
	direction: Vector2;
	status: "patrolling" | "aiming" | "jumping" | "running" | "sliding" | "dying" | "dead";
}
export interface HeroState {
	status: "connected" | "offline";
	uuid: string;
	name: string;
	score: number;
	life: number;
	gold: number;
}
export interface LobbyState {
	members: unknown[];
}
export interface WorldState {
	members: unknown[];
}

export interface AppState {
	status: "starting" | "running";
	lobby?: LobbyState;
	game?: GameState;
	hero: HeroState;
}

export interface AppActions {
	setStatus: (status: AppState["status"]) => void;
	updateHero: (hero: Partial<HeroState>) => void;
	setLobby: (lobby: LobbyState | undefined) => void;
	setGame: (game: GameState | undefined) => void;
	updateGame: (game: Partial<GameState>) => void;
	/** back to a fresh state, with a new hero uuid */
	reset: () => void;
}

export type AppStore = AppState & AppActions;

export function getInitialState(): AppState {
	return {
		status: "starting",
		hero: {
			status: "offline",
			uuid: nanoid(),
			name: "Player",
			score: 0,
			life: 12,
			gold: 0,
		},
	};
}

/** Client-side app state: hero, lobby and current game. */
export const useGameStore = create<AppStore>()((set) => ({
	...getInitialState(),
	setStatus: (status) => set({ status }),
	updateHero: (hero) => set((state) => ({ hero: { ...state.hero, ...hero } })),
	setLobby: (lobby) => set({ lobby }),
	setGame: (game) => set({ game }),
	updateGame: (game) => set((state) => (state.game ? { game: { ...state.game, ...game } } : state)),
	// set merges: clear the optional lobby/game explicitly
	reset: () => set({ lobby: undefined, game: undefined, ...getInitialState() }),
}));
