const globals = require('globals');

module.exports = [
  {
    files: ['../api/**/*.js', 'api/**/*.js'],
    languageOptions: { sourceType: 'commonjs', globals: { ...globals.node } }
  },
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
        dataLayer: 'readonly',
        // Defined in other script files loaded on the same page
        ModalA11y: 'readonly',
        openAdminLogin: 'readonly',
        closeAdminLogin: 'readonly',
        openProjModal: 'readonly',
        closeProjModal: 'readonly',
        goToModalSlide: 'readonly',
        nextModalSlide: 'readonly',
        animateName: 'readonly',
        startTyping: 'readonly',
        animateCounters: 'readonly'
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
