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

  themes: ['@docusaurus/theme-mermaid'],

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
    image: 'img/docusaurus-social-card.jpg',
    mermaid: {
      theme: { light: 'neutral', dark: 'base' },
      options: {
        themeVariables: {
          darkMode: true,
          background: '#0f172a',
          primaryColor: '#1e293b',
          primaryTextColor: '#f8fafc',
          primaryBorderColor: '#38bdf8',
          lineColor: '#38bdf8',
          secondaryColor: '#0f172a',
          tertiaryColor: '#1e293b',
          edgeLabelBackground: '#0f172a',
          clusterBkg: '#0b1120',
          clusterBorder: '#475569',
          actorBkg: '#1e293b',
          actorBorder: '#38bdf8',
          actorTextColor: '#f8fafc',
          signalColor: '#38bdf8',
          signalTextColor: '#f8fafc',
        },
      },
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
          label: 'GitHub',
          position: 'right',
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
            { label: 'LinkedIn', href: 'https://www.linkedin.com/in/tshin/' },
            { label: 'GitHub Repository', href: 'https://github.com/t-shikuro/documentation-site' },
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} Ted Shin`,
    },

    prism: {
      darkTheme: prismThemes.dracula,
      defaultLanguage: 'javascript',
    },

    scripts: [
      {
        src: './js/clipboard.js',
        async: true,
        defer: true,
      },
    ],
  },
};

module.exports = config;
