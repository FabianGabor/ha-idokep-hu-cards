"""Alerts and storms."""

from datetime import timedelta

from homeassistant.components.binary_sensor import BinarySensorEntity
from homeassistant.util import dt as dt_util

from .entity import TestEntity

ALERT = {"level": "yellow", "description": "Sárga figyelmeztetés sűrű ködre"}


class TestBinarySensor(TestEntity, BinarySensorEntity):
    """A binary sensor with a fixed state."""

    def __init__(self, entry, key, state, attributes=None):
        """Set the state."""
        super().__init__(entry, key)
        self._attr_is_on = state
        self._attr_extra_state_attributes = attributes


async def async_setup_entry(_hass, entry, async_add_entities):
    """Add the entities."""
    now = dt_util.utcnow()
    rain = [
        {"datetime": (now + timedelta(minutes=i)).isoformat(), "intensity": 30}
        for i in range(60)
    ]
    async_add_entities(
        [
            TestBinarySensor(entry, "weather_alert", True, {"alerts": [ALERT]}),
            TestBinarySensor(entry, "alert_yellow", True, {"alerts": [ALERT]}),
            TestBinarySensor(entry, "alert_orange", False, {"alerts": []}),
            TestBinarySensor(entry, "alert_red", False, {"alerts": []}),
            TestBinarySensor(entry, "storm_expected_1h", False),
            TestBinarySensor(entry, "rain_within_hour", True, {"forecast": rain}),
        ]
    )
