"""Create the VM delivery using an allowlist; never package credentials or a venv."""

from zipfile import ZIP_DEFLATED, ZipFile

from .build import INDEX, ROOT


def bundle():
    if not (INDEX / "spektrum.sqlite").is_file():
        raise SystemExit("Build the database first: python -m backend.build")
    paths = [
        ROOT / "backend",
        ROOT / "docs",
        ROOT / "scripts/ocr-page.ps1",
        ROOT / "INTERVIEW.md",
        ROOT / ".env.example",
        INDEX / "spektrum.sqlite",
    ]
    out = ROOT / "dist" / "spektrum-vm.zip"
    out.parent.mkdir(exist_ok=True)
    with ZipFile(out, "w", ZIP_DEFLATED) as archive:
        for path in paths:
            files = sorted(path.rglob("*")) if path.is_dir() else [path]
            for f in files:
                if f.is_file() and "__pycache__" not in f.parts and f.suffix != ".pyc":
                    archive.write(f, f.relative_to(ROOT))
    print(out)


if __name__ == "__main__":
    bundle()
