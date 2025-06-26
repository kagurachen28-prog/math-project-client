// Mock for unified package
const { MockProcessor } = require('./mock-processor');

const unified = () => new MockProcessor();

module.exports = { unified };