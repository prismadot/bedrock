import React from "react";
import { LinkProps } from "next/link";

export enum ButtonColor {
  PRIMARY = "primary",
  ACCENT = "accent",
  LIGHT = "light",
}

export enum ButtonVariant {
  SOLID = "solid",
  OUTLINE = "outline",
}

export enum ButtonSize {
  MD = "md",
  LG = "lg",
}

export enum ButtonType {
  LINK = "link",
  BUTTON = "button",
  SUBMIT = "submit",
}

type ButtonBaseProps = {
  children: React.ReactNode;
  color?: ButtonColor;
  variant?: ButtonVariant;
  size?: ButtonSize;
  showArrow?: boolean;
  arrowSide?: "right" | "left";
  checkmark?: boolean;
  className?: string;
  href?: string;
};

type ButtonAsButton = ButtonBaseProps &
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    as?: ButtonType.BUTTON | ButtonType.SUBMIT;
  };

type ButtonAsAnchor = ButtonBaseProps &
  Omit<LinkProps, "href"> &
  React.AnchorHTMLAttributes<HTMLAnchorElement> & {
    as: ButtonType.LINK;
    href: string;
  };

export type TagProps = ButtonAsButton | ButtonAsAnchor;
