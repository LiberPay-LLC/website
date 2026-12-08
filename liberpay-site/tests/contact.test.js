import test from 'node:test';
import assert from 'node:assert/strict';
import { contactPayload, submitContact } from '../src/contact.js';

const form = { firstName: ' Test ', lastName: ' User ', company: ' Example ',
  email: 'test@example.com', phone: '+15555555555', location: ' California ',
  message: 'Demo request', consent: true, website: '', startedAt: '123' };

test('maps form fields to the existing API and retains additional details', () => {
  const payload = contactPayload(form);
  assert.equal(payload.name, 'Test User');
  assert.equal(payload.company_name, 'Example');
  assert.equal(payload.location, 'California');
  assert.equal(payload.industry, 'Not provided');
  assert.equal(payload.employee_count, 'Not provided');
  assert.equal(payload.message, 'Demo request');
  assert.equal(payload.consent, true);
  assert.equal('website' in payload, false);
  assert.equal('startedAt' in payload, false);
});

test('confirms only the API contract and sends JSON to the supplied endpoint', async () => {
  await submitContact('/api/contacts', form, async (url, options) => {
    assert.equal(url, '/api/contacts');
    assert.equal(options.method, 'POST');
    assert.equal(JSON.parse(options.body).name, 'Test User');
    return new Response(JSON.stringify({ message: 'Contact request received' }), { status: 201 });
  });
});

test('rejects API errors, HTML fallbacks, false successes and network failures', async () => {
  for (const response of [
    new Response('{"message":"Validation error"}', { status: 422 }),
    new Response('{"message":"Failed"}', { status: 500 }),
    new Response('<html>SPA fallback</html>', { status: 200 }),
    new Response('{}', { status: 201 }),
  ]) {
    await assert.rejects(submitContact('/api/contacts', form, async () => response));
  }
  await assert.rejects(submitContact('/api/contacts', form, async () => { throw new TypeError('offline'); }));
});
