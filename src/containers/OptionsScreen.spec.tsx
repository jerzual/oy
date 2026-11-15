import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, test, expect } from "vitest";
import { OptionsScreen } from "./OptionsScreen";

afterEach(cleanup);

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

	test("applies the selected flavor to the document", () => {
		renderScreen();
		fireEvent.change(screen.getByRole("combobox", { name: "Theme" }), {
			target: { value: "latte" },
		});
		expect(document.documentElement.dataset.flavor).toBe("latte");
	});
});
