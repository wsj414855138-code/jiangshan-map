#!/usr/bin/env python3
"""Build the CC0 Virtual Shanghai 1909 prefecture-level sample for the site.

The source is a single historical cross-section. It must not be presented as
a complete multi-dynasty commandery/prefecture dataset. The generated runtime
file is intentionally a JS global rather than a fetched GeoJSON file so the
static build has no runtime data request.

Dependencies: pyshp, pyproj.
"""

from __future__ import annotations

import hashlib
import json
import shutil
import sys
import tempfile
import urllib.request
import zipfile
from pathlib import Path

import shapefile
from pyproj import Transformer

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data" / "historical-alternatives"
RAW_DIR = DATA_DIR / "raw"
DEFAULT_ZIP = RAW_DIR / "Prefectures_1909_V1.zip"
DOWNLOAD_URL = (
    "https://www.virtualshanghai.net/Asset/Source/dbData_ID-199_No-01.zip"
)
SOURCE_PAGE = "https://www.virtualshanghai.net/Data/Tables?ID=199"
LICENSE_URL = "https://creativecommons.org/publicdomain/zero/1.0/"
OUTPUT_JS = ROOT / "js" / "historical-alt-1909-data.js"
OUTPUT_METADATA = DATA_DIR / "1909-license.json"
OUTPUT_GEOJSON = DATA_DIR / "geojson" / "prefectures-1909-v1.geojson"


def download_zip(path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    req = urllib.request.Request(
        DOWNLOAD_URL,
        headers={
            "User-Agent": (
                "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
                "Chrome/120.0 Safari/537.36"
            )
        },
    )
    with urllib.request.urlopen(req, timeout=60) as response:
        path.write_bytes(response.read())


def transform_coordinates(value, transformer: Transformer):
    if value and isinstance(value[0], (int, float)):
        x, y = transformer.transform(float(value[0]), float(value[1]))
        return [x, y]
    return [transform_coordinates(item, transformer) for item in value]


def main() -> int:
    zip_path = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_ZIP
    if not zip_path.exists():
        print(f"Downloading {DOWNLOAD_URL}", file=sys.stderr)
        download_zip(zip_path)

    sha256 = hashlib.sha256(zip_path.read_bytes()).hexdigest()

    with tempfile.TemporaryDirectory(prefix="vs1909-") as tmp:
        with zipfile.ZipFile(zip_path) as archive:
            archive.extractall(tmp)
        shp_files = list(Path(tmp).rglob("*.shp"))
        if len(shp_files) != 1:
            raise SystemExit(f"Expected one .shp, found {len(shp_files)}")
        shp_path = shp_files[0]
        prj_path = shp_path.with_suffix(".prj")
        source_crs = prj_path.read_text(encoding="utf-8") if prj_path.exists() else None
        if not source_crs:
            raise SystemExit("Missing .prj coordinate reference file")

        transformer = Transformer.from_crs(source_crs, "EPSG:4326", always_xy=True)
        reader = shapefile.Reader(str(shp_path))
        features = []
        for index, shape_record in enumerate(reader.iterShapeRecords(), start=1):
            geometry = shape_record.shape.__geo_interface__
            geometry["coordinates"] = transform_coordinates(
                geometry["coordinates"], transformer
            )
            features.append(
                {
                    "type": "Feature",
                    "properties": {
                        "id": index,
                        "year": 1909,
                        "source": "Virtual Shanghai / ENP-China",
                        "sourcePage": SOURCE_PAGE,
                        "license": "CC0-1.0",
                        "licenseUrl": LICENSE_URL,
                        "nameZh": None,
                        "nameEn": None,
                        "attributeNote": (
                            "V1 shapefile contains geometry length/area fields only; "
                            "prefecture names were not present in this download."
                        ),
                    },
                    "geometry": geometry,
                }
            )

    collection = {
        "type": "FeatureCollection",
        "name": "qing_prefecture_sample_1909",
        "metadata": {
            "title": "Qing prefecture-level boundaries, 1909",
            "year": 1909,
            "sourcePage": SOURCE_PAGE,
            "downloadUrl": DOWNLOAD_URL,
            "license": "CC0-1.0",
            "licenseUrl": LICENSE_URL,
            "copyrightHolder": "ENP-China - ERC grant 788476",
            "sourceDatum": "Xian 1980 / Gauss-Kruger zone 19",
            "targetDatum": "WGS84 / EPSG:4326",
            "coverage": "Single 1909 cross-section; not a multi-dynasty time series.",
            "attributeLimitation": (
                "The V1 download has no NAME_CH/NAME_PY fields. Do not infer names "
                "from geometry or present this as a complete historical gazetteer."
            ),
            "featureCount": len(features),
            "sourceZipSha256": sha256,
        },
        "features": features,
    }

    DATA_DIR.mkdir(parents=True, exist_ok=True)
    OUTPUT_GEOJSON.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT_GEOJSON.write_text(
        json.dumps(collection, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )

    OUTPUT_JS.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT_JS.write_text(
        "/* Generated by scripts/build_virtual_shanghai_1909.py. "
        "open-data-license: CC0-1.0; redistribution: allowed; "
        "single 1909 Qing cross-section only. */\n"
        "window.HISTORICAL_ALT_1909 = "
        + json.dumps(collection, ensure_ascii=False, separators=(",", ":"))
        + ";\n",
        encoding="utf-8",
    )

    metadata = {
        "dataset": "Virtual Shanghai Prefectures in 1909 Qing China (boundaries)",
        "year": 1909,
        "license": "CC0-1.0",
        "licenseUrl": LICENSE_URL,
        "commercialUse": True,
        "redistribution": True,
        "derivatives": True,
        "attributionRequired": False,
        "courtesyAttribution": "Virtual Shanghai / ENP-China",
        "sourcePage": SOURCE_PAGE,
        "downloadUrl": DOWNLOAD_URL,
        "sourceZipSha256": sha256,
        "runtimeJs": "js/historical-alt-1909-data.js",
        "geojson": str(OUTPUT_GEOJSON.relative_to(ROOT)),
        "coverageLimitations": [
            "Only the 1909 Xuantong 1 cross-section.",
            "No Qin/Han/Tang/Song/Yuan/Ming or other Qing years.",
            "V1 download lacks prefecture name attributes.",
            "Geometry is a digitization of the 1909 Commercial Press atlas; precision and datum should be independently checked for academic use.",
            "Chinese public-map review and representation rules still apply to public deployment.",
        ],
    }
    OUTPUT_METADATA.write_text(
        json.dumps(metadata, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )

    print(
        f"Built {len(features)} units -> {OUTPUT_JS.relative_to(ROOT)} "
        f"({OUTPUT_JS.stat().st_size} bytes)"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
