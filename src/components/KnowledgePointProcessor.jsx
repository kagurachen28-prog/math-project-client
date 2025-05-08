import React, { useEffect, useState } from 'react';
import { processKnowledgePoint, processKnowledgePoints } from '../utils/knowledgeUtils';

/**
 * HOC (Higher Order Component) to handle knowledge point examples parsing
 * Automatically processes examples data that comes as raw strings from the server
 * 
 * @param {React.Component} WrappedComponent - The component to wrap
 * @returns {React.Component} - The wrapped component with processed knowledge points
 */
export const withKnowledgePointsProcessing = (WrappedComponent) => {
  return function WithKnowledgePointsProcessing(props) {
    // Process knowledge point or array of knowledge points if they exist in props
    const processedProps = { ...props };
    
    // Process a single knowledge point if it exists
    if (props.knowledgePoint) {
      processedProps.knowledgePoint = processKnowledgePoint(props.knowledgePoint);
    }
    
    // Process an array of knowledge points if it exists
    if (props.knowledgePoints && Array.isArray(props.knowledgePoints)) {
      processedProps.knowledgePoints = processKnowledgePoints(props.knowledgePoints);
    }
    
    return <WrappedComponent {...processedProps} />;
  };
};

/**
 * Hook to process knowledge point examples that might be raw strings from the server
 * 
 * @param {Object|Array} data - Knowledge point or array of knowledge points to process
 * @returns {Object|Array} Processed knowledge point(s) with parsed examples
 */
export const useProcessedKnowledgeData = (data) => {
  const [processedData, setProcessedData] = useState(null);
  
  useEffect(() => {
    if (!data) {
      setProcessedData(null);
      return;
    }
    
    if (Array.isArray(data)) {
      setProcessedData(processKnowledgePoints(data));
    } else {
      setProcessedData(processKnowledgePoint(data));
    }
  }, [data]);
  
  return processedData;
};

export default {
  withKnowledgePointsProcessing,
  useProcessedKnowledgeData
};