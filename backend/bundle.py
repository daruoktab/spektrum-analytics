"""Package the application with a reference snapshot built from public assets."""

import json
from pathlib import Path, PurePosixPath
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile

from .build import ROOT, build


def public_files():
    paths = {
        Path(name)
        for name in (
            ".env.example",
            "backend/requirements.in",
            "backend/requirements.txt",
            "backend/TABULAR.md",
            "backend/VM.md",
            "docs/PANDUAN.md",
            "docs/fitur-teknis.md",
            "docs/arsitektur.pdf",
            "docs/arsitektur.png",
            "docs/arsitektur.svg",
            "docs/arsitektur-teknis.svg",
            "docs/live-config.json",
            "docs/vendor/LICENSES.txt",
            "docs/vendor/upload-chart.js",
            "docs/data/arpu-telkomsel.json",
            "docs/data/financials.json",
            "docs/data/passages.json",
            "docs/data/public-excerpts.json",
            "docs/data/sources.json",
            "docs/data/telkom-kit.zip",
            "docs/data/telkom-library.json",
            "scripts/ocr-page.ps1",
        )
    }
    source_patterns = (
        "backend/*.py",
        "docs/*.html",
        "docs/*.css",
        "docs/*.js",
        "docs/lib/*.js",
    )
    for pattern in source_patterns:
        paths.update(
            f.relative_to(ROOT)
            for f in ROOT.glob(pattern)
            if not f.name.startswith(".")
        )

    catalog = json.loads((ROOT / "docs/data/telkom-library.json").read_bytes())
    for entry in catalog:
        if source_path := entry.get("path"):
            path = PurePosixPath(source_path)
            if (
                path.parent.as_posix() not in {"data/telkom", "data/telkom-publik"}
                or path.name != entry["file"]
                or path.name.startswith(".")
                or "\\" in source_path
            ):
                raise ValueError(f"Unexpected public archive path: {path}")
            paths.add(Path("docs") / path)

    for path in sorted(paths):
        source = ROOT / path
        if source.resolve(strict=True) != source or not source.is_file():
            raise ValueError(f"Expected a regular release file: {path}")
        yield path, source


def bundle():
    out = ROOT / "dist" / "spektrum-vm.zip"
    out.parent.mkdir(exist_ok=True)
    with TemporaryDirectory(dir=out.parent) as staging:
        snapshot = Path(staging) / "evidence.json"
        build(None, None, snapshot, public=True)
        pending = Path(staging) / out.name
        with ZipFile(pending, "w", ZIP_DEFLATED) as archive:
            for path, source in public_files():
                archive.write(source, path)
            archive.write(snapshot, "data/index/evidence.json")
        pending.replace(out)
    print(out)


if __name__ == "__main__":
    bundle()
