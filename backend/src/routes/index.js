import emailRoutes from './emails.js';
import aiRoutes from './ai.js';
import healthRoutes from './health.js';

export default async function routes(fastify, options) {
  fastify.addHook('preHandler', async (request, reply) => {
    reply.header('Access-Control-Allow-Origin', 'http://localhost:3000');
    reply.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    reply.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  });

  fastify.options('/*', async (request, reply) => {
    reply.send();
  });

  fastify.register(healthRoutes);
  fastify.register(emailRoutes);
  fastify.register(aiRoutes);
}
