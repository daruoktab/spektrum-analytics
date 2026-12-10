"""The VM build is independent of untracked or newly dropped local files."""

import ast
import tempfile
import unittest
from pathlib import Path
from zipfile import ZipFile

from .bundle import ROOT, bundle, public_files
from .public_assets import MANIFEST, PUBLIC_DIR, public_paths


class BundleTest(unittest.TestCase):
    def test_vm_bundle_uses_only_public_manifest_and_runtime_source(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            for path, source in public_files():
                destination = root / path
                destination.parent.mkdir(parents=True, exist_ok=True)
                destination.write_bytes(source.read_bytes())
            for name in (
                ".env", "backend/test_unlisted.py", "backend/experimental.py",
                "docs/not-in-manifest.html", "docs/data/reference/sample.txt",
                "docs/vendor/unlisted.js", "data/index/seed.json", "data/raw/report.xlsx",
                "data/reference/report.txt", "catatan-lokal/report.md",
            ):
                bait = root / name
                bait.parent.mkdir(parents=True, exist_ok=True)
                bait.write_text("not part of the VM release", encoding="utf8")
            archive_path = bundle(root)
            with ZipFile(archive_path) as archive:
                members = set(archive.namelist())
                self.assertEqual(len(members), len(archive.namelist()))
                docs = {name for name in members if name.startswith("docs/")}
                self.assertEqual(docs, {(PUBLIC_DIR / path).as_posix() for path in public_paths(ROOT)})
                self.assertIn(MANIFEST.as_posix(), members)
                self.assertIn(".env.example", members)
                self.assertNotIn(".env", members)
                self.assertNotIn("backend/experimental.py", members)
                self.assertFalse(any(name.startswith(("data/", "catatan-lokal/", "backend/test_")) for name in members))
                modules = {Path(name).stem for name in members if name.startswith("backend/") and name.endswith(".py")}
                for name in modules:
                    tree = ast.parse(archive.read(f"backend/{name}.py"))
                    for node in ast.walk(tree):
                        if not isinstance(node, ast.ImportFrom) or node.level != 1:
                            continue
                        imports = [node.module] if node.module else [alias.name for alias in node.names]
                        self.assertTrue(set(imports) <= modules, (name, imports))

    def test_public_manifest_rejects_unsafe_paths(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            for value in (
                "../secret.html", "./index.html", "/index.html", "lib\\index.html",
                "unreviewed.pdf", "index.html\nINDEX.HTML", "lib/../index.html",
            ):
                with self.subTest(value=value):
                    (root / MANIFEST).write_text(value, encoding="utf8")
                    with self.assertRaises(ValueError):
                        public_paths(root)
