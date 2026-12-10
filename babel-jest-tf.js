// babel-jest 23 ships babel-core 6, which cannot load the Babel 7 preset this
// repo pins (metro-react-native-babel-preset@0.51.1). This transformer runs
// @babel/core 7 directly instead, so `npm test` works on modern Node.
//
// Three fixes are layered on top of the metro preset:
// 1. @babel/plugin-transform-flow-strip-types runs first. The preset's own
//    copy of that plugin leaves Flow annotations behind on class methods
//    when combined with a current @babel/core (e.g. AnimatedWithChildren),
//    which then fails to parse.
// 2. @babel/plugin-transform-react-jsx runs in its own pass, whose copy
//    inside the preset leaves JSX untouched in some large files
//    (Libraries/Lists/VirtualizedList.js).
// 3. A second commonjs pass converts the hoisted `import` helpers for
//    @babel/runtime that the preset leaves in files with no real
//    import/export syntax (pure CommonJS + Flow types) to `require(...)`.
const babel = require('@babel/core')
const crypto = require('crypto')
const fs = require('fs')
const path = require('path')

const METRO_PRESET = require.resolve('metro-react-native-babel-preset')
const COMMONJS_PLUGIN = require.resolve('@babel/plugin-transform-modules-commonjs')
const FLOW_STRIP_PLUGIN = require.resolve('@babel/plugin-transform-flow-strip-types')
const JSX_PLUGIN = require.resolve('@babel/plugin-transform-react-jsx')

function transform(src, filename, opts) {
  return babel.transformSync(src, Object.assign({
    filename,
    babelrc: false,
    configFile: false,
    sourceType: 'module',
    parserOpts: { plugins: ['flow', 'jsx'] },
    compact: false,
  }, opts)).code
}

module.exports = {
  process(src, filename) {
    // Standalone first pass: stripping Flow types together with the metro
    // preset in one traversal still leaks annotations on class methods
    // (transform-classes copies the original parameter nodes), so strip
    // them in their own pass before the preset runs.
    let code = transform(src, filename, { plugins: [FLOW_STRIP_PLUGIN] })
    // JSX gets its own pass: listing the JSX plugin alongside the metro
    // preset in a single traversal leaves JSX untouched in some large
    // react-native files (Libraries/Lists/VirtualizedList.js), and the
    // preset's own copy has the same problem there. A standalone pass
    // transforms it reliably.
    code = transform(code, filename, { plugins: [JSX_PLUGIN] })
    code = transform(code, filename, { presets: [METRO_PRESET] })
    code = transform(code, filename, { plugins: [COMMONJS_PLUGIN] })
    return { code }
  },
  getCacheKey(fileData, filename, configString) {
    return crypto
      .createHash('md5')
      .update(fileData)
      .update(configString)
      .update(fs.readFileSync(path.join(__dirname, 'babel-jest-tf.js')))
      .digest('hex')
  },
}
