import {fileURLToPath} from 'node:url';
import {dirname} from 'node:path';
import {FlatCompat} from '@eslint/eslintrc';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const compat = new FlatCompat({ baseDirectory: __dirname });

/** @type {import('eslint').Linter.FlatConfig[]} */
const eslintConfig = [
  ...compat.extends('next/core-web-vitals', 'next/typescript'),

  // Project-wide rules
  {
    files: ['**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-explicit-any': ['warn', { ignoreRestArgs: true }]
    }
  },
  {
    files: [
      '**/*.d.ts',
      '**/eslint.config.*',
      '**/*.config.*',
      'next-env.d.ts'
    ],
    rules: {
      '@typescript-eslint/no-explicit-any': 'off'
    }
  }
];

export default eslintConfig;