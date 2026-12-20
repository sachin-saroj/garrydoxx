#!/usr/bin/env python3
"""Thin CLI alias for GarryDox Hook Gate (delegates to story_gate.py single source of truth)."""

from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import story_gate  # noqa: E402

if __name__ == "__main__":
    raise SystemExit(story_gate.main(tool_label="Hook Gate"))
