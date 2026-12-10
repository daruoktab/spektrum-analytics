"""Serialize all in-process PDFium use; the library is not thread-safe."""
from threading import Lock

PDFIUM_LOCK = Lock()
