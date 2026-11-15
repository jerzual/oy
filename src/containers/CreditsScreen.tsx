import type { FC, ReactNode } from "react";
import { Link } from "react-router";
import { css } from "../../styled-system/css";
import { button } from "../../styled-system/recipes";

export interface CreditsScreenAttrs {
	type?: string;
}

const openSource = [
	"React",
	"three.js",
	"Colyseus",
	"rot.js",
	"matter.js",
	"Panda CSS",
	"Catppuccin",
	"Press Start 2P",
];

const sectionTitle = css({
	fontSize: "xs",
	lineHeight: "tight",
	textTransform: "uppercase",
	letterSpacing: "wide",
	color: "fg.muted",
});
const paragraph = css({ textStyle: "body", color: "fg" });
const name = css({ color: "primary" });

const Section: FC<{ title: string; children: ReactNode }> = ({ title, children }) => (
	<section className={css({ display: "flex", flexDir: "column", gap: "2" })}>
		<h3 className={sectionTitle}>{title}</h3>
		{children}
	</section>
);

export const CreditsScreen: FC<CreditsScreenAttrs> = () => {
	return (
		<div id="credits" className={css({ display: "flex", flexDir: "column", gap: "6" })}>
			<h2 className={css({ textStyle: "heading" })}>Credits</h2>

			<Section title="Code and design">
				<p className={paragraph}>
					by <strong className={name}>benjilegnard</strong>
				</p>
			</Section>

			<Section title="Tiles and sprites">
				<p className={paragraph}>
					by <strong className={name}>thisisellian</strong>
				</p>
			</Section>

			<Section title="Open source">
				<p className={paragraph}>Contains code from these open-source projects:</p>
				<ul className={css({ display: "flex", flexDir: "column", gap: "1", pl: "4" })}>
					{openSource.map((project) => (
						<li
							key={project}
							className={css({
								textStyle: "body",
								_before: { content: '"> "', color: "primary" },
							})}
						>
							{project}
						</li>
					))}
				</ul>
			</Section>

			<Link to="/" className={button({ variant: "secondary", fullWidth: true })}>
				Back
			</Link>
		</div>
	);
};
