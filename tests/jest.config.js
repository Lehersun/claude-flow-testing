/**
 * Jest Configuration
 * Advanced testing configuration with coverage and reporting
 */

module.exports = {
  // Test environment
  testEnvironment: 'node',

  // Coverage configuration
  coverageDirectory: '../coverage',
  collectCoverageFrom: [
    '../src/**/*.js',
    '!../src/index.js',
    '!../src/**/*.test.js',
    '!../src/**/*.spec.js',
  ],

  // Coverage thresholds - enforce quality standards
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
    // Stricter thresholds for critical modules
    './src/middleware/auth.js': {
      branches: 90,
      functions: 95,
      lines: 90,
      statements: 90,
    },
    './src/utils/password.js': {
      branches: 95,
      functions: 95,
      lines: 95,
      statements: 95,
    },
  },

  // Test file patterns
  testMatch: [
    '**/tests/**/*.test.js',
    '**/tests/**/*.spec.js',
  ],

  // Setup files
  setupFilesAfterEnv: ['<rootDir>/setup.js'],

  // Ignore patterns
  testPathIgnorePatterns: [
    '/node_modules/',
    '/coverage/',
    '/dist/',
  ],

  // Coverage reporters
  coverageReporters: [
    'text',
    'text-summary',
    'html',
    'lcov',
    'json',
  ],

  // Timeouts
  testTimeout: 10000,

  // Globals
  globals: {
    'NODE_ENV': 'test',
  },

  // Module paths
  moduleDirectories: ['node_modules', 'src'],

  // Clear mocks between tests
  clearMocks: true,
  resetMocks: true,
  restoreMocks: true,

  // Verbose output
  verbose: true,

  // Force exit after tests complete
  forceExit: true,

  // Detect open handles
  detectOpenHandles: true,

  // Max workers for parallel execution
  maxWorkers: '50%',

  // Collect coverage from all files
  collectCoverage: false, // Enable via CLI flag

  // Coverage provider
  coverageProvider: 'v8',

  // Transform configuration (if using TypeScript or Babel)
  transform: {},

  // Mock configuration
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/../src/$1',
    '^@tests/(.*)$': '<rootDir>/$1',
  },

  // Error handling
  errorOnDeprecated: true,

  // Notify on completion
  notify: false,
  notifyMode: 'failure-change',
};
