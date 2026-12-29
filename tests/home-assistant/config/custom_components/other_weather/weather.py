"""Weather from YAML, so it has neither a device nor an entry in the registry."""

from datetime import timedelta

from homeassistant.components.weather import WeatherEntity, WeatherEntityFeature
from homeassistant.util import dt as dt_util


class OtherWeather(WeatherEntity):
    """Only standard fields, every third hour, and amounts instead of chances."""

    _attr_name = "Otthoni"
    _attr_condition = "partlycloudy"
    _attr_native_temperature = 11
    _attr_native_temperature_unit = "°C"
    _attr_native_precipitation_unit = "mm"
    _attr_native_wind_speed_unit = "m/s"
    _attr_supported_features = (
        WeatherEntityFeature.FORECAST_HOURLY | WeatherEntityFeature.FORECAST_DAILY
    )

    async def async_forecast_hourly(self):
        """Return 16 steps of three hours."""
        start = dt_util.utcnow().replace(minute=0, second=0, microsecond=0)
        return [
            {
                "datetime": (start + timedelta(hours=3 * step)).isoformat(),
                "condition": ["partlycloudy", "rainy", "cloudy"][step // 2 % 3],
                "native_temperature": 11 - step % 5,
                "native_precipitation": [0, 0, 1.2, 0.4, 0, 0][step % 6],
                "native_wind_speed": 5,
                "wind_bearing": 250,
            }
            for step in range(16)
        ]

    async def async_forecast_daily(self):
        """Return 5 days, with the local midnight in UTC."""
        midnight = dt_util.start_of_local_day()
        return [
            {
                "datetime": dt_util.as_utc(midnight + timedelta(days=day)).isoformat(),
                "condition": "rainy",
                "native_temperature": 12 - day,
                "native_templow": 4 - day,
                "native_precipitation": day,
            }
            for day in range(5)
        ]


async def async_setup_platform(_hass, _config, async_add_entities, _discovery=None):
    """Add the entity."""
    async_add_entities([OtherWeather()])
