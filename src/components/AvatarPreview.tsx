// AvatarPreview display heart containers and gold over the main game screen.

import { useEffect, useRef, type FC } from "react";
import { drawAvatar } from "../generator/avatar/AvatarPainter";
import { useSettingsStore } from "../stores/settingsStore";
import { css } from "../../styled-system/css";

export interface AvatarPreviewAttrs {
	seed: string;
}

export const AvatarPreview: FC<AvatarPreviewAttrs> = (props: AvatarPreviewAttrs) => {
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const flavor = useSettingsStore((state) => state.flavor);
	useEffect(() => {
		const context = canvasRef.current?.getContext("2d");
		if (!context) return;
		drawAvatar(context, props.seed, { flavor });
	}, [props.seed, flavor]);
	return (
		<div className={css({ display: "flex", alignItems: "center", justifyContent: "center" })}>
			<canvas
				className={css({ w: 64, h: 64 })}
				style={{ imageRendering: "pixelated" }}
				ref={canvasRef}
				width="16"
				height="16"
				data-seed={props.seed}
			/>
		</div>
	);
};
