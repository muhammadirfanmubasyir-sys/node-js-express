module.exports = {
  testEnvironment: 'node',
  coverageDirectory: 'coverage',
  collectCoverageFrom: [
    'src/**/*.js',
    '!src/server.js',
    '!src/middleware/logger.js',
    '!src/utils/seed.js',
    '!**/node_modules/**'
  ],
  coverageReporters: ['text', 'text-summary', 'html', 'lcov'],
  coverageThreshold: {
    global: {
      branches: 90,
      functions: 90,
      lines: 90,
      statements: 90
    }
  },
  testMatch: [
    '**/tests/**/*.test.js',
    '**/*.test.js'
  ],
  verbose: true,
  forceExit: true,
  clearMocks: true,
  testTimeout: 30000
};
