const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';

export const fetchEmails = async () => {
  const response = await fetch(`${BACKEND_URL}/emails`);
  if (!response.ok) {
    throw new Error('Failed to fetch emails');
  }
  return response.json();
};

export const createEmail = async (emailData) => {
  const response = await fetch(`${BACKEND_URL}/emails`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(emailData),
  });
  if (!response.ok) {
    throw new Error('Failed to create email');
  }
  return response.json();
};