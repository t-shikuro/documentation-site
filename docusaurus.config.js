const path = require('path');
const { execFileSync } = require('child_process');
const { themes: prismThemes } = require('prism-react-renderer');

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'ShinCore Technologies',
  tagline: 'Enterprise Information Security & Technical Documentation',
  favicon: 'img/raw-logo.png',
  scripts: [
      {
        src: 'https://gc.zgo.at/count.js',
        async: true,
        'data-goatcounter': 'https://shincore-docs.goatcounter.com/count',
        'data-goatcounter-settings': '{"no_onload": true}',
      },
    ],
  url: 'https://t-shikuro.github.io',
  baseUrl: '/documentation-site/',
  organizationName: 't-shikuro',
  projectName: 'documentation-site',
  deploymentBranch: 'Deployment',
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
          showLastUpdateTime: true,
          showLastUpdateAuthor: false,  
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
    [
      '@scalar/docusaurus',
      {
        label: 'API Playground',
        route: '/api-explorer',
        showNavLink: false,
        configuration: {
          // Must include baseUrl ('/documentation-site/api/shincore-openapi.yaml') so GitHub Pages resolves the static asset
          url: '/documentation-site/api/shincore-openapi.yaml',
          theme: 'kepler',s
          layout: 'modern',
          darkMode: true,
          showSidebar: true,
          hideModels: false,
          hideTestRequestButton: true,
          defaultOpenAllTags: true,
        },
      },
    ],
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
        function readTimesPlugin() {
      return {
        name: 'generate-read-times-plugin',
        async loadContent() {
          const fs = require('fs');
          execFileSync('node', ['scripts/generate-read-times.js'], { stdio: 'inherit' });
          execFileSync('node', ['scripts/generate-llms-txt.js'], { stdio: 'inherit' });
          const md = fs.readFileSync(path.join(__dirname, 'src/data/resume.md'), 'utf8');
          fs.writeFileSync(
            path.join(__dirname, 'src/data/resumeRaw.json'),
            JSON.stringify({ markdown: md }),
            'utf8'
          );
        },
        getPathsToWatch() {
          return ['docs/**/*.{md,mdx}', 'src/data/resume.md'];
        },
      };
    },
  ],

  themeConfig: {
    tableOfContents: {
      minHeadingLevel: 2,
      maxHeadingLevel: 4,
    },
    colorMode: {
      defaultMode: 'dark',
      disableSwitch: false,
      respectPrefersColorScheme: false,
    },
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
          to: '/docs/reference/shincore-rest-api-reference',
          label: 'API Reference',
          position: 'left',
        },
        {
          to: '/api-explorer',
          label: 'API Playground',
          position: 'left',
        },
        {
          to: '/docs/reference/glossary',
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
          to: '/resume',
          label: 'Resume',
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
      style: 'dark',
      logo: {
        alt: 'ShinCore Technologies Logo',
        src: 'img/raw-logo.png',
        href: '/',
        width: 48,
        height: 48,
      },

      links: [
        {
          title: 'Documentation',
          items: [
            { label: 'Introduction', to: '/docs/' },
            { label: 'Enterprise Glossary', to: '/docs/reference/glossary' },
            { label: 'REST API Reference', to: '/docs/reference/shincore-rest-api-reference' },
            { label: 'Interactive API Playground', to: '/api-explorer' },
            { label: 'Release Notes', to: '/release-notes' },
          ],
        },
        {
          title: 'AI & Developer Assets',
          items: [
            { label: 'llms.txt (AI Corpus Index)', to: 'pathname:///llms.txt' },
            { label: 'llms-full.txt (Full RAG Context)', to: 'pathname:///llms-full.txt' },
            { label: 'docs-index.json (Structured JSON Corpus)', to: 'pathname:///docs-index.json' },
            { label: 'OpenAPI 3.1 Spec (YAML)', to: 'pathname:///api/shincore-openapi.yaml' },
          ],
        },
        {
          title: 'Connect',
          items: [
            { label: 'Resume & Bio', to: '/resume' },
            { label: 'LinkedIn', href: 'https://www.linkedin.com/in/ted-s-723a2b95/' },
            { label: 'GitHub Repository', href: 'https://github.com/t-shikuro/documentation-site' },
            { label: 'CI / Build Status', href: 'https://github.com/t-shikuro/documentation-site/actions' },
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} Ted Shin · ShinCore Technologies (Simulated Enterprise Portfolio)`,
    },

    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
      defaultLanguage: 'javascript',
      additionalLanguages: ['bash', 'json', 'yaml', 'python', 'hcl', 'docker'],
    },
  },
};

module.exports = config;