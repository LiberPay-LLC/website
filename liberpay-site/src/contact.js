export function contactPayload(data) {
  const value = (key) => String(data[key] || '').trim();
  return {
    name: `${value('firstName')} ${value('lastName')}`,
    company_name: value('company'),
    email: value('email'),
    phone: value('phone'),
    industry: value('industry') || 'Not provided',
    employee_count: value('employees') || 'Not provided',
    location: value('location'),
    job_title: value('jobTitle'),
    payment_method: value('paymentMethod'),
    payroll_provider: value('payrollProvider'),
    message: value('message'),
    consent: data.consent === true,
  };
}

export async function submitContact(endpoint, data, request = fetch) {
  const response = await request(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(contactPayload(data)),
    signal: AbortSignal.timeout(60000),
  });
  const body = await response.json();
  if (response.status !== 201 || body.message !== 'Contact request received') {
    throw new Error('Contact request was not confirmed');
  }
}
