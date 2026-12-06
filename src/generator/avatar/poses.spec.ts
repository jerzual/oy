import { describe, expect, test } from "vitest";
import { ANIMATIONS, AVATAR_STATES, frameIndex, withAction } from "./poses";

describe("poses", () => {
	test("every state has frames, animated ones have a frame duration", () => {
		for (const state of AVATAR_STATES) {
			const { frames, frameMs } = ANIMATIONS[state];
			expect(frames.length).toBeGreaterThan(0);
			// a single frame is still (null), several frames need a duration
			expect(frames.length === 1 ? frameMs === null : (frameMs ?? 0) > 0).toBe(true);
		}
	});

	test("frameIndex loops over the frames", () => {
		expect(frameIndex("run", 0)).toBe(0);
		expect(frameIndex("run", 99)).toBe(0);
		expect(frameIndex("run", 100)).toBe(1);
		expect(frameIndex("run", 450)).toBe(0);
		expect(frameIndex("idle", 600)).toBe(1);
		expect(frameIndex("fall", 12345)).toBe(0);
		expect(frameIndex("run", -50)).toBe(0);
	});

	test("actions replace the arms, except for the dead", () => {
		const idle = ANIMATIONS.idle.frames[0];
		expect(withAction(idle, "none")).toBe(idle);
		expect(withAction(idle, "shoot").arms).toBe("forward");
		expect(withAction(idle, "meleeUp").arms).toBe("meleeUp");
		expect(withAction(idle, "shoot").legs).toBe(idle.legs);
		const dead = ANIMATIONS.dead.frames[0];
		expect(withAction(dead, "shoot")).toBe(dead);
	});
});
