"""Read the curated public UI manifest, never discover files on disk."""

import re
import stat
from pathlib import Path, PurePosixPath

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = Path("public-assets.txt")
PUBLIC_DIR = Path("docs")
_ASSET_NAME = re.compile(r"(?:[A-Za-z0-9_-]+/)*[A-Za-z0-9_.-]+\.(?:css|html|js|json|md|svg|txt)")


def regular_file(root: Path, relative: Path) -> Path:
    """Require an actual file in the tree, not a path redirected outside it."""
    source = root / relative
    if source.resolve(strict=True) != source:
        raise ValueError(f"Expected a regular file at {relative.as_posix()}")
    info = source.lstat()
    if not stat.S_ISREG(info.st_mode) or info.st_nlink != 1:
        raise ValueError(f"Expected a regular file at {relative.as_posix()}")
    return source


def public_paths(root: Path = ROOT, *, required: bool = True) -> tuple[Path, ...]:
    try:
        manifest = regular_file(root, MANIFEST)
    except FileNotFoundError:
        if not required:
            return ()
        raise
    paths = {}
    for line in manifest.read_text(encoding="utf8").splitlines():
        name = line.strip()
        if not name or name.startswith("#"):
            continue
        path = PurePosixPath(name)
        if (
            not _ASSET_NAME.fullmatch(name)
            or path.as_posix() != name
            or any(part.startswith(".") for part in path.parts)
            or name.casefold() in paths
        ):
            raise ValueError(f"Invalid public asset: {name}")
        paths[name.casefold()] = Path(*path.parts)
    return tuple(paths.values())
