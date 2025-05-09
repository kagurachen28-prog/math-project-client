/**
 * Feature Flags Context
 * 
 * This context provides a way to toggle features on and off throughout the application.
 * It's used for managing feature rollouts and A/B testing.
 */

import React, { createContext, useContext, useState, useEffect } from 'react';

// Default feature flags
const defaultFlags = {
  enableKnowledgePointsI18n: false, // Default to off
};

// Create the context
const FeatureFlagsContext = createContext({
  ...defaultFlags,
  toggleFeature: () => {},
});

/**
 * Feature Flags Provider Component
 */
export const FeatureFlagsProvider = ({ children, initialFlags = {} }) => {
  // Initialize state with defaults merged with provided initial flags
  const [featureFlags, setFeatureFlags] = useState({
    ...defaultFlags,
    ...initialFlags,
  });
  
  // Load flags from localStorage on mount
  useEffect(() => {
    try {
      const savedFlags = localStorage.getItem('featureFlags');
      if (savedFlags) {
        setFeatureFlags(flags => ({
          ...flags,
          ...JSON.parse(savedFlags),
        }));
      }
    } catch (error) {
      console.error('Error loading feature flags from localStorage:', error);
    }
  }, []);
  
  // Save flags to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('featureFlags', JSON.stringify(featureFlags));
  }, [featureFlags]);
  
  // Toggle a specific feature flag
  const toggleFeature = (flagName, value) => {
    if (!(flagName in featureFlags)) {
      console.warn(`Attempted to toggle unknown feature flag: ${flagName}`);
      return;
    }
    
    setFeatureFlags(flags => ({
      ...flags,
      [flagName]: value !== undefined ? value : !flags[flagName],
    }));
  };
  
  // Create the value object for the context provider
  const contextValue = {
    ...featureFlags,
    toggleFeature,
  };
  
  return (
    <FeatureFlagsContext.Provider value={contextValue}>
      {children}
    </FeatureFlagsContext.Provider>
  );
};

/**
 * Hook for using feature flags
 */
export const useFeatureFlags = () => {
  const context = useContext(FeatureFlagsContext);
  if (context === undefined) {
    throw new Error('useFeatureFlags must be used within a FeatureFlagsProvider');
  }
  return context;
};

export default FeatureFlagsContext;