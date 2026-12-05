import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

const config = [
  ...nextVitals,
  ...nextTs,
  {
    ignores: [
      '.next/**',
      '.wrangler/**',
      'out/**',
      'node_modules/**',
      'playwright-report/**',
      'test-results/**',
      'reports/**',
      'next-env.d.ts',
      'crm/**',
    ],
  },
];

export default config;
