import React, { createContext, useContext, useState, useEffect } from 'react';

// Define default feature flags
const defaultFeatureFlags = {
  // Knowledge points internationalization feature flag
  enableKnowledgePointsI18n: false
};

// Create context for feature flags
const FeatureFlagsContext = createContext({
  ...defaultFeatureFlags,
  toggleFeature: () => {}
});

// Create a provider component
export const FeatureFlagsProvider = ({ children, initialFlags = {} }) => {
  // Try to get flags from localStorage or use defaults
  const getInitialFlags = () => {
    try {
      const storedFlags = localStorage.getItem('featureFlags');
      return storedFlags 
        ? { ...defaultFeatureFlags, ...JSON.parse(storedFlags), ...initialFlags }
        : { ...defaultFeatureFlags, ...initialFlags };
    } catch (e) {
      console.error('Error parsing feature flags from localStorage:', e);
      return { ...defaultFeatureFlags, ...initialFlags };
    }
  };

  const [featureFlags, setFeatureFlags] = useState(getInitialFlags);
  
  // Function to toggle a specific feature flag
  const toggleFeature = (featureKey, value) => {
    if (!(featureKey in featureFlags)) {
      console.warn(`Feature flag '${featureKey}' is not defined.`);
      return;
    }
    
    setFeatureFlags(prevFlags => {
      const newFlags = { 
        ...prevFlags, 
        [featureKey]: value !== undefined ? value : !prevFlags[featureKey] 
      };
      
      // Save to localStorage
      localStorage.setItem('featureFlags', JSON.stringify(newFlags));
      
      return newFlags;
    });
  };
  
  // Save flags to localStorage when they change
  useEffect(() => {
    localStorage.setItem('featureFlags', JSON.stringify(featureFlags));
  }, [featureFlags]);
  
  // The value we'll provide to consumers
  const value = {
    ...featureFlags,
    toggleFeature
  };
  
  return (
    <FeatureFlagsContext.Provider value={value}>
      {children}
    </FeatureFlagsContext.Provider>
  );
};

// Custom hook for using feature flags
export const useFeatureFlags = () => {
  const context = useContext(FeatureFlagsContext);
  if (!context) {
    throw new Error('useFeatureFlags must be used within a FeatureFlagsProvider');
  }
  return context;
};

// HOC for class components
export const withFeatureFlags = (Component) => {
  return (props) => {
    const featureFlags = useFeatureFlags();
    return <Component {...props} featureFlags={featureFlags} />;
  };
};