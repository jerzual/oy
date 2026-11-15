import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, test } from "vitest";
import { defaultSettings, useSettingsStore, useSettingsSync } from "./settingsStore";

afterEach(() => {
	cleanup();
	useSettingsStore.setState(defaultSettings);
	localStorage.clear();
	delete document.documentElement.dataset.flavor;
});

describe("settingsStore", () => {
	test("starts with the defaults", () => {
		expect(useSettingsStore.getState()).toMatchObject(defaultSettings);
	});

	test("setSetting updates a single setting", () => {
		useSettingsStore.getState().setSetting("musicVolume", 42);
		expect(useSettingsStore.getState()).toMatchObject({ ...defaultSettings, musicVolume: 42 });
	});

	test("resetSettings restores the defaults", () => {
		useSettingsStore.getState().setSetting("showFps", true);
		useSettingsStore.getState().resetSettings();
		expect(useSettingsStore.getState().showFps).toBe(false);
	});

	test("persists settings only, not actions", () => {
		useSettingsStore.getState().setSetting("flavor", "frappe");
		const stored = JSON.parse(localStorage.getItem("oy:settings") ?? "{}");
		expect(stored.state).toEqual({ ...defaultSettings, flavor: "frappe" });
	});
});

describe("useSettingsSync", () => {
	test("rehydrates persisted settings and applies the flavor to <html>", async () => {
		localStorage.setItem(
			"oy:settings",
			JSON.stringify({ state: { ...defaultSettings, flavor: "latte" }, version: 1 }),
		);
		renderHook(() => useSettingsSync());
		await act(async () => {});
		expect(useSettingsStore.getState().flavor).toBe("latte");
		expect(document.documentElement.dataset.flavor).toBe("latte");
	});
});
