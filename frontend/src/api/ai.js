const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';

export const generateEmailContent = async (prompt) => {
  try {
    const routeResponse = await fetch(`${BACKEND_URL}/ai/route`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt }),
    });

    if (!routeResponse.ok) {
      throw new Error('Failed to route AI request');
    }

    const { assistantType } = await routeResponse.json();

    const generateResponse = await fetch(`${BACKEND_URL}/ai/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, assistantType }),
    });

    if (!generateResponse.ok) {
      throw new Error('Failed to generate content');
    }

    return generateResponse.json();
  } catch (error) {
    console.error('AI generation error:', error);
    throw error;
  }
};
