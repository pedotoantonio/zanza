/** @type {import("eslint").Linter.Config} */
module.exports = {
  extends: ['./base.js'],
  rules: {
    // NestJS uses decorators heavily which often trigger no-unused-vars
    '@typescript-eslint/no-unused-vars': [
      'warn',
      {
        argsIgnorePattern: '^_',
        varsIgnorePattern: '^_',
      },
    ],

    // Allow any for decorators
    '@typescript-eslint/no-explicit-any': 'off',

    // Allow empty constructors (common in NestJS for DI)
    'no-useless-constructor': 'off',
    '@typescript-eslint/no-useless-constructor': 'off',

    // Interface naming for NestJS (allow I prefix)
    '@typescript-eslint/naming-convention': [
      'warn',
      {
        selector: 'interface',
        format: ['PascalCase'],
        custom: {
          regex: '^I[A-Z]',
          match: false,
        },
      },
    ],

    // No console in production code
    'no-console': ['warn', { allow: ['warn', 'error'] }],
  },
};
