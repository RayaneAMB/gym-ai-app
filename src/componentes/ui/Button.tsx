import { type ButtonHTMLAttributes, forwardRef } from "react";
import { Link, type LinkProps } from "react-router-dom";

import { buttonStyles, type ButtonSize, type ButtonVariant } from "./button-styles";

interface StyleProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export const Button = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement> & StyleProps
>(function Button({ className = "", variant, size, type = "button", ...props }, ref) {
  return (
    <button ref={ref} type={type} className={buttonStyles(variant, size, className)} {...props} />
  );
});

export function ButtonLink({ className = "", variant, size, ...props }: LinkProps & StyleProps) {
  return <Link className={buttonStyles(variant, size, className)} {...props} />;
}
