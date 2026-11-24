import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ReactMarkdown from 'react-markdown';
import { privacyPolicy, PRIVACY_EFFECTIVE_DATE } from '../src/content/legal/privacyPolicy.js';
import { termsOfUse, TERMS_EFFECTIVE_DATE } from '../src/content/legal/termsOfUse.js';

const privacyPath = '/sms-privacy.html';
const termsPath = '/sms-terms.html';
const documents = {
  [privacyPath]: {
    title: 'Privacy Policy',
    date: PRIVACY_EFFECTIVE_DATE,
    markdown: privacyPolicy,
    relatedPath: termsPath,
    relatedTitle: 'Terms and Conditions',
  },
  [termsPath]: {
    title: 'Terms and Conditions',
    date: TERMS_EFFECTIVE_DATE,
    markdown: termsOfUse,
    relatedPath: privacyPath,
    relatedTitle: 'Privacy Policy',
  },
};

const h = React.createElement;
const markdownComponents = {
  h2({ children }) {
    const title = String(children);
    const section = title.match(/^\d+/)?.[0];
    return h('h2', { id: title === '6. Email and text messages' ? 'sms' : section && 's' + section }, children);
  },
  a({ href, children }) {
    if (href === '/privacy' || href === 'https://gainpower.org/privacy#sms') {
      return h('a', { href: privacyPath + (href.endsWith('#sms') ? '#sms' : '') }, children);
    }
    if (href === '/terms') return h('a', { href: termsPath }, children);
    return h('a', { href }, children);
  },
};

function renderPolicy(document) {
  return '<!doctype html>\n' + renderToStaticMarkup(
    h('html', { lang: 'en' },
      h('head', null,
        h('meta', { charSet: 'utf-8' }),
        h('meta', { name: 'viewport', content: 'width=device-width, initial-scale=1' }),
        h('title', null, document.title + ' | GAIN Power'),
        h('style', null, 'body{background:#f7f8fa;color:#172131;font:1rem/1.65 system-ui,sans-serif;margin:0}main{box-sizing:border-box;max-width:54rem;margin:0 auto;padding:2rem 1.25rem 4rem}h1,h2,h3{line-height:1.25}h2{margin-top:2rem}a{color:#144fd9}a:focus-visible{outline:2px solid currentColor;outline-offset:3px}')
      ),
      h('body', null, h('main', null,
        h('p', null, 'GAIN Power'),
        h('h1', null, document.title),
        h('p', null, 'Effective date: ' + document.date),
        h(ReactMarkdown, { components: markdownComponents }, document.markdown),
        h('nav', { 'aria-label': 'Related links' },
          h('a', { href: document.relatedPath }, document.relatedTitle),
          ' · ',
          h('a', { href: 'https://gainpower.org/waitlist' }, 'GAIN Power waitlist')
        )
      ))
    )
  );
}

export default function publicPolicyPages() {
  return {
    name: 'public-policy-pages',
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const path = request.url?.split('?')[0];
        if (!Object.hasOwn(documents, path)) return next();
        response.setHeader('Content-Type', 'text/html; charset=utf-8');
        response.end(renderPolicy(documents[path]));
      });
    },
    generateBundle() {
      for (const [path, document] of Object.entries(documents)) {
        this.emitFile({ type: 'asset', fileName: path.slice(1), source: renderPolicy(document) });
      }
    },
  };
}
