"""Build the upload-only VM release from explicit source and UI allowlists."""

import argparse
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile

from .public_assets import MANIFEST, PUBLIC_DIR, ROOT, public_paths, regular_file

_RELEASE_FILES = tuple(map(Path, (
    ".env.example",
    "backend/__init__.py",
    "backend/access.py",
    "backend/app.py",
    "backend/bundle.py",
    "backend/configure.py",
    "backend/document_plot.py",
    "backend/document_tools.py",
    "backend/engine.py",
    "backend/excel_drawings.py",
    "backend/excel_regions.py",
    "backend/gemini.py",
    "backend/ingest.py",
    "backend/passage_identity.py",
    "backend/pdf_markdown.py",
    "backend/pdf_reconciliation.py",
    "backend/pdf_runtime.py",
    "backend/period_metrics.py",
    "backend/prompts.py",
    "backend/public_assets.py",
    "backend/requirements.in",
    "backend/requirements.txt",
    "backend/retrieval.py",
    "backend/section_evidence.py",
    "backend/serve.py",
    "backend/store.py",
    "backend/structured_plot.py",
    "backend/narrative_counts.py",
    "backend/temporal_evidence.py",
    "backend/TABULAR.md",
    "backend/upload_charts.py",
    "backend/upload_decisions.py",
    "backend/upload_field_intent.py",
    "backend/upload_fiscal.py",
    "backend/upload_followup.py",
    "backend/upload_reconciliation.py",
    "backend/upload_tables.py",
    "backend/uploads.py",
    "backend/VM.md",
    "backend/xlsx_profile.py",
)))


def public_files(root: Path = ROOT):
    paths = (*_RELEASE_FILES, MANIFEST, *(PUBLIC_DIR / asset for asset in public_paths(root)))
    for path in sorted(paths):
        yield path, regular_file(root, path)


def bundle(root: Path = ROOT, *, output: Path | None = None) -> Path:
    out = output or root / "dist" / "spektrum-vm.zip"
    out.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=out.parent) as staging:
        pending = Path(staging) / out.name
        with ZipFile(pending, "w", ZIP_DEFLATED) as archive:
            for path, source in public_files(root):
                archive.write(source, path.as_posix())
        pending.replace(out)
    return out


if __name__ == "__main__":
    argparse.ArgumentParser(description=__doc__).parse_args()
    print(bundle())
