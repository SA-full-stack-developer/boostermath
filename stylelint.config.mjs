const BEM = /^[a-z][a-z0-9]*(-[a-z0-9]+)*(__[a-z0-9]+(-[a-z0-9]+)*)?(--[a-z0-9]+(-[a-z0-9]+)*)?$/;

export default {
  customSyntax: 'postcss-scss',
  rules: {
    'selector-class-pattern': [
      BEM,
      { message: (name) => `Class "${name}" is not BEM (block__element--modifier)` },
    ],
    'selector-max-type': [
      0,
      { message: (selector) => `"${selector}" uses a tag; give it a BEM class in a component` },
    ],
  },
  overrides: [
    {
      files: ['src/styles.scss', 'src/app/shared/styles/**/*.scss'],
      rules: { 'selector-max-type': null },
    },
  ],
};
