import type { FC } from "react";

import { GameScene } from "../game/GameScene";
import { useGameStore } from "../stores";
import { css } from "../../styled-system/css";

export interface GameScreenAttrs {
	type?: string;
}

export const GameScreen: FC<GameScreenAttrs> = () => {
	const heroName = useGameStore((state) => state.hero.name);
	return (
		<div className={css({ position: "fixed", inset: 0, bg: "bg.canvas" })}>
			<GameScene avatarSeed={heroName} />
		</div>
	);
};
