import { useEffect } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { FlavorName } from "@catppuccin/palette";

export const inputModes = ["keyboard", "gamepad", "touch"] as const;
export type InputMode = (typeof inputModes)[number];

export interface SettingsState {
	input: InputMode;
	flavor: FlavorName;
	/** 0–100 */
	musicVolume: number;
	/** 0–100 */
	effectsVolume: number;
	screenShake: boolean;
	showFps: boolean;
}

export interface SettingsActions {
	setSetting: <K extends keyof SettingsState>(key: K, value: SettingsState[K]) => void;
	resetSettings: () => void;
}

export type SettingsStore = SettingsState & SettingsActions;

export const defaultSettings: SettingsState = {
	input: "keyboard",
	flavor: "mocha",
	musicVolume: 80,
	effectsVolume: 100,
	screenShake: true,
	showFps: false,
};

/** Player preferences, persisted in localStorage. */
export const useSettingsStore = create<SettingsStore>()(
	persist(
		(set) => ({
			...defaultSettings,
			setSetting: (key, value) => set({ [key]: value }),
			resetSettings: () => set(defaultSettings),
		}),
		{
			name: "oy:settings",
			version: 1,
			storage: createJSONStorage(() => localStorage),
			// the server renders defaults, rehydrate on the client after mount to avoid a hydration mismatch
			skipHydration: true,
			partialize: ({ input, flavor, musicVolume, effectsVolume, screenShake, showFps }) => ({
				input,
				flavor,
				musicVolume,
				effectsVolume,
				screenShake,
				showFps,
			}),
		},
	),
);

/**
 * Loads persisted settings once mounted and applies the ones that live outside React
 * (the catppuccin flavor is a `data-flavor` attribute on <html>). Call once, near the root.
 */
export function useSettingsSync() {
	useEffect(() => {
		void useSettingsStore.persist.rehydrate();
	}, []);

	const flavor = useSettingsStore((state) => state.flavor);
	useEffect(() => {
		document.documentElement.dataset.flavor = flavor;
	}, [flavor]);
}
