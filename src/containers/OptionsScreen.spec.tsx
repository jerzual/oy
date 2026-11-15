import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, test, expect } from "vitest";
import { OptionsScreen } from "./OptionsScreen";
import { defaultSettings, useSettingsStore } from "../stores";

afterEach(() => {
	cleanup();
	useSettingsStore.setState(defaultSettings);
	localStorage.clear();
});

const renderScreen = () =>
	render(
		<MemoryRouter>
			<OptionsScreen />
		</MemoryRouter>,
	);

describe("OptionsScreen", () => {
	test("renders labelled controls", () => {
		renderScreen();
		expect(screen.getByRole("combobox", { name: "Controls" })).toBeTruthy();
		expect(screen.getByRole("slider", { name: "Music" })).toBeTruthy();
		expect(screen.getByRole("switch", { name: "Show FPS" })).toBeTruthy();
	});

	test("toggles a switch", () => {
		renderScreen();
		const fps = screen.getByRole("switch", { name: "Show FPS" }) as HTMLInputElement;
		expect(fps.checked).toBe(false);
		fireEvent.click(fps);
		expect(fps.checked).toBe(true);
	});

	test("updates the slider value display", () => {
		renderScreen();
		const music = screen.getByRole("slider", { name: "Music" });
		fireEvent.change(music, { target: { value: "35" } });
		expect(screen.getByText("35%")).toBeTruthy();
		expect((music as HTMLInputElement).style.getPropertyValue("--slider-fill")).toBe("35%");
	});

	test("writes changes to the settings store", () => {
		renderScreen();
		fireEvent.change(screen.getByRole("combobox", { name: "Theme" }), {
			target: { value: "latte" },
		});
		fireEvent.click(screen.getByRole("switch", { name: "Screen shake" }));
		expect(useSettingsStore.getState()).toMatchObject({ flavor: "latte", screenShake: false });
	});

	test("reflects the current store values", () => {
		useSettingsStore.setState({ input: "gamepad", musicVolume: 10 });
		renderScreen();
		expect((screen.getByRole("combobox", { name: "Controls" }) as HTMLSelectElement).value).toBe(
			"gamepad",
		);
		expect(screen.getByText("10%")).toBeTruthy();
	});
});
