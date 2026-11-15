import type { ChangeEvent, FC, InputHTMLAttributes, Ref } from "react";
import { cx } from "../../styled-system/css";
import { toggle } from "../../styled-system/recipes";
import { useFieldControlProps } from "./FormField";

export type ToggleProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "role"> & {
	onCheckedChange?: (checked: boolean) => void;
	invalid?: boolean;
	ref?: Ref<HTMLInputElement>;
};

/** On/off switch: a native checkbox exposed as `role="switch"`, so it works in forms and with labels. */
export const Toggle: FC<ToggleProps> = ({
	onCheckedChange,
	onChange,
	invalid,
	className,
	...props
}) => {
	const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
		onChange?.(event);
		onCheckedChange?.(event.target.checked);
	};
	return (
		<input
			{...useFieldControlProps(invalid)}
			type="checkbox"
			// native checkboxes expose their checked state to the switch role, no aria-checked needed
			// oxlint-disable-next-line jsx-a11y/role-has-required-aria-props
			role="switch"
			className={cx(toggle(), className)}
			onChange={handleChange}
			{...props}
		/>
	);
};
