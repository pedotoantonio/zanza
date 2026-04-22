// @zanza/config
// Shared configurations for ESLint, TypeScript, and Tailwind

module.exports = {
  // Export paths for programmatic access
  paths: {
    eslint: {
      base: require.resolve('../eslint/base.js'),
      react: require.resolve('../eslint/react.js'),
      nest: require.resolve('../eslint/nest.js'),
    },
    typescript: {
      base: require.resolve('../typescript/base.json'),
      react: require.resolve('../typescript/react.json'),
      nest: require.resolve('../typescript/nest.json'),
    },
    tailwind: require.resolve('../tailwind/preset.js'),
  },
};
