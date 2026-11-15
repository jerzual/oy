import { afterEach, describe, expect, test } from "vitest";
import { useGameStore } from "./gameStore";

afterEach(() => useGameStore.getState().reset());

describe("gameStore", () => {
	test("starts with an offline hero", () => {
		const { status, hero, game } = useGameStore.getState();
		expect(status).toBe("starting");
		expect(hero).toMatchObject({ status: "offline", name: "Player", life: 12, gold: 0 });
		expect(hero.uuid).toBeTruthy();
		expect(game).toBeUndefined();
	});

	test("updateHero merges into the hero", () => {
		const { uuid } = useGameStore.getState().hero;
		useGameStore.getState().updateHero({ name: "QWERTY42", gold: 3 });
		expect(useGameStore.getState().hero).toMatchObject({
			uuid,
			name: "QWERTY42",
			gold: 3,
			life: 12,
		});
	});

	test("updateGame does nothing without a game", () => {
		useGameStore.getState().updateGame({ frame: 10 });
		expect(useGameStore.getState().game).toBeUndefined();
	});

	test("updateGame merges into the current game", () => {
		useGameStore.getState().setGame({ status: "playing", mode: "rogue", entities: {}, frame: 0 });
		useGameStore.getState().updateGame({ frame: 10 });
		expect(useGameStore.getState().game).toMatchObject({ status: "playing", frame: 10 });
	});

	test("reset clears the game and creates a new hero", () => {
		const { uuid } = useGameStore.getState().hero;
		useGameStore.getState().setGame({ status: "playing", mode: "rogue", entities: {}, frame: 0 });
		useGameStore.getState().setLobby({ members: [] });
		useGameStore.getState().reset();
		const state = useGameStore.getState();
		expect(state.game).toBeUndefined();
		expect(state.lobby).toBeUndefined();
		expect(state.hero.uuid).not.toBe(uuid);
		expect(typeof state.reset).toBe("function");
	});
});
