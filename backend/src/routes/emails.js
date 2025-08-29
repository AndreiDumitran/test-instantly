import knex from 'knex';

const db = knex({
  client: 'sqlite3',
  connection: {
    filename: './dev.sqlite3',
  },
  useNullAsDefault: true
});

export default async function emailRoutes(fastify, options) {
  fastify.get('/emails', async (request, reply) => {
    try {
      const emails = await db('emails')
        .select('*')
        .orderBy('created_at', 'desc');
      return emails;
    } catch (error) {
      reply.code(500).send({ error: 'Failed to fetch emails' });
    }
  });

  fastify.get('/emails/:id', async (request, reply) => {
    try {
      const { id } = request.params;
      const email = await db('emails').where({ id }).first();

      if (!email) {
        return reply.code(404).send({ error: 'Email not found' });
      }

      return email;
    } catch (error) {
      reply.code(500).send({ error: 'Failed to fetch email' });
    }
  });

  fastify.post('/emails', async (request, reply) => {
    try {
      const { to, cc, bcc, subject, body } = request.body;
      const [id] = await db('emails').insert({ to, cc, bcc, subject, body });

      const email = await db('emails').where({ id }).first();
      return email;
    } catch (error) {
      reply.code(500).send({ error: 'Failed to create email' });
    }
  });
}
