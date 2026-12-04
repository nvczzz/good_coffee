from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status

# Bộ xử lý ngoại lệ DRF tùy chỉnh để chuẩn hóa JSON lỗi trả về cho client
def custom_exception_handler(exc, context):
    """
    Custom DRF exception handler ensuring standard error JSON structure:
    {
      "success": false,
      "error": {
        "code": "ERROR_CODE",
        "message": "Human readable message"
      }
    }
    """
    response = exception_handler(exc, context)

    if response is not None:
        status_code = response.status_code
        error_code = getattr(exc, 'default_code', f'HTTP_{status_code}').upper()

        if isinstance(response.data, dict):
            if 'detail' in response.data:
                message = str(response.data['detail'])
            else:
                # Gom lỗi validation theo từng trường thành chuỗi thông báo dễ đọc
                error_messages = []
                for field, errors in response.data.items():
                    if isinstance(errors, list):
                        error_messages.append(f"{field}: {', '.join([str(e) for e in errors])}")
                    else:
                        error_messages.append(f"{field}: {str(errors)}")
                message = "; ".join(error_messages)
        elif isinstance(response.data, list):
            message = "; ".join([str(e) for e in response.data])
        else:
            message = str(response.data)

        response.data = {
            "success": False,
            "error": {
                "code": error_code,
                "message": message
            }
        }
    else:
        # Bắt các lỗi hệ thống chưa được xử lý và trả về mã 500 chuẩn
        response = Response(
            {
                "success": False,
                "error": {
                    "code": "INTERNAL_SERVER_ERROR",
                    "message": "Đã xảy ra lỗi hệ thống trên máy chủ."
                }
            },
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )

    return response
