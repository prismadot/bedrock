import { useState, useEffect, useCallback } from "react";

export interface BannerDismissal {
  bannerId: string;
  dismissedAt: number;
  expiresAt: number;
}

export interface BannerDismissalData {
  dismissals: BannerDismissal[];
}

const STORAGE_KEY = "bedrock_banner_dismissals";
const DEFAULT_DISMISSAL_DURATION = 24 * 60 * 60 * 1000; // 24 hours

// Helper functions for localStorage operations
const getDefaultBannerData = (): BannerDismissalData => ({
  dismissals: [],
});

const getStoredBannerData = (): BannerDismissalData => {
  if (typeof window === "undefined") {
    return getDefaultBannerData();
  }

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return getDefaultBannerData();
    }

    const data: BannerDismissalData = JSON.parse(stored);

    // Clean up expired dismissals
    const now = Date.now();
    const activeDismissals = data.dismissals.filter(
      (dismissal) => dismissal.expiresAt > now
    );

    // If we cleaned up any expired dismissals, save the updated data
    if (activeDismissals.length !== data.dismissals.length) {
      const cleanedData = { dismissals: activeDismissals };
      saveBannerData(cleanedData);
      return cleanedData;
    }

    return data;
  } catch (error) {
    console.error("Error reading banner dismissal data:", error);
    return getDefaultBannerData();
  }
};

const saveBannerData = (data: BannerDismissalData): void => {
  if (typeof window === "undefined") return;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error("Error saving banner dismissal data:", error);
  }
};

// React hook for banner dismissal management
export const useBannerDismissal = () => {
  const [bannerData, setBannerData] =
    useState<BannerDismissalData>(getDefaultBannerData);

  // Load initial data on mount
  useEffect(() => {
    setBannerData(getStoredBannerData());
  }, []);

  const dismissBanner = useCallback(
    (
      bannerId: string,
      durationMs: number = DEFAULT_DISMISSAL_DURATION
    ): void => {
      const now = Date.now();
      const newDismissal: BannerDismissal = {
        bannerId,
        dismissedAt: now,
        expiresAt: now + durationMs,
      };

      // Remove any existing dismissal for this banner and add the new one
      const updatedDismissals = [
        ...bannerData.dismissals.filter((d) => d.bannerId !== bannerId),
        newDismissal,
      ];

      const updatedData: BannerDismissalData = {
        dismissals: updatedDismissals,
      };

      setBannerData(updatedData);
      saveBannerData(updatedData);
    },
    [bannerData.dismissals]
  );

  const isBannerDismissed = useCallback(
    (bannerId: string): boolean => {
      const now = Date.now();
      return bannerData.dismissals.some(
        (dismissal) =>
          dismissal.bannerId === bannerId && dismissal.expiresAt > now
      );
    },
    [bannerData.dismissals]
  );

  const clearDismissal = useCallback(
    (bannerId: string): void => {
      const updatedDismissals = bannerData.dismissals.filter(
        (d) => d.bannerId !== bannerId
      );

      const updatedData: BannerDismissalData = {
        dismissals: updatedDismissals,
      };

      setBannerData(updatedData);
      saveBannerData(updatedData);
    },
    [bannerData.dismissals]
  );

  const clearAllDismissals = useCallback(() => {
    const clearedData = getDefaultBannerData();
    setBannerData(clearedData);
    if (typeof window !== "undefined") {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const getDismissalInfo = useCallback(
    (bannerId: string): BannerDismissal | null => {
      const now = Date.now();
      return (
        bannerData.dismissals.find(
          (dismissal) =>
            dismissal.bannerId === bannerId && dismissal.expiresAt > now
        ) || null
      );
    },
    [bannerData.dismissals]
  );

  return {
    dismissBanner,
    isBannerDismissed,
    clearDismissal,
    clearAllDismissals,
    getDismissalInfo,
  };
};

// Standalone functions for direct usage
export const dismissBanner = (
  bannerId: string,
  durationMs: number = DEFAULT_DISMISSAL_DURATION
): void => {
  try {
    const currentData = getStoredBannerData();
    const now = Date.now();

    const newDismissal: BannerDismissal = {
      bannerId,
      dismissedAt: now,
      expiresAt: now + durationMs,
    };

    // Remove any existing dismissal for this banner and add the new one
    const updatedDismissals = [
      ...currentData.dismissals.filter((d) => d.bannerId !== bannerId),
      newDismissal,
    ];

    const updatedData: BannerDismissalData = {
      dismissals: updatedDismissals,
    };

    saveBannerData(updatedData);
  } catch (error) {
    console.error("Error dismissing banner:", error);
  }
};

export const isBannerDismissed = (bannerId: string): boolean => {
  try {
    const data = getStoredBannerData();
    const now = Date.now();
    return data.dismissals.some(
      (dismissal) =>
        dismissal.bannerId === bannerId && dismissal.expiresAt > now
    );
  } catch (error) {
    console.error("Error checking banner dismissal:", error);
    return false;
  }
};

export const clearBannerDismissal = (bannerId: string): void => {
  try {
    const currentData = getStoredBannerData();
    const updatedDismissals = currentData.dismissals.filter(
      (d) => d.bannerId !== bannerId
    );

    const updatedData: BannerDismissalData = {
      dismissals: updatedDismissals,
    };

    saveBannerData(updatedData);
  } catch (error) {
    console.error("Error clearing banner dismissal:", error);
  }
};

export const clearAllBannerDismissals = (): void => {
  if (typeof window !== "undefined") {
    localStorage.removeItem(STORAGE_KEY);
  }
};
