export const CONTACT_EMAIL = 'developedwithpratik@gmail.com';

export function contactTemplateParams({ name, email, message }) {
  const sender = name.trim();
  const address = email.trim();
  const content = message.trim();
  return {
    user_name: sender,
    user_email: address,
    from_name: sender,
    from_email: address,
    name: sender,
    email: address,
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
