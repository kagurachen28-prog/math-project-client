/**
 * Mock for styled-components library
 * Returns the original component without styling for testing
 */
import React from 'react';

const styled = (Component) => {
  return (styledProps) => {
    // Return a function that wraps the component
    const StyledComponent = (props) => {
      // If Component is a string (HTML element), render it directly
      if (typeof Component === 'string') {
        return React.createElement(Component, props);
      }
      // If Component is a React component, render it
      if (Component) {
        return React.createElement(Component, props);
      }
      // Fallback for undefined components
      return React.createElement('div', props);
    };
    
    const componentName = Component ? (Component.displayName || Component.name || 'Component') : 'Component';
    StyledComponent.displayName = `Styled(${componentName})`;
    return StyledComponent;
  };
};

// Mock common HTML elements
styled.div = () => (props) => React.createElement('div', props);
styled.span = () => (props) => React.createElement('span', props);
styled.ul = () => (props) => React.createElement('ul', props);
styled.li = () => (props) => React.createElement('li', props);
styled.h1 = () => (props) => React.createElement('h1', props);
styled.h2 = () => (props) => React.createElement('h2', props);
styled.h3 = () => (props) => React.createElement('h3', props);
styled.p = () => (props) => React.createElement('p', props);

export default styled;