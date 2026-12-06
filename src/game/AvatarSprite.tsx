import { useEffect, useMemo, useRef, type FC, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";

import { AVATAR_SIZE } from "../generator/avatar/AvatarPainter";
import { frameIndex, type AvatarAction, type AvatarState } from "../generator/avatar/poses";
import { useSettingsStore } from "../stores/settingsStore";
import { acquireAvatarSheet, applyFrame, handOffset, type Facing } from "./avatarTexture";

export interface AvatarSpriteProps {
	seed: string;
	position?: [x: number, y: number];
	/** movement state, see docs/gameplay.md#states */
	state?: AvatarState;
	facing?: Facing;
	/** what the arms do: shoot, melee swing… */
	action?: AvatarAction;
	/**
	 * Drawn at the hand of the current frame (guns, melee weapons), mirrored with
	 * `facing`, hidden when the hand is. Draw them facing left, like the avatar.
	 */
	children?: ReactNode;
}

/**
 * The player avatar as an animated sprite, 1 world unit = 1 sprite pixel.
 * Frames come from the avatar sheet; the animation restarts when `state` changes.
 */
export const AvatarSprite: FC<AvatarSpriteProps> = ({
	seed,
	position = [0, 0],
	state = "idle",
	facing = "left",
	action = "none",
	children,
}) => {
	const handRef = useRef<Group>(null);
	const flavor = useSettingsStore((settings) => settings.flavor);
	const handle = useMemo(() => {
		const acquired = acquireAvatarSheet(seed, flavor);
		// show a frame, not the whole sheet, until the first useFrame
		applyFrame(acquired.texture, acquired.sheet, acquired.sheet.frames.idle.none[0], "left");
		return acquired;
	}, [seed, flavor]);
	useEffect(() => {
		handle.retain();
		return () => handle.release();
	}, [handle]);

	// when the current state started, in clock seconds (null: on the next frame)
	const stateStart = useRef<number | null>(null);
	useEffect(() => {
		stateStart.current = null;
	}, [state]);

	useFrame(({ clock }) => {
		stateStart.current ??= clock.elapsedTime;
		const elapsedMs = (clock.elapsedTime - stateStart.current) * 1000;
		const frame = handle.sheet.frames[state][action][frameIndex(state, elapsedMs)];
		applyFrame(handle.texture, handle.sheet, frame, facing);

		const hand = handRef.current;
		if (!hand) return;
		const offset = handOffset(frame.hand, facing);
		hand.visible = offset !== null;
		if (offset) hand.position.set(offset.x, offset.y, 0.1);
		hand.scale.x = facing === "left" ? 1 : -1;
	});

	return (
		<group position={[position[0], position[1], 0]}>
			<sprite scale={[AVATAR_SIZE, AVATAR_SIZE, 1]}>
				<spriteMaterial map={handle.texture} alphaTest={0.5} />
			</sprite>
			{children && <group ref={handRef}>{children}</group>}
		</group>
	);
};
