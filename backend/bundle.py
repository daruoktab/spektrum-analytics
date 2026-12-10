"""Package the application, optionally including the local reference corpus."""

import argparse
import json
from pathlib import Path, PurePosixPath
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile

from .build import ROOT, build


def public_files(*, with_reference=False):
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

    if with_reference:
        reference = Path("data/reference")
        catalog = json.loads((ROOT / reference / "telkom-library.json").read_bytes())
        for name in (
            "arpu-telkomsel.json", "financials.json", "passages.json",
            "public-excerpts.json", "sources.json", "telkom-kit.zip", "telkom-library.json",
        ):
            paths.add(reference / name)
        for entry in catalog:
            if source_path := entry.get("path"):
                path = PurePosixPath(source_path)
                if (
                    path.parent.as_posix() not in {"data/telkom", "data/telkom-publik"}
                    or path.name != entry["file"]
                    or path.name.startswith(".")
                    or "\\" in source_path
                ):
                    raise ValueError(f"Unexpected reference archive path: {path}")
                paths.add(reference.joinpath(*path.parts[1:]))

    for path in sorted(paths):
        source = ROOT / path
        if source.resolve(strict=True) != source or not source.is_file():
            raise ValueError(f"Expected a regular release file: {path}")
        yield path, source


def bundle(*, with_reference=False):
    name = "spektrum-vm-with-reference.zip" if with_reference else "spektrum-vm.zip"
    out = ROOT / "dist" / name
    out.parent.mkdir(exist_ok=True)
    with TemporaryDirectory(dir=out.parent) as staging:
        snapshot = Path(staging) / "evidence.json"
        if with_reference:
            build(None, None, snapshot, public=True)
        pending = Path(staging) / out.name
        with ZipFile(pending, "w", ZIP_DEFLATED) as archive:
            for path, source in public_files(with_reference=with_reference):
                archive.write(source, path)
            if with_reference:
                archive.write(snapshot, "data/index/evidence.json")
        pending.replace(out)
    print(out)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--with-reference", action="store_true")
    bundle(with_reference=parser.parse_args().with_reference)
