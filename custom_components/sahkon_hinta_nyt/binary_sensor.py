"""Cheap-hours binary sensor for Sähkön hinta nyt."""

from __future__ import annotations

from typing import Any

from homeassistant.components.binary_sensor import BinarySensorEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from homeassistant.util import dt as dt_util

from . import SahkonHintaConfigEntry
from .entity import SahkonHintaEntity


async def async_setup_entry(
    hass: HomeAssistant, entry: SahkonHintaConfigEntry, async_add_entities: AddEntitiesCallback
) -> None:
    async_add_entities([SahkoHalpaaBinarySensor(entry.runtime_data)])


class SahkoHalpaaBinarySensor(SahkonHintaEntity, BinarySensorEntity):
    """On during the cheapest hours of the day."""

    # Entity id becomes binary_sensor.sahko_halpaa (same as the YAML package).
    _attr_name = "Sähkö halpaa"
    _attr_icon = "mdi:piggy-bank"
    # The period lists change daily; keep them out of the recorder database.
    _unrecorded_attributes = frozenset({"today_periods", "tomorrow_periods"})

    def __init__(self, coordinator) -> None:
        super().__init__(coordinator, "cheap")

    @property
    def is_on(self) -> bool | None:
        return self.coordinator.data.get("cheap")

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        data = self.coordinator.data or {}
        today = data.get("cheap_today")
        tomorrow = data.get("cheap_tomorrow")
        now = dt_util.now()
        upcoming = [s for day in (today, tomorrow) if day for s in day["starts"] if s > now]
        return {
            "cheap_hours": self.coordinator.cheap_hours,
            "today_periods_text": today["text"] if today else None,
            "today_threshold": today["threshold"] if today else None,
            "today_periods": today["periods"] if today else [],
            "tomorrow_periods_text": tomorrow["text"] if tomorrow else None,
            "tomorrow_threshold": tomorrow["threshold"] if tomorrow else None,
            "tomorrow_periods": tomorrow["periods"] if tomorrow else [],
            "next_cheap_start": upcoming[0].isoformat() if upcoming else None,
        }
