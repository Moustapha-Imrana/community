from rest_framework.views import exception_handler as default_exception_handler

from .renderers import StandardJSONRenderer


def standard_exception_handler(exc, context):
    response = default_exception_handler(exc, context)
    if response is None:
        return None

    message, data = StandardJSONRenderer().extract_message(
        response.status_code,
        response.data,
    )
    response.data = {
        "code": response.status_code,
        "message": message,
        "data": data,
    }
    return response
