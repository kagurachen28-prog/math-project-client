// Polyfill for source-map-js in browser environment
// This provides minimal stubs to prevent errors when postcss tries to use source maps

export const SourceMapConsumer = class {
  constructor() {}
  destroy() {}
};

export const SourceMapGenerator = class {
  constructor() {}
  addMapping() {}
  setSourceContent() {}
  toString() { return ''; }
};

// Make it available globally for modules that expect it
if (typeof window !== 'undefined') {
  window.sourceMap = {
    SourceMapConsumer,
    SourceMapGenerator
  };
}