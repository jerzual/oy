import { useEffect, useMemo, useRef, type FC } from "react";
import { useFrame } from "@react-three/fiber";
import type { Sprite } from "three";

import { AVATAR_SIZE } from "../generator/avatar/AvatarPainter";
import { useSettingsStore } from "../stores/settingsStore";
import { createAvatarTexture } from "./avatarTexture";

export interface AvatarSpriteProps {
	seed: string;
	position?: [x: number, y: number];
}

/** The player avatar as a sprite, 1 world unit = 1 sprite pixel. */
export const AvatarSprite: FC<AvatarSpriteProps> = ({ seed, position = [0, 0] }) => {
	const ref = useRef<Sprite>(null);
	const flavor = useSettingsStore((state) => state.flavor);
	const texture = useMemo(() => createAvatarTexture(seed, flavor), [seed, flavor]);
	useEffect(() => () => texture.dispose(), [texture]);

	// idle bob: one whole pixel up every half second, stepped like a 2-frame animation
	useFrame(({ clock }) => {
		if (!ref.current) return;
		ref.current.position.y = position[1] + (Math.floor(clock.elapsedTime * 2) % 2);
	});

	return (
		<sprite
			ref={ref}
			position={[position[0], position[1], 0]}
			scale={[AVATAR_SIZE, AVATAR_SIZE, 1]}
		>
			<spriteMaterial map={texture} alphaTest={0.5} />
		</sprite>
	);
};
