// OptionsScreen lets the player pick controls, theme, audio levels and display settings.

import { useEffect, useState, type FC } from "react";
import { Link } from "react-router";
import type { FlavorName } from "@catppuccin/palette";

import { FormField, Option, Select, Slider, Toggle } from "../elements";
import { css } from "../../styled-system/css";
import { button } from "../../styled-system/recipes";

export interface OptionsScreenAttrs {
	type?: string;
}

const inputs = ["keyboard", "gamepad", "touch"] as const;
type InputMode = (typeof inputs)[number];

const flavors: Record<FlavorName, string> = {
	mocha: "Mocha",
	macchiato: "Macchiato",
	frappe: "Frappé",
	latte: "Latte",
};

const percent = (value: number) => `${value}%`;

export const OptionsScreen: FC<OptionsScreenAttrs> = () => {
	const [input, setInput] = useState<InputMode>("keyboard");
	const [flavor, setFlavor] = useState<FlavorName>("mocha");
	const [music, setMusic] = useState(80);
	const [effects, setEffects] = useState(100);
	const [screenShake, setScreenShake] = useState(true);
	const [showFps, setShowFps] = useState(false);

	// flavor semantic tokens are scoped by `data-flavor`, set it on <html> to theme the whole app
	useEffect(() => {
		document.documentElement.dataset.flavor = flavor;
	}, [flavor]);

	return (
		<form
			name="options"
			className={css({ display: "flex", flexDir: "column", gap: "6" })}
			onSubmit={(event) => event.preventDefault()}
		>
			<h2 className={css({ textStyle: "heading" })}>Options</h2>

			<FormField label="Controls">
				<Select value={input} onChange={(event) => setInput(event.target.value as InputMode)}>
					{inputs.map((mode) => (
						<Option key={mode} value={mode}>
							{mode}
						</Option>
					))}
				</Select>
			</FormField>

			<FormField label="Theme">
				<Select value={flavor} onChange={(event) => setFlavor(event.target.value as FlavorName)}>
					{Object.entries(flavors).map(([value, name]) => (
						<Option key={value} value={value}>
							{name}
						</Option>
					))}
				</Select>
			</FormField>

			<FormField label="Music">
				<Slider value={music} onValueChange={setMusic} showValue={percent} />
			</FormField>

			<FormField label="Effects">
				<Slider value={effects} onValueChange={setEffects} showValue={percent} />
			</FormField>

			<FormField label="Screen shake" layout="inline">
				<Toggle checked={screenShake} onCheckedChange={setScreenShake} />
			</FormField>

			<FormField label="Show FPS" layout="inline">
				<Toggle checked={showFps} onCheckedChange={setShowFps} />
			</FormField>

			<Link to="/" className={button({ variant: "secondary", fullWidth: true })}>
				Back
			</Link>
		</form>
	);
};
