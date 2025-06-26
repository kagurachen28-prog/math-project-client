// Mock for unist-util-visit
const visit = (tree, test, visitor) => {
  if (typeof test === 'function') {
    visitor = test;
    test = null;
  }
  
  const visitNode = (node, index, parent) => {
    if (!test || test === node.type || (typeof test === 'function' && test(node))) {
      visitor(node, index, parent);
    }
    
    if (node.children) {
      node.children.forEach((child, i) => visitNode(child, i, node));
    }
  };
  
  visitNode(tree, null, null);
};

// Constants used by unist-util-visit
const CONTINUE = true;
const SKIP = 'skip';
const EXIT = false;

module.exports = { visit, CONTINUE, SKIP, EXIT };