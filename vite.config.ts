import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const ALLOWED_SHORT_HOSTS = new Set(['maps.app.goo.gl', 'goo.gl', 'g.co']);

function googleMapsResolverPlugin(): Plugin {
  return {
    name: 'google-maps-short-url-resolver',
    configureServer(server) {
      server.middlewares.use('/api/resolve-maps-url', async (req, res) => {
        try {
          const reqUrl = (req as { url?: string }).url || '';
          const parsedReqUrl = new URL(reqUrl, 'http://localhost');
          const target = parsedReqUrl.searchParams.get('url');
          if (!target) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: 'Missing url parameter' }));
            return;
          }

          const targetUrl = new URL(target);
          if (!ALLOWED_SHORT_HOSTS.has(targetUrl.hostname.toLowerCase())) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: 'Unsupported host' }));
            return;
          }

          const upstream = await fetch(targetUrl.toString(), {
            method: 'GET',
            redirect: 'follow',
            headers: {
              'User-Agent': 'Mozilla/5.0',
            },
          });

          res.setHeader('Content-Type', 'application/json');
          res.statusCode = 200;
          res.end(JSON.stringify({ resolvedUrl: upstream.url }));
        } catch {
          res.setHeader('Content-Type', 'application/json');
          res.statusCode = 502;
          res.end(JSON.stringify({ error: 'Failed to resolve short link' }));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), googleMapsResolverPlugin()],
});
