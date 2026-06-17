/**
 * Animation Preset Registry
 * Central location for all animation presets
 */

import { AnimationPreset } from "../core/types";
import { buttonPresets } from "./micro/button";
import { textPresets } from "./micro/text";
import { cardPresets } from "./micro/card";

export const presetRegistry: Record<string, AnimationPreset> = {
  ...buttonPresets,
  ...textPresets,
  ...cardPresets,
};

/**
 * Get an animation preset by key
 */
export function getPreset(key: string): AnimationPreset | null {
  return presetRegistry[key] || null;
}

/**
 * Register a new preset
 */
export function registerPreset(key: string, preset: AnimationPreset): void {
  presetRegistry[key] = preset;
}

/**
 * Get all available preset keys
 */
export function getPresetKeys(): string[] {
  return Object.keys(presetRegistry);
}

/**
 * Check if a preset exists
 */
export function hasPreset(key: string): boolean {
  return key in presetRegistry;
}
