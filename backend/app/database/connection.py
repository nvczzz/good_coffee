from django.db import connection
from django.db.utils import OperationalError

def check_database_connection():
    """
    Checks connection to the configured MySQL database.
    Returns (True, "Connected") or (False, error_message)
    """
    try:
        connection.ensure_connection()
        return True, "Database connection successful"
    except OperationalError as e:
        return False, str(e)
    except Exception as e:
        return False, str(e)
