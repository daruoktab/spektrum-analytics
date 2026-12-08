"""Read internal drawings attached to visible Excel worksheets, keeping their anchors."""

import io
from pathlib import PurePosixPath
from posixpath import dirname, join, normpath
from zipfile import ZipFile

from defusedxml.ElementTree import fromstring
from openpyxl.utils import get_column_letter

REL = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}"


def relationships(archive, part):
    path = PurePosixPath(part)
    member = str(path.parent / "_rels" / (path.name + ".rels"))
    if member not in archive.NameToInfo:
        return {}
    result = {}
    for link in fromstring(archive.read(member)):
        if link.get("TargetMode", "Internal") != "Internal":
            continue
        target = link.get("Target", "")
        resolved = normpath(join(dirname(part), target)).lstrip("/")
        if resolved in archive.NameToInfo:
            result[link.get("Id")] = resolved
    return result


def drawing_location(anchor, sheet):
    def address(marker):
        if marker is None:
            return ""
        row, col = marker.findtext("{*}row", ""), marker.findtext("{*}col", "")
        if (
            row.isdecimal()
            and col.isdecimal()
            and int(col) < 16384
            and int(row) < 1048576
        ):
            return get_column_letter(int(col) + 1) + str(int(row) + 1)
        return ""

    first, last = (address(anchor.find("{*}" + key)) for key in ("from", "to"))
    ref = (":" + last) if first and last and first != last else ""
    return f"Lembar {sheet}" + (f" · {first}{ref}" if first else "")


def chart_summary(xml):
    chart = fromstring(xml)
    title = " ".join(n.text for n in chart.findall(".//{*}title//{*}t") if n.text)
    lines = [title] if title else []
    for number, series in enumerate(chart.findall(".//{*}ser"), 1):
        label = series.findtext("{*}tx/{*}v") or series.findtext("{*}tx//{*}pt/{*}v")
        lines.append(f"Seri {number}" + (f" · {label}" if label else ""))
        for kind, axis in (
            ("cat", "Kategori"),
            ("xVal", "Sumbu X"),
            ("val", "Nilai"),
            ("yVal", "Sumbu Y"),
        ):
            root = series.find("{*}" + kind)
            if root is None:
                continue
            formula = root.findtext(".//{*}f")
            if formula:
                lines.append(f"{axis} · rujukan sel {formula}")
            values = [
                point.text for point in root.findall(".//{*}pt/{*}v") if point.text
            ]
            if values:
                lines.append(f"{axis} dalam grafik · " + " | ".join(values))
    return "\n".join(lines)


def excel_drawings(data, image, add, warnings):
    with ZipFile(io.BytesIO(data)) as archive:
        book = "xl/workbook.xml"
        if book not in archive.NameToInfo:
            return
        parts = relationships(archive, book)
        for sheet in fromstring(archive.read(book)).findall(".//{*}sheet"):
            part = parts.get(sheet.get(REL + "id"))
            if not part or sheet.get("state", "visible") != "visible":
                continue
            # Worksheet relationships identify the drawings without loading the
            # entire cell grid into memory a second time.
            drawing_parts = [
                p
                for p in relationships(archive, part).values()
                if "/drawings/" in p and PurePosixPath(p).suffix == ".xml"
            ]
            for drawing in drawing_parts:
                links = relationships(archive, drawing)
                for anchor in fromstring(archive.read(drawing)):
                    where = drawing_location(anchor, sheet.get("name", ""))
                    for number, pic in enumerate(anchor.findall(".//{*}pic"), 1):
                        title = pic.find(".//{*}cNvPr")
                        label = (
                            title.get("descr") or title.get("name")
                            if title is not None
                            else None
                        )
                        loc = f"{where} · {label or f'Gambar {number}'}"
                        blip = pic.find(".//{*}blip")
                        media = (
                            links.get(blip.get(REL + "embed"))
                            if blip is not None
                            else None
                        )
                        if media:
                            image(loc, archive.read(media), "", embedded=True)
                        else:
                            warnings.append(
                                f"{loc}: gambar tidak tersimpan di dalam workbook."
                            )
                    for chart in anchor.findall(".//{*}chart"):
                        part_name = links.get(chart.get(REL + "id"))
                        if part_name:
                            loc = f"{where} · Grafik {PurePosixPath(part_name).stem}"
                            add(
                                loc,
                                chart_summary(archive.read(part_name))
                                or "Grafik tanpa seri data tersimpan.",
                                "grafik",
                            )
