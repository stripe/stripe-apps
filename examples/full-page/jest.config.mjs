import uiExtensionJestConfig from '@stripe/ui-extension-tools/jest.config.ui-extension.mjs';

export default {
  ...uiExtensionJestConfig,
  moduleNameMapper: {
    ...uiExtensionJestConfig.moduleNameMapper,
    // Mirror the `@/*` path alias from tsconfig.json.
    '^@/(.*)$': '<rootDir>/src/$1',
  },
};
