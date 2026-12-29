"""The devices, and what every entity has in common."""

from homeassistant.helpers.device_registry import DeviceEntryType, DeviceInfo

from . import DOMAIN


class TestEntity:
    """An entity of the location or of a station."""

    _attr_has_entity_name = True
    _attr_should_poll = False

    def __init__(self, entry, key, station=None):
        """Set the device and the translation key."""
        self._attr_translation_key = key
        self._attr_unique_id = f"{entry.entry_id}_{station or 'location'}_{key}"
        self._attr_name = key
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, station or "location")},
            entry_type=DeviceEntryType.SERVICE,
            model="Weather station" if station else None,
            name=f"Időkép {station} (user)" if station else "Időkép Budapest",
            configuration_url="https://www.idokep.hu/idojaras/Budapest",
        )
