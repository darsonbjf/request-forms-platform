import prisma from '../shared/prisma/client.js';

export function registerHealthRoutes(app, basePath = '') {
  app.get(`${basePath}/livez`, (req, res) => {
    res.json({
      status: 'ok',
      service: 'request-forms-api',
      uptimeSeconds: Math.round(process.uptime()),
    });
  });

  app.get(`${basePath}/health`, (req, res) => {
    res.json({
      status: 'ok',
      service: 'request-forms-api',
    });
  });

  app.get(`${basePath}/readyz`, async (req, res) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      res.json({
        status: 'ready',
        dependencies: {
          database: 'ok',
        },
      });
    } catch (error) {
      res.status(503).json({
        status: 'not_ready',
        dependencies: {
          database: 'unavailable',
        },
      });
    }
  });
}
