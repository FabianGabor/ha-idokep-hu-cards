"""The weather and its forecasts."""

from datetime import timedelta

from homeassistant.components.weather import WeatherEntity, WeatherEntityFeature
from homeassistant.util import dt as dt_util

from .entity import TestEntity

CONDITIONS = ["cloudy", "rainy", "snowy", "fog", "sunny", "lightning-rainy"]


class TestWeather(TestEntity, WeatherEntity):
    """Weather with a fixed state and forecasts that start now."""

    _attr_condition = "cloudy"
    _attr_native_temperature = 5
    _attr_native_temperature_unit = "°C"
    _attr_native_precipitation_unit = "mm"
    _attr_native_wind_speed_unit = "km/h"
    _attr_supported_features = (
        WeatherEntityFeature.FORECAST_HOURLY | WeatherEntityFeature.FORECAST_DAILY
    )
    _attr_extra_state_attributes = {"precipitation": 3}

    async def async_forecast_hourly(self):
        """Return 36 hours."""
        start = dt_util.now().replace(minute=0, second=0, microsecond=0)
        return [
            {
                "datetime": (start + timedelta(hours=hour)).isoformat(),
                "condition": CONDITIONS[hour // 6],
                "native_temperature": 5 - hour % 7,
                "precipitation_probability": hour * 13 % 100,
                "native_wind_speed": 12,
                "wind_bearing": 190,
                "wind_description": "Gyenge déli szél",
            }
            for hour in range(36)
        ]

    async def async_forecast_daily(self):
        """Return 30 days."""
        today = dt_util.now().date()
        return [
            {
                "datetime": (today + timedelta(days=day)).isoformat(),
                "condition": CONDITIONS[day % 6],
                "native_temperature": 8 - day % 5,
                "native_templow": -day % 5,
                "native_precipitation": day % 4,
            }
            for day in range(30)
        ]


async def async_setup_entry(_hass, entry, async_add_entities):
    """Add the entity."""
    weather = TestWeather(entry, "weather")
    weather._attr_name = None
    async_add_entities([weather])
