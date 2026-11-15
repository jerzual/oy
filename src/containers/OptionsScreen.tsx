// OptionsScreen lets the player pick controls, theme, audio levels and display settings.

import type { FC } from "react";
import { Link } from "react-router";
import type { FlavorName } from "@catppuccin/palette";
import { useShallow } from "zustand/react/shallow";

import { FormField, Option, Select, Slider, Toggle } from "../elements";
import { inputModes, useSettingsStore, type InputMode } from "../stores";
import { css } from "../../styled-system/css";
import { button } from "../../styled-system/recipes";

export interface OptionsScreenAttrs {
	type?: string;
}

const flavors: Record<FlavorName, string> = {
	mocha: "Mocha",
	macchiato: "Macchiato",
	frappe: "Frappé",
	latte: "Latte",
};

const percent = (value: number) => `${value}%`;

export const OptionsScreen: FC<OptionsScreenAttrs> = () => {
	const { input, flavor, musicVolume, effectsVolume, screenShake, showFps, setSetting } =
		useSettingsStore(
			useShallow(
				({ input, flavor, musicVolume, effectsVolume, screenShake, showFps, setSetting }) => ({
					input,
					flavor,
					musicVolume,
					effectsVolume,
					screenShake,
					showFps,
					setSetting,
				}),
			),
		);

	return (
		<form
			name="options"
			className={css({ display: "flex", flexDir: "column", gap: "6" })}
			onSubmit={(event) => event.preventDefault()}
		>
			<h2 className={css({ textStyle: "heading" })}>Options</h2>

			<FormField label="Controls">
				<Select
					value={input}
					onChange={(event) => setSetting("input", event.target.value as InputMode)}
				>
					{inputModes.map((mode) => (
						<Option key={mode} value={mode}>
							{mode}
						</Option>
					))}
				</Select>
			</FormField>

			<FormField label="Theme">
				<Select
					value={flavor}
					onChange={(event) => setSetting("flavor", event.target.value as FlavorName)}
				>
					{Object.entries(flavors).map(([value, name]) => (
						<Option key={value} value={value}>
							{name}
						</Option>
					))}
				</Select>
			</FormField>

			<FormField label="Music">
				<Slider
					value={musicVolume}
					onValueChange={(value) => setSetting("musicVolume", value)}
					showValue={percent}
				/>
			</FormField>

			<FormField label="Effects">
				<Slider
					value={effectsVolume}
					onValueChange={(value) => setSetting("effectsVolume", value)}
					showValue={percent}
				/>
			</FormField>

			<FormField label="Screen shake" layout="inline">
				<Toggle
					checked={screenShake}
					onCheckedChange={(checked) => setSetting("screenShake", checked)}
				/>
			</FormField>

			<FormField label="Show FPS" layout="inline">
				<Toggle checked={showFps} onCheckedChange={(checked) => setSetting("showFps", checked)} />
			</FormField>

			<Link to="/" className={button({ variant: "secondary", fullWidth: true })}>
				Back
			</Link>
		</form>
	);
};
