/**
 * Sanity CMS Adapter for Animation Settings
 */

import { AnimationSettings } from "../core/types";

/**
 * Transform Sanity animation settings to internal format
 */
export function transformSanitySettings(
  sanitySettings: any
): Partial<AnimationSettings> {
  if (!sanitySettings?.animationSettings) {
    return {};
  }

  const settings = sanitySettings.animationSettings;

  const transformed: Partial<AnimationSettings> = {};

  if (typeof settings.enabled === "boolean") {
    transformed.enabled = settings.enabled;
  }

  if (settings.reducedMotion) {
    transformed.reducedMotion = settings.reducedMotion;
  }

  if (settings.mobile) {
    transformed.mobile = {
      reduced: false, // Force mobile animations always enabled
      threshold: settings.mobile.threshold ?? 768,
    };
  }

  if (settings.presets) {
    transformed.presets = {
      buttonHover: settings.presets.buttonHover || "lift",
      textEntrance: settings.presets.textEntrance || "fadeIn",
      intensity: settings.presets.intensity ?? 1,
    };
  }

  return transformed;
}

/**
 * Get animation settings from Sanity settings query
 * This function expects the settings to be available in a React context or prop
 */
export function getAnimationSettingsFromSanity(
  settings: any
): Partial<AnimationSettings> {
  try {
    return transformSanitySettings(settings);
  } catch (error) {
    console.warn("Failed to parse Sanity animation settings:", error);
    return {};
  }
}

/**
 * Validate Sanity animation settings structure
 */
export function validateSanityAnimationSettings(settings: any): boolean {
  if (!settings || typeof settings !== "object") return false;

  // Check for required structure
  const hasValidEnabled = typeof settings.enabled === "boolean";
  const hasValidReducedMotion =
    !settings.reducedMotion ||
    ["respect", "force-on", "force-off"].includes(settings.reducedMotion);

  return hasValidEnabled && hasValidReducedMotion;
}
