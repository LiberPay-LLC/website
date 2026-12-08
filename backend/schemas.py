from marshmallow import Schema, fields, validate


class ContactSchema(Schema):
    # Optional fields from the new site; the existing form remains compatible.
    job_title = fields.Str(validate=validate.Length(max=120))
    payment_method = fields.Str(validate=validate.Length(max=120))
    payroll_provider = fields.Str(validate=validate.Length(max=120))
    message = fields.Str(validate=validate.Length(max=2000))
    consent = fields.Boolean(validate=validate.Equal(True))
    name = fields.Str(required=True, validate=validate.Length(min=1, max=120))
    company_name = fields.Str(
        required=True, validate=validate.Length(min=1, max=120)
    )
    phone = fields.Str(required=True, validate=validate.Length(min=1, max=40))
    email = fields.Email(required=True, validate=validate.Length(max=120))
    industry = fields.Str(
        required=True, validate=validate.Length(min=1, max=120)
    )
    employee_count = fields.Str(
        required=True, validate=validate.Length(min=1, max=40)
    )
    location = fields.Str(
        required=True, validate=validate.Length(min=1, max=120)
    )
