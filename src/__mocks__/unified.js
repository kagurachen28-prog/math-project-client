// Mock for unified package to resolve ES module issues in Jest
const mockUnified = function() {
  return {
    use: function() {
      return this;
    },
    process: function() {
      return Promise.resolve({
        toString: function() {
          return '<div class="mock-rendered-formula">Mocked formula</div>';
        }
      });
    }
  };
};

module.exports = {
  unified: mockUnified
};
