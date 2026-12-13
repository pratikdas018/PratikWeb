export const CONTACT_EMAIL = 'developedwithpratik@gmail.com';
export const CONTACT_MESSAGE_MAX_LENGTH = 5000;

export function validateContact({ name, email, message }) {
  const sender = name.trim();
  const address = email.trim();
  const content = message.trim();
  if (sender.length < 2 || sender.length > 120) return 'Please enter your name (2–120 characters).';
  if (address.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) return 'Please enter a valid email address.';
  if (content.length < 10 || content.length > CONTACT_MESSAGE_MAX_LENGTH) return 'Please write a message of 10–5,000 characters.';
  return '';
}

export function contactDeliveryError(error) {
  const status = Number(error?.status);
  const providerMessage = typeof error?.text === 'string' ? error.text : '';
  if (status === 412 && /invalid grant|reconnect.*gmail/i.test(providerMessage)) {
    return 'Direct delivery is temporarily unavailable because the mail service needs reconnection.';
  }
  if (status === 429) return 'Too many messages were sent recently. Please wait a moment and try again.';
  if (status === 400 || status === 404 || status === 412 || status === 403) return 'Direct delivery is temporarily unavailable. Please use the prefilled email below.';
  return 'Could not reach the mail service. Please try again or use the prefilled email below.';
}

export function contactTemplateParams({ name, email, message }) {
  const sender = name.trim();
  const address = email.trim();
  const content = message.trim();
  return {
    user_name: sender,
    user_email: address,
    from_name: sender,
    from_email: CONTACT_EMAIL,
    name: sender,
    email: CONTACT_EMAIL,
    reply_to: address,
    to_email: CONTACT_EMAIL,
    title: `Portfolio enquiry from ${sender}`,
    subject: `Portfolio enquiry from ${sender}`,
    message: content,
  };
}

export function contactMailto({ name, email, message }) {
  const params = contactTemplateParams({ name, email, message });
  const query = new URLSearchParams({
    subject: params.subject,
    body: `Hi Pratik,\n\n${params.message}\n\nFrom: ${params.user_name}\nReply to: ${params.user_email}`,
  });
  return `mailto:${CONTACT_EMAIL}?${query}`;
}
