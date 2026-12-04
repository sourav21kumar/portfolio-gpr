import { RenderMode, ServerRoute } from '@angular/ssr';

/* NOTE: The postbuild script moves "creator/index.html" to "creator.html" and "not-found/index.html" to "404.html". */
export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  { path: 'creator', renderMode: RenderMode.Prerender },
  { path: 'not-found', renderMode: RenderMode.Prerender },
  { path: '**', renderMode: RenderMode.Client },
];
