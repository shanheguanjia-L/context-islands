(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.CloudAgentOps = root.CloudAgentOps || {};
    Object.assign(root.CloudAgentOps, factory());
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function el(tag, attrs, ...children) {
    const node = document.createElement(tag);
    if (attrs && typeof attrs === 'object') {
      for (const [key, val] of Object.entries(attrs)) {
        if (val === null || val === undefined || val === false) continue;
        if (key === 'className') {
          node.className = String(val);
        } else if (key === 'dataset' && typeof val === 'object') {
          for (const [dk, dv] of Object.entries(val)) {
            node.dataset[dk] = String(dv);
          }
        } else if (key.startsWith('on') && typeof val === 'function') {
          node.addEventListener(key.slice(2).toLowerCase(), val);
        } else if (key === 'disabled' || key === 'checked' || key === 'selected') {
          node[key] = Boolean(val);
        } else if (key === 'value') {
          node.value = String(val);
        } else {
          node.setAttribute(key, String(val));
        }
      }
    }

    for (const child of children.flat()) {
      if (child === null || child === undefined || child === false) continue;
      if (typeof child === 'string' || typeof child === 'number') {
        node.appendChild(document.createTextNode(String(child)));
      } else {
        node.appendChild(child);
      }
    }
    return node;
  }

  function clearNode(node) {
    while (node.firstChild) {
      node.removeChild(node.firstChild);
    }
  }

  function svgEl(tag, attrs, ...children) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    if (attrs && typeof attrs === 'object') {
      for (const [key, val] of Object.entries(attrs)) {
        if (val === null || val === undefined) continue;
        node.setAttribute(key, String(val));
      }
    }
    for (const child of children.flat()) {
      if (child === null || child === undefined) continue;
      if (typeof child === 'string' || typeof child === 'number') {
        node.appendChild(document.createTextNode(String(child)));
      } else {
        node.appendChild(child);
      }
    }
    return node;
  }

  return {
    el,
    clearNode,
    svgEl
  };
});
