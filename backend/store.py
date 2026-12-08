"""Embedded SurrealDB for audited figures, document lineage and retrieval."""

import hashlib
import json
from pathlib import Path
from threading import RLock

from surrealdb import Surreal

from . import timeseries
from .retrieval import lexical_vector

VERSION = "2"

SCHEMA = """
DEFINE TABLE IF NOT EXISTS issuer SCHEMAFULL;
DEFINE FIELD IF NOT EXISTS ticker ON issuer TYPE string;
DEFINE FIELD IF NOT EXISTS company ON issuer TYPE string;
DEFINE TABLE IF NOT EXISTS document SCHEMAFULL;
DEFINE FIELD IF NOT EXISTS ticker ON document TYPE string;
DEFINE FIELD IF NOT EXISTS file ON document TYPE string;
DEFINE FIELD IF NOT EXISTS url ON document TYPE string;
DEFINE FIELD IF NOT EXISTS kind ON document TYPE 'xlsx' | 'pdf';
DEFINE FIELD IF NOT EXISTS publicationYear ON document TYPE option<int>;
DEFINE TABLE IF NOT EXISTS fact SCHEMAFULL;
DEFINE FIELD IF NOT EXISTS ticker ON fact TYPE string;
DEFINE FIELD IF NOT EXISTS year ON fact TYPE int;
DEFINE FIELD IF NOT EXISTS metric ON fact TYPE string;
DEFINE FIELD IF NOT EXISTS value ON fact TYPE number;
DEFINE FIELD IF NOT EXISTS raw ON fact TYPE number;
DEFINE FIELD IF NOT EXISTS sheet ON fact TYPE string;
DEFINE FIELD IF NOT EXISTS cell ON fact TYPE string;
DEFINE FIELD IF NOT EXISTS label ON fact TYPE string;
DEFINE FIELD IF NOT EXISTS sourceUnit ON fact TYPE 'IDR million' | 'IDR billion';
DEFINE FIELD IF NOT EXISTS file ON fact TYPE string;
DEFINE TABLE IF NOT EXISTS chunk SCHEMAFULL;
DEFINE FIELD IF NOT EXISTS ticker ON chunk TYPE string;
DEFINE FIELD IF NOT EXISTS file ON chunk TYPE string;
DEFINE FIELD IF NOT EXISTS page ON chunk TYPE int ASSERT $value > 0;
DEFINE FIELD IF NOT EXISTS body ON chunk TYPE string;
DEFINE FIELD IF NOT EXISTS extraction ON chunk TYPE string;
DEFINE FIELD IF NOT EXISTS publicationYear ON chunk TYPE int;
DEFINE FIELD IF NOT EXISTS ordinal ON chunk TYPE int;
DEFINE FIELD IF NOT EXISTS features ON chunk TYPE array<float,192>;
DEFINE INDEX IF NOT EXISTS scope ON chunk FIELDS file,publicationYear;
DEFINE TABLE IF NOT EXISTS published TYPE RELATION IN issuer OUT document ENFORCED;
DEFINE TABLE IF NOT EXISTS sourced_from TYPE RELATION IN fact OUT document ENFORCED;
DEFINE TABLE IF NOT EXISTS previous_period TYPE RELATION IN fact OUT fact ENFORCED;
DEFINE TABLE IF NOT EXISTS contains_chunk TYPE RELATION IN document OUT chunk ENFORCED;
DEFINE INDEX IF NOT EXISTS fiscal_scope ON fact FIELDS ticker,year,metric UNIQUE;
DEFINE ANALYZER IF NOT EXISTS terms TOKENIZERS class,punct FILTERS lowercase,ascii;
DEFINE INDEX IF NOT EXISTS words ON chunk FIELDS body FULLTEXT ANALYZER terms BM25;
DEFINE INDEX IF NOT EXISTS neighbors ON chunk FIELDS features HNSW DIMENSION 192 DIST COSINE;
""" + timeseries.SCHEMA

LOAD = """
FOR $r IN $issuers { CREATE type::record('issuer',$r.ticker) CONTENT $r; };
FOR $r IN $documents {
    LET $d = type::record('document',$r.file);
    CREATE $d CONTENT $r;
    LET $i = type::record('issuer',$r.ticker);
    RELATE $i->published->$d;
};
FOR $r IN $facts {
    LET $f = type::record('fact',[$r.ticker,$r.year,$r.metric]);
    CREATE $f CONTENT $r;
    LET $d = type::record('document',$r.file);
    RELATE $f->sourced_from->$d;
};
FOR $r IN $chunks {
    LET $c = type::record('chunk',[$r.file,$r.page,$r.ordinal]);
    CREATE $c CONTENT $r;
    LET $d = type::record('document',$r.file);
    RELATE $d->contains_chunk->$c;
};
FOR $r IN $facts {
    LET $f = type::record('fact',[$r.ticker,$r.year,$r.metric]);
    LET $prior = type::record('fact',[$r.ticker,$r.year-1,$r.metric]);
    IF record::exists($prior) { RELATE $f->previous_period->$prior; };
};
""" + timeseries.LOAD + "CREATE snapshot:portfolio SET digest=$digest, edition=$edition;"


class EvidenceStore:
    def __init__(self, location):
        url = (
            "mem://"
            if location is None
            else "surrealkv://" + str(Path(location).resolve().as_posix())
        )
        self.connection = Surreal(url)
        self.database = "portfolio"
        self.connection.use("spektrum", self.database)
        self.lock = RLock()

    def query(self, sql, variables=None):
        with self.lock:
            responses = self.connection.query_raw(sql, variables or {})["result"]
            for statement in responses:
                if statement["status"] != "OK":
                    raise RuntimeError(statement["result"])
            return responses[-1]["result"]

    def load(self, seed):
        data = Path(seed).read_bytes()
        series = timeseries.DATA.read_bytes()
        digest = hashlib.sha256((VERSION + SCHEMA + LOAD).encode() + data + series).hexdigest()
        target = "portfolio_" + digest
        with self.lock:
            self.connection.use("spektrum", target)
            try:
                self._load_snapshot(data, series, digest)
            except Exception:
                self.connection.use("spektrum", self.database)
                raise
            self.database = target

    def _load_snapshot(self, data, series, digest):
        self.query(
            "DEFINE TABLE IF NOT EXISTS snapshot SCHEMAFULL; DEFINE FIELD IF NOT EXISTS digest ON snapshot TYPE string; DEFINE FIELD IF NOT EXISTS edition ON snapshot TYPE string;"
        )
        current = self.query("SELECT VALUE digest FROM snapshot:portfolio")
        if current == [digest]:
            return
        if current:
            raise ValueError(
                "Digest dalam database tidak cocok dengan snapshot yang diminta."
            )
        payload = json.loads(data)
        for chunk in payload["chunks"]:
            chunk["features"] = lexical_vector(chunk["body"])
        self.query(
            "BEGIN TRANSACTION;" + SCHEMA + LOAD + "COMMIT TRANSACTION;",
            payload | {"digest": digest, "arpu": json.loads(series)},
        )

    def close(self):
        self.connection.close()
