"""Cheapest-hours selection, the same rule the API's /v1/is-cheap uses.

The day's N cheapest hours are its N x 4 cheapest 15-minute prices: every
quarter whose price is at or below the (N x 4)th lowest price of the day.
"""

from __future__ import annotations

from datetime import datetime
from typing import Any

from homeassistant.util import dt as dt_util


def _parse(value: Any) -> datetime | None:
    if not isinstance(value, str):
        return None
    parsed = dt_util.parse_datetime(value)
    return dt_util.as_local(parsed) if parsed else None


def cheap_periods(slots: Any, hours: float) -> dict[str, Any] | None:
    """Return threshold and merged cheap periods for one day, or None without data."""
    if not isinstance(slots, list):
        return None
    rows: list[tuple[datetime, datetime, float]] = []
    for slot in slots:
        if not isinstance(slot, dict):
            continue
        start, end = _parse(slot.get("start")), _parse(slot.get("end"))
        try:
            value = float(slot.get("value"))
        except (TypeError, ValueError):
            continue
        if start and end:
            rows.append((start, end, value))
    if not rows:
        return None

    rows.sort(key=lambda r: r[0])
    minutes = max(1, round((rows[0][1] - rows[0][0]).total_seconds() / 60))
    count = max(1, min(len(rows), round(float(hours) * 60 / minutes)))
    threshold = sorted(r[2] for r in rows)[count - 1]

    periods: list[list[datetime]] = []
    for start, end, value in rows:
        if value > threshold:
            continue
        if periods and periods[-1][1] == start:
            periods[-1][1] = end
        else:
            periods.append([start, end])

    return {
        "threshold": round(threshold, 3),
        "periods": [{"start": s.isoformat(), "end": e.isoformat()} for s, e in periods],
        "text": ", ".join(f"{s:%H:%M}–{e:%H:%M}" for s, e in periods),
        "starts": [s for s, _ in periods],
    }
