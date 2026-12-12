module.exports = {
  preset: 'jest-expo',
  collectCoverageFrom: [
    'models/**/*.ts',
    'services/**/*.ts',
    'controllers/**/*.ts',
    'utils/**/*.ts',
    '!**/*.d.ts',
  ],
  coverageReporters: ['text-summary', 'lcov', 'html'],
  coverageThreshold: {
    global: {
      branches: 85,
      functions: 95,
      lines: 95,
      statements: 90,
    },
  },
};
