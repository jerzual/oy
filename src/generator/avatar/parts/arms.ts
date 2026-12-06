import type { Arms, Point, Pose } from "../poses";
import type { PixelGrid } from "../PixelGrid";
import type { AvatarTraits } from "../traits";

interface ArmShape {
	/** sleeve pixels, in the shirt color */
	sleeve: readonly Point[];
	/** the hand, in the skin color; guns and melee weapons attach here */
	hand: Point;
}

const p = (x: number, y: number): Point => ({ x, y });

/**
 * Arms around the torso (x 7–9, y 9–12). Facing left: the front arm is on x 6 and
 * below, the back arm on x 10.
 */
const ARMS: Record<Exclude<Arms, "hidden">, ArmShape> = {
	swingFront: { sleeve: [p(6, 10)], hand: p(6, 11) },
	swingBack: { sleeve: [p(10, 10)], hand: p(10, 11) },
	raised: { sleeve: [p(10, 9)], hand: p(11, 8) },
	// aiming forward, at gun height
	forward: { sleeve: [p(6, 10)], hand: p(5, 10) },
	meleeUp: { sleeve: [p(6, 9)], hand: p(5, 8) },
	meleeDown: { sleeve: [p(6, 11)], hand: p(5, 12) },
};

/** Hand position before the body offset, `null` when the arm is hidden. */
export function handOf(arms: Arms): Point | null {
	return arms === "hidden" ? null : ARMS[arms].hand;
}

export function drawArms(grid: PixelGrid, { shirt, skin }: AvatarTraits, { arms }: Pose): void {
	if (arms === "hidden") return;
	const { sleeve, hand } = ARMS[arms];
	for (const { x, y } of sleeve) grid.set(x, y, shirt.base);
	grid.set(hand.x, hand.y, skin.base);
}
