"""Access code configuration shared by the API and its launcher."""

import os


def access_code():
    configured = os.getenv("SPEKTRUM_ACCESS_CODE")
    return os.getenv("INTERVIEW_CODE") if configured is None else configured
