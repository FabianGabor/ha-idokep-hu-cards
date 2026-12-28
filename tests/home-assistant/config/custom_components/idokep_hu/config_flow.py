"""Creates the config entry without questions."""

from homeassistant.config_entries import ConfigFlow

from . import DOMAIN


class TestConfigFlow(ConfigFlow, domain=DOMAIN):
    """Import from configuration.yaml."""

    async def async_step_import(self, _data):
        """Create the entry."""
        return self.async_create_entry(title="Budapest", data={})
