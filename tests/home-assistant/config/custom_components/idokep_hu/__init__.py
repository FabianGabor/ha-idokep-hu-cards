"""
Stands in for the Időkép integration in the tests of the cards.

It has the same devices, entity types and translation keys, with fixed values and
no network traffic. Keep it in line with docs/entitasok.md.
"""

from homeassistant.config_entries import SOURCE_IMPORT
from homeassistant.const import Platform

DOMAIN = "idokep_hu"
PLATFORMS = [Platform.BINARY_SENSOR, Platform.SENSOR, Platform.WEATHER]


async def async_setup(hass, config):
    """Create the only config entry."""
    if not hass.config_entries.async_entries(DOMAIN):
        hass.async_create_task(
            hass.config_entries.flow.async_init(
                DOMAIN, context={"source": SOURCE_IMPORT}, data={}
            )
        )
    return True


async def async_setup_entry(hass, entry):
    """Set up the entities."""
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    return True
