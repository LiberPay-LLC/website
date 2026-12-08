"""Contract tests with database and outbound email isolated from real services."""
import sys
import unittest
from pathlib import Path
from unittest.mock import MagicMock, patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
sys.modules['db'] = MagicMock()

from flask import Flask
from flask_smorest import Api
from resources.contact import blp, supabase
from services.email_service import send_contact_emails, env


class ContactTests(unittest.TestCase):
    def setUp(self):
        app = Flask(__name__)
        app.config.update(TESTING=True, API_TITLE='Test', API_VERSION='v1', OPENAPI_VERSION='3.0.3')
        Api(app).register_blueprint(blp, url_prefix='/api')
        self.client = app.test_client()
        self.contact = dict(name='Test User', company_name='Example', phone='+15555555555',
                            email='test@example.com', industry='Construction',
                            employee_count='1-10', location='California')
        supabase.reset_mock()
        supabase.table.return_value.upsert.return_value.execute.return_value.data = [{'id': 'test-id'}]

    @patch('resources.contact.send_contact_emails')
    def test_existing_form_contract(self, email):
        response = self.client.post('/api/contacts', json=self.contact)
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json, {'message': 'Contact request received'})
        email.assert_called_once_with(self.contact, 'test-id')

    @patch('resources.contact.send_contact_emails')
    def test_new_fields_reach_notification_without_new_database_columns(self, email):
        payload = dict(self.contact, job_title='Owner', payment_method='ACH',
                       payroll_provider='Other', message='Please contact me', consent=True)
        response = self.client.post('/api/contacts', json=payload)
        self.assertEqual(response.status_code, 201)
        stored = supabase.table.return_value.upsert.call_args.args[0]
        self.assertEqual(stored, dict(self.contact, status='lead'))
        email.assert_called_once_with(payload, 'test-id')

    @patch('resources.contact.send_contact_emails')
    def test_rejects_invalid_contact_before_side_effects(self, email):
        for changes in [dict(email='invalid'), dict(consent=False), dict(message='x' * 2001), dict(location='')]:
            response = self.client.post('/api/contacts', json=dict(self.contact, **changes))
            self.assertEqual(response.status_code, 422)
        supabase.table.assert_not_called()
        email.assert_not_called()

    @patch('services.email_service.send_email_with_template')
    def test_extra_fields_in_email_context_and_escaped_html(self, send):
        payload = dict(self.contact, message='<script>bad()</script>', job_title='Owner', consent=True)
        send_contact_emails(payload, 'test-id')
        team = send.call_args_list[1].kwargs
        self.assertEqual(team['context']['message'], payload['message'])
        html = env.get_template(team['template_name']).render(**team['context'])
        self.assertIn('&lt;script&gt;', html)
        self.assertNotIn('<script>', html)
        self.assertIn('Owner', html)


if __name__ == '__main__':
    unittest.main()
