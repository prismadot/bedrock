import { Button, ButtonColor, ButtonVariant } from "@/app/partials/button";
import { getLinkProps } from "@/app/lib/cta-utils";
import { QueryLink } from "@/app/components/marketing/callout-section/types";

interface HeaderCTAProps {
  enabled: boolean;
  buttonText: string;
  buttonLink: QueryLink | null;
  className?: string;
  color?: 'primary' | 'accent' | 'light';
  variant?: 'solid' | 'outline' | 'transparent';
}

export function HeaderCTA({
  enabled,
  buttonText,
  buttonLink,
  className = "",
  color = 'accent',
  variant = 'solid'
}: HeaderCTAProps) {
  if (!enabled || !buttonText || !buttonLink) {
    return null;
  }

  // Map color string to ButtonColor enum
  const buttonColor = color === 'primary'
    ? ButtonColor.PRIMARY
    : color === 'light'
      ? ButtonColor.LIGHT
      : ButtonColor.ACCENT;

  // Map variant string to ButtonVariant enum
  const buttonVariant = variant === 'outline'
    ? ButtonVariant.OUTLINE
    : variant === 'transparent'
      ? ButtonVariant.TRANSPARENT
      : ButtonVariant.SOLID;

  return (
    <Button color={buttonColor}
      variant={buttonVariant}
      className={className}
      {...getLinkProps(buttonLink)}
      animationPreset="button.lift">
      {buttonText}
    </Button>
  );
}