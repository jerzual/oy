import {
	useState,
	type ChangeEvent,
	type CSSProperties,
	type FC,
	type InputHTMLAttributes,
	type ReactNode,
	type Ref,
} from "react";
import { cx } from "../../styled-system/css";
import { slider } from "../../styled-system/recipes";
import { useFieldControlProps } from "./FormField";

export type SliderProps = Omit<
	InputHTMLAttributes<HTMLInputElement>,
	"type" | "value" | "defaultValue" | "min" | "max" | "step"
> & {
	value?: number;
	defaultValue?: number;
	min?: number;
	max?: number;
	step?: number;
	onValueChange?: (value: number) => void;
	/** show the current value next to the track, optionally formatted */
	showValue?: boolean | ((value: number) => ReactNode);
	invalid?: boolean;
	ref?: Ref<HTMLInputElement>;
};

/** Range slider backed by `<input type="range">`, controlled or uncontrolled. */
export const Slider: FC<SliderProps> = ({
	value,
	defaultValue,
	min = 0,
	max = 100,
	step = 1,
	onValueChange,
	onChange,
	showValue = false,
	invalid,
	className,
	style,
	...props
}) => {
	const [uncontrolled, setUncontrolled] = useState(defaultValue ?? min);
	const current = value ?? uncontrolled;
	const fill = max > min ? ((current - min) / (max - min)) * 100 : 0;
	const classes = slider();

	const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
		const next = event.target.valueAsNumber;
		if (value === undefined) setUncontrolled(next);
		onChange?.(event);
		onValueChange?.(next);
	};

	return (
		<div className={cx(classes.root, className)}>
			<input
				{...useFieldControlProps(invalid)}
				type="range"
				className={classes.control}
				min={min}
				max={max}
				step={step}
				value={current}
				onChange={handleChange}
				style={{ ...style, "--slider-fill": `${fill}%` } as CSSProperties}
				{...props}
			/>
			{showValue ? (
				<output className={classes.value} aria-hidden>
					{typeof showValue === "function" ? showValue(current) : current}
				</output>
			) : null}
		</div>
	);
};
