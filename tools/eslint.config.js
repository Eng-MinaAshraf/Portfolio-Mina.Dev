const globals = require('globals');

module.exports = [
  {
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'script',
      globals: {
        ...globals.browser,
        ...globals.es2021,
        // Known implicit globals across files that will be flagged until fixed
        navMobile: 'readonly',
        scrollBtnMode: 'readonly',
        isAr: 'readonly',
        obs: 'readonly',
        projectData: 'readonly',
        // External dependencies
        lucide: 'readonly',
        Sortable: 'readonly',
        marked: 'readonly',
        DOMPurify: 'readonly',
        cloudinary: 'readonly',
        gtag: 'readonly',
        dataLayer: 'readonly'
      }
    },
    rules: {
      'no-undef': 'error',
      'no-implicit-globals': 'warn',
      'no-empty': 'error',
      'no-unused-vars': ['warn', { argsIgnorePattern: '^_' }]
    }
  }
];
