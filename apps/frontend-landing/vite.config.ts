import { resolve } from 'node:path'

import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const metrikaCounterId = 115107316
const metrikaScript = `
      (function(m,e,t,r,i,k,a){
        m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
        m[i].l=1*new Date();
        for (var j = 0; j < document.scripts.length; j++) {
          if (document.scripts[j].src === r) { return; }
        }
        k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)
      })(window, document, 'script', 'https://mc.yandex.ru/metrika/tag.js?id=${metrikaCounterId}', 'ym');

      ym(${metrikaCounterId}, 'init', {
        ssr: true,
        webvisor: true,
        clickmap: true,
        ecommerce: 'dataLayer',
        referrer: document.referrer,
        url: location.href,
        accurateTrackBounce: true,
        trackLinks: true
      });
    `

// https://vite.dev/config/
export default defineConfig({
  envDir: resolve(import.meta.dirname, '../..'),
  envPrefix: 'VITE_LANDING_',
  plugins: [
    react(),
    {
      name: 'yandex-metrika',
      apply: 'build',
      transformIndexHtml(...[html, context]) {
        if (
          [
            '/confirm-email/index.html',
            '/reset-password/index.html',
            '/profile/index.html',
            '/progress/index.html',
          ].includes(context.path)
        ) {
          return html
        }

        return [
          { tag: 'script', injectTo: 'head-prepend', children: metrikaScript },
          {
            tag: 'noscript',
            injectTo: 'body-prepend',
            children: `<div><img src="https://mc.yandex.ru/watch/${metrikaCounterId}" style="position:absolute; left:-9999px;" alt="" /></div>`,
          },
        ]
      },
    },
  ],
  build: {
    rolldownOptions: {
      input: {
        landing: resolve(import.meta.dirname, 'index.html'),
        confirmEmail: resolve(import.meta.dirname, 'confirm-email/index.html'),
        resetPassword: resolve(import.meta.dirname, 'reset-password/index.html'),
        profile: resolve(import.meta.dirname, 'profile/index.html'),
        progress: resolve(import.meta.dirname, 'progress/index.html'),
        diary: resolve(import.meta.dirname, 'diary/index.html'),
        offer: resolve(import.meta.dirname, 'offer/index.html'),
        privacy: resolve(import.meta.dirname, 'privacy/index.html'),
        personalDataConsent: resolve(import.meta.dirname, 'consents/personal-data/index.html'),
        newsletterConsent: resolve(import.meta.dirname, 'consents/newsletter/index.html'),
        reviewConsent: resolve(import.meta.dirname, 'consents/reviews/index.html'),
      },
    },
  },
})
