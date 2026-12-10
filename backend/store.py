"""Embedded SurrealDB connection used by the upload workspace."""

from pathlib import Path
from threading import RLock

from surrealdb import Surreal


class EvidenceQueryError(RuntimeError):
    """A statement failed in the evidence store."""


class EvidenceStore:
    def __init__(self, location):
        url = (
            "mem://"
            if location is None
            else "surrealkv://" + Path(location).resolve().as_posix()
        )
        self.connection = Surreal(url)
        self.connection.use("spektrum", "portfolio")
        self.lock = RLock()

    def query(self, sql, variables=None):
        with self.lock:
            response = self.connection.query_raw(sql, variables or {})
            if "error" in response:
                raise EvidenceQueryError(response["error"]["message"])
            for statement in response["result"]:
                if statement["status"] != "OK":
                    raise EvidenceQueryError(statement["result"])
            return response["result"][-1]["result"]

    def close(self):
        with self.lock:
            self.connection.close()
