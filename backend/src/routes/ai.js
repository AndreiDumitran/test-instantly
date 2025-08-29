import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export default async function aiRoutes(fastify, options) {
  fastify.post('/ai/route', async (request, reply) => {
    try {
      const { prompt } = request.body;

      const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: `You are a router assistant that determines which email assistant should handle a request.
            
            Analyze the user's prompt and respond with ONLY one word:
            - "sales" for sales-related emails, business outreach, product promotion, lead generation
            - "followup" for follow-up emails, checking in, reminders, status updates
            
            Examples:
            - "I want to reach out to potential clients about our new product" -> sales
            - "Following up on our meeting last week" -> followup
            - "Check in with the customer about their order" -> followup
            - "Introduce our services to a new prospect" -> sales`
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0,
        max_tokens: 10
      });

      const assistantType = response.choices[0].message.content
        .trim()
        .toLowerCase();
      return { assistantType };
    } catch (error) {
      reply.code(500).send({ error: 'Failed to route request' });
    }
  });

  fastify.post('/ai/generate', async (request, reply) => {
    try {
      const { prompt, assistantType } = request.body;

      let systemPrompt = '';

      if (assistantType === 'sales') {
        systemPrompt = `You are a sales email assistant. Generate professional, concise sales emails that sound natural and conversational.

        Requirements:
        - Keep emails under 40 words total
        - Use 7-10 words per sentence maximum
        - Write like a real person, not a robot
        - Be direct and value-focused
        - Include a clear call-to-action
        - Use proper email greeting and closing
        - Be personable but professional
        
        Email body format:
        Hi [Name],

        [Brief value proposition in 1-2 sentences]

        [Call to action]

        Best regards,
        [Your name]
        
        Return a JSON object with "subject" and "body" fields.`;
      } else if (assistantType === 'followup') {
        systemPrompt = `You are a follow-up email assistant. Generate polite, professional follow-up emails.

        Requirements:
        - Keep tone friendly and professional
        - Be concise and respectful of recipient's time
        - Include context reference when appropriate
        - Provide clear next steps or requests
        
        Return a JSON object with "subject" and "body" fields.`;
      }

      const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt }
        ],
        temperature: 0.7,
        response_format: { type: 'json_object' }
      });

      const content = JSON.parse(response.choices[0].message.content);
      return content;
    } catch (error) {
      reply.code(500).send({ error: 'Failed to generate email content' });
    }
  });

  fastify.post('/ai/stream', async (request, reply) => {
    try {
      const { prompt, assistantType } = request.body;

      let systemPrompt = '';

      if (assistantType === 'sales') {
        systemPrompt = `You are a sales email assistant. Generate professional, concise sales emails that sound natural and conversational.

        Requirements:
        - Keep emails under 40 words total
        - Use 7-10 words per sentence maximum
        - Write like a real person, not a robot
        - Be direct and value-focused
        - Include a clear call-to-action
        - Use proper email greeting and closing
        - Be personable but professional
        
        Email body format:
        Hi [Name],

        [Brief value proposition in 1-2 sentences]

        [Call to action]

        Best regards,
        [Your name]
        
        Generate both subject and body. Start with "SUBJECT:" followed by the subject line, then "BODY:" followed by the email body.`;
      } else if (assistantType === 'followup') {
        systemPrompt = `You are a follow-up email assistant. Generate polite, professional follow-up emails.

        Requirements:
        - Keep tone friendly and professional
        - Be concise and respectful of recipient's time
        - Include context reference when appropriate
        - Provide clear next steps or requests
        
        Generate both subject and body. Start with "SUBJECT:" followed by the subject line, then "BODY:" followed by the email body.`;
      }

      reply.header('Content-Type', 'text/plain');
      reply.header('Transfer-Encoding', 'chunked');

      const stream = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt }
        ],
        temperature: 0.7,
        stream: true
      });

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || '';
        if (content) {
          reply.raw.write(content);
        }
      }

      reply.raw.end();
    } catch (error) {
      reply.code(500).send({ error: 'Failed to stream email content' });
    }
  });
}
