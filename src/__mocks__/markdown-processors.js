// Mock for ES module packages used in FormulaUtils component
// This helps resolve ES module import issues in Jest tests

const mockRemarkParse = function() {
  return {
    use: function() {
      return this;
    }
  };
};

const mockRemarkMath = function() {
  return {
    use: function() {
      return this;
    }
  };
};

const mockRemarkRehype = function() {
  return {
    use: function() {
      return this;
    }
  };
};

const mockRehypeKatex = function() {
  return {
    use: function() {
      return this;
    }
  };
};

const mockRehypeStringify = function() {
  return {
    use: function() {
      return this;
    }
  };
};

module.exports = {
  remarkParse: mockRemarkParse,
  remarkMath: mockRemarkMath,
  remarkRehype: mockRemarkRehype,
  rehypeKatex: mockRehypeKatex,
  rehypeStringify: mockRehypeStringify
};
