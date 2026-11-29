import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2026-11-01',

  modules: ['@nuxt/content', '@nuxt/fonts'],

  css: ['~/assets/css/main.css'],

  // Server-only values, set through env vars while generating:
  //   NUXT_GITHUB_TOKEN  → token for the GitHub API (higher rate limit)
  //   NUXT_GITHUB_STRICT → "true" makes the build fail if GitHub is unreachable
  runtimeConfig: {
    githubToken: '',
    githubStrict: false,
  },

  app: {
    head: {
      htmlAttrs: { lang: 'fr' },
      titleTemplate: '%s · Steeve Vandecappelle',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content:
            'Steeve Vandecappelle — Ingénieur en développement sénior OPS / Fullstack.',
        },
        { name: 'color-scheme', content: 'dark light' },
      ],
      link: [{ rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' }],
    },
  },

  vite: {
    plugins: [tailwindcss()],
  },

  // Bundle Font Awesome into the server build so it shares one icon
  // library instance with the plugin (otherwise SSR renders no icons).
  build: {
    transpile: [
      '@fortawesome/vue-fontawesome',
      '@fortawesome/fontawesome-svg-core',
      '@fortawesome/free-brands-svg-icons',
      '@fortawesome/free-solid-svg-icons',
    ],
  },

  content: {
    build: {
      markdown: {
        highlight: {
          theme: 'github-dark-default',
          langs: ['python', 'bash', 'ts', 'js', 'yaml'],
        },
      },
    },
    experimental: {
      // Node >= 22.5 ships node:sqlite, no native addon to compile.
      sqliteConnector: 'native',
    },
  },

  fonts: {
    defaults: {
      weights: [400, 500, 600, 700],
    },
    families: [
      { name: 'Inter', provider: 'google' },
      { name: 'JetBrains Mono', provider: 'google' },
    ],
  },

  // GitHub Pages serves plain static files: prerender every page.
  nitro: {
    prerender: {
      crawlLinks: true,
      // Any page that fails to prerender fails the whole build.
      failOnError: true,
      routes: ['/', '/projects'],
    },
  },
})
