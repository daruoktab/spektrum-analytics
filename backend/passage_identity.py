"""Stable identity for a native passage; ordinals alone may change on reindex."""
import hashlib
import json

MAX_PACKED_PASSAGES = 10
MAX_SEARCH_PASSAGES = 5


def passage_source_key(passage):
    identity = [passage['location'], passage['method'], passage['body']]
    return hashlib.sha256(json.dumps(identity, ensure_ascii=False).encode()).hexdigest()
