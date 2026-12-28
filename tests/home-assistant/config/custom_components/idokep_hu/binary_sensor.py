"""Alerts and storms."""

from homeassistant.components.binary_sensor import BinarySensorEntity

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
    async_add_entities(
        [
            TestBinarySensor(entry, "weather_alert", True, {"alerts": [ALERT]}),
            TestBinarySensor(entry, "alert_yellow", True, {"alerts": [ALERT]}),
            TestBinarySensor(entry, "alert_orange", False, {"alerts": []}),
            TestBinarySensor(entry, "alert_red", False, {"alerts": []}),
            TestBinarySensor(entry, "storm_expected_1h", False),
        ]
    )
