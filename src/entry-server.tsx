import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import { App } from './App';
import { basename } from './utils/basename';

export const render = (path: string) =>
  renderToString(<StrictMode><StaticRouter basename={basename || '/'} location={`${basename}${path}`}><App /></StaticRouter></StrictMode>);
export { headTags, routes } from './seo';
