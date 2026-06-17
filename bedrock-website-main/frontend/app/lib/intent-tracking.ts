import { useState, useEffect, useCallback } from 'react';

export interface IntentSession {
  intentId: string;
  intentName: string;
  confidence: number;
  timestamp: number;
  query: string;
}

export interface IntentHistory {
  currentIntent: IntentSession | null;
  history: IntentSession[];
  sessionStarted: number;
}

const STORAGE_KEY = "bedrock_user_intent";
const MAX_HISTORY = 10; // Keep last 10 intent classifications
const SESSION_DURATION = 24 * 60 * 60 * 1000; // 24 hours

// Helper functions for localStorage operations
const getDefaultIntentData = (): IntentHistory => ({
  currentIntent: null,
  history: [],
  sessionStarted: Date.now(),
});

const getStoredIntentData = (): IntentHistory => {
  if (typeof window === "undefined") {
    return getDefaultIntentData();
  }

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return getDefaultIntentData();
    }

    const data: IntentHistory = JSON.parse(stored);

    // Check if session has expired
    const now = Date.now();
    if (now - data.sessionStarted > SESSION_DURATION) {
      console.log("🕒 Intent session expired, resetting");
      localStorage.removeItem(STORAGE_KEY);
      return getDefaultIntentData();
    }

    return data;
  } catch (error) {
    console.error("Error reading intent data:", error);
    return getDefaultIntentData();
  }
};

const saveIntentData = (data: IntentHistory): void => {
  if (typeof window === "undefined") return;
  
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error("Error saving intent data:", error);
  }
};

// React hook for intent tracking
export const useIntentTracking = () => {
  const [intentData, setIntentData] = useState<IntentHistory>(getDefaultIntentData);

  // Load initial data on mount
  useEffect(() => {
    setIntentData(getStoredIntentData());
  }, []);

  const setIntent = useCallback((
    intentId: string,
    intentName: string,
    confidence: number,
    query: string
  ): boolean => {
    // Only set intent if confidence is high enough
    if (confidence < 0.7) {
      console.log(
        `🎯 Intent confidence too low: ${confidence} < 0.7, not setting intent`
      );
      return false;
    }

    const timestamp = Date.now();
    const newIntentSession: IntentSession = {
      intentId,
      intentName,
      confidence,
      timestamp,
      query,
    };

    const updatedData: IntentHistory = {
      currentIntent: newIntentSession,
      history: [
        newIntentSession,
        ...intentData.history.slice(0, MAX_HISTORY - 1),
      ],
      sessionStarted: intentData.sessionStarted || timestamp,
    };

    setIntentData(updatedData);
    saveIntentData(updatedData);

    console.log(`🎯 Intent set: ${intentId} (confidence: ${confidence})`);
    return true;
  }, [intentData.history, intentData.sessionStarted]);

  const clearIntent = useCallback(() => {
    const clearedData = getDefaultIntentData();
    setIntentData(clearedData);
    if (typeof window !== "undefined") {
      localStorage.removeItem(STORAGE_KEY);
      console.log("🧹 Intent data cleared");
    }
  }, []);

  const hasIntent = useCallback((intentId: string): boolean => {
    return intentData.currentIntent?.intentId === intentId;
  }, [intentData.currentIntent]);

  const getAnalytics = useCallback(() => {
    const intentCounts: Record<string, number> = {};

    intentData.history.forEach((session) => {
      intentCounts[session.intentId] = (intentCounts[session.intentId] || 0) + 1;
    });

    return {
      currentIntent: intentData.currentIntent?.intentId || null,
      totalClassifications: intentData.history.length,
      intentDistribution: intentCounts,
      sessionAge: intentData.sessionStarted ? Date.now() - intentData.sessionStarted : 0,
      mostFrequentIntent:
        Object.entries(intentCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || null,
    };
  }, [intentData]);

  return {
    currentIntent: intentData.currentIntent,
    intentHistory: intentData.history,
    setIntent,
    clearIntent,
    hasIntent,
    getAnalytics,
  };
};

// Standalone functions for backward compatibility
export const setUserIntent = (
  intentId: string,
  intentName: string,
  confidence: number,
  query: string
): boolean => {
  if (confidence < 0.7) {
    console.log(
      `🎯 Intent confidence too low: ${confidence} < 0.7, not setting intent`
    );
    return false;
  }

  try {
    const currentData = getStoredIntentData();
    const timestamp = Date.now();

    const newIntentSession: IntentSession = {
      intentId,
      intentName,
      confidence,
      timestamp,
      query,
    };

    const updatedData: IntentHistory = {
      currentIntent: newIntentSession,
      history: [
        newIntentSession,
        ...currentData.history.slice(0, MAX_HISTORY - 1),
      ],
      sessionStarted: currentData.sessionStarted || timestamp,
    };

    saveIntentData(updatedData);
    console.log(`🎯 Intent set: ${intentId} (confidence: ${confidence})`);
    return true;
  } catch (error) {
    console.error("Error setting intent:", error);
    return false;
  }
};

export const getCurrentUserIntent = (): IntentSession | null => {
  return getStoredIntentData().currentIntent;
};

export const hasUserIntent = (intentId: string): boolean => {
  const current = getCurrentUserIntent();
  return current?.intentId === intentId;
};

export const clearUserIntent = (): void => {
  if (typeof window !== "undefined") {
    localStorage.removeItem(STORAGE_KEY);
    console.log("🧹 Intent data cleared");
  }
};

export const getUserIntentAnalytics = () => {
  const data = getStoredIntentData();
  const intentCounts: Record<string, number> = {};

  data.history.forEach((session) => {
    intentCounts[session.intentId] = (intentCounts[session.intentId] || 0) + 1;
  });

  return {
    currentIntent: data.currentIntent?.intentId || null,
    totalClassifications: data.history.length,
    intentDistribution: intentCounts,
    sessionAge: data.sessionStarted ? Date.now() - data.sessionStarted : 0,
    mostFrequentIntent:
      Object.entries(intentCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || null,
  };
};
