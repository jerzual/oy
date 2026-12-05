import type { FC } from "react";
import { Canvas, useFrame } from "@react-three/fiber";

import { AvatarSprite } from "./AvatarSprite";

/**
 * Keeps the orthographic zoom an integer, so every sprite pixel maps to a whole
 * number of screen pixels, and about `viewHeight` world units fit vertically.
 */
const PixelPerfectZoom: FC<{ viewHeight: number }> = ({ viewHeight }) => {
	useFrame(({ camera, size }) => {
		const zoom = Math.max(1, Math.floor(size.height / viewHeight));
		if (camera.zoom === zoom) return;
		camera.zoom = zoom;
		camera.updateProjectionMatrix();
	});
	return null;
};

export interface GameSceneProps {
	/** seed of the player avatar, the name chosen on the join screen */
	avatarSeed: string;
}

export const GameScene: FC<GameSceneProps> = ({ avatarSeed }) => (
	// transparent canvas: the themed page background shows through.
	// `flat` disables tone mapping so palette colors are rendered as is.
	<Canvas orthographic flat camera={{ position: [0, 0, 100] }} gl={{ antialias: false }}>
		<PixelPerfectZoom viewHeight={96} />
		<AvatarSprite seed={avatarSeed} />
	</Canvas>
);
