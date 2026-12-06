// @ts-check
// `@type` JSDoc annotations allow editor autocompletion and type checking
// (when paired with `@ts-check`).
// There are various equivalent ways to declare your Docusaurus config.
// See: https://docusaurus.io/docs/api/docusaurus-config

const path = require('path'); // Added to use path.resolve in the custom plugin
const { themes: prismThemes } = require('prism-react-renderer');

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'ShinCore Technologies',
  tagline: 'Enterprise Information Security & Technical Documentation',
  favicon: 'img/raw-logo.png',

  url: 'https://t-shikuro.github.io',
  baseUrl: '/documentation-site/',
  organizationName: 't-shikuro', // Usually your GitHub org/user name.
  projectName: 'documentation-site',
  deploymentBranch: 'Deployment', // Branch for deployment
  trailingSlash: false,
  onBrokenLinks: 'throw',
  onBrokenMarkdownLinks: 'warn',

  markdown: {
    mermaid: true,
  },

  themes: [
    '@docusaurus/theme-mermaid',
    [
      require.resolve('@easyops-cn/docusaurus-search-local'),
      /** @type {import("@easyops-cn/docusaurus-search-local").PluginOptions} */
      ({
        hashed: true,
        language: ['en'],
        indexDocs: true,
        indexBlog: false,
        indexPages: true,
        docsRouteBasePath: '/docs',
        highlightSearchTermsOnTargetPage: true,
        explicitSearchResultPath: true,
      }),
    ],
  ],

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  presets: [
    [
      '@docusaurus/preset-classic',
      ({
        docs: {
          sidebarPath: './sidebars.js',
        },
        blog: {
          routeBasePath: '/blog',
          showReadingTime: true,
        },
        theme: {
          customCss: './src/css/custom.css',
        },
      }),
    ],
  ],

  plugins: [
    require.resolve('docusaurus-plugin-image-zoom'),
    function yamlLoaderPlugin() {
      return {
        name: 'yaml-loader-plugin',
        configureWebpack() {
          return {
            module: {
              rules: [
                {
                  test: /\.ya?ml$/,
                  use: 'yaml-loader',
                },
              ],
            },
          };
        },
      };
    },
  ],

  themeConfig: {
    image: 'img/shincore-social-card.jpg',
    mermaid: {
      theme: { light: 'neutral', dark: 'dark' },
    },
    navbar: {
      title: 'ShinCore',
      logo: {
        alt: 'ShinCore Shield Logo',
        src: 'img/raw-logo.png',
        srcDark: 'img/raw-logo-dark.jpg',
      },
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'tutorialSidebar',
          position: 'left',
          label: 'Documentation',
        },
        {
          to: '/docs/Reference/shincore-rest-api-reference',
          label: 'API Reference',
          position: 'left',
        },
        {
          to: '/docs/Reference/glossary',
          label: 'Glossary',
          position: 'left',
        },
        {
          to: '/release-notes',
          label: 'Release Notes',
          position: 'left',
        },
        {
          href: 'https://github.com/t-shikuro/documentation-site',
          position: 'right',
          className: 'header-github-link',
          'aria-label': 'GitHub repository',
        },
        {
          href: 'https://www.linkedin.com/in/ted-s-723a2b95/',
          position: 'right',
          className: 'header-linkedin-link',
          'aria-label': 'LinkedIn profile',
        },
        {
          href: '/documentation-site/resume.pdf',
          label: 'Resume',
          position: 'right',
          target: '_blank',
        },
      ],
    },

    zoom: {
      selector: '.markdown :not(em) > img',
      background: {
        light: 'rgb(255, 255, 255)',
        dark: 'rgb(50, 50, 50)',
      },
    },

    footer: {
      links: [
        {
          title: 'Documentation',
          items: [
            { label: 'Introduction', to: '/docs/' },
            { label: 'Enterprise Glossary', to: '/docs/Reference/glossary' },
            { label: 'REST API Reference', to: '/docs/Reference/shincore-rest-api-reference' },
            { label: 'Release Notes', to: '/release-notes' },
          ],
        },
        {
          title: 'Connect',
          items: [
            { label: 'Contact Me', to: '/contact' },
            { label: 'LinkedIn', href: 'https://www.linkedin.com/in/ted-s-723a2b95/' },
            { label: 'GitHub Repository', href: 'https://github.com/t-shikuro/documentation-site' },
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} Ted Shin · ShinCore Technologies (Simulated Enterprise Portfolio)`,
    },

    prism: {
      darkTheme: prismThemes.dracula,
      defaultLanguage: 'javascript',
    },

    scripts: [
      {
      src: 'https://zgo.at',
      async: true,
      'data-goatcounter': 'https://shincore-docs.goatcounter.com/count',
      'data-goatcounter-settings': '{"no_onload": true}',
      },
    ],
  },
};

module.exports = config;
