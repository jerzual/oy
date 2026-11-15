import type { FC, OptionHTMLAttributes, Ref, SelectHTMLAttributes } from "react";
import { cx } from "../../styled-system/css";
import { select, type SelectVariantProps } from "../../styled-system/recipes";
import { useFieldControlProps } from "./FormField";

export type SelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, "size"> &
	SelectVariantProps & {
		invalid?: boolean;
		ref?: Ref<HTMLSelectElement>;
	};

/**
 * Native `<select>` with the field look. In browsers supporting customizable selects
 * (`appearance: base-select`) the dropdown is styled too; elsewhere it falls back to the OS picker.
 */
export const Select: FC<SelectProps> = ({ size, invalid, className, children, ...props }) => {
	const classes = select({ size });
	return (
		<div className={cx(classes.root, className)}>
			<select {...useFieldControlProps(invalid)} className={classes.control} {...props}>
				{children}
			</select>
			<span className={classes.indicator} aria-hidden />
		</div>
	);
};

export type OptionProps = OptionHTMLAttributes<HTMLOptionElement>;

export const Option: FC<OptionProps> = ({ children, ...props }) => (
	<option {...props}>{children}</option>
);
