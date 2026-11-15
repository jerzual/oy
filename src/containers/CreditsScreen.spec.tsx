import { describe, test, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";

import { CreditsScreen } from "./CreditsScreen";

describe("CreditsScreen", () => {
	test("renders with a back link to home", () => {
		render(
			<MemoryRouter>
				<CreditsScreen />
			</MemoryRouter>,
		);
		expect(screen.getByRole("link", { name: "Back" }).getAttribute("href")).toBe("/");
	});
});
