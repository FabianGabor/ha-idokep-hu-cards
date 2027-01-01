"""Sensors of the location and of its two stations."""

from datetime import timedelta

from homeassistant.components.sensor import SensorDeviceClass, SensorEntity
from homeassistant.util import dt as dt_util

from .entity import TestEntity

MEASUREMENTS = {
    "temperature": (4.8, "°C", SensorDeviceClass.TEMPERATURE),
    "humidity": (88, "%", SensorDeviceClass.HUMIDITY),
    "pressure": (1016.3, "hPa", SensorDeviceClass.ATMOSPHERIC_PRESSURE),
    "wind_bearing": (315, "°", None),
    "wind_speed": (2.6, "km/h", SensorDeviceClass.WIND_SPEED),
    "wind_gust": (5.5, "km/h", SensorDeviceClass.WIND_SPEED),
    "precipitation_intensity": (
        0.2,
        "mm/h",
        SensorDeviceClass.PRECIPITATION_INTENSITY,
    ),
    "precipitation_24h": (0.6, "mm", SensorDeviceClass.PRECIPITATION),
}
ALERT_TYPES = [
    "thunderstorm",
    "wind",
    "rain",
    "freezing_rain",
    "blowing_snow",
    "snow",
    "fog",
    "frost",
    "heat",
]


class TestSensor(TestEntity, SensorEntity):
    """A sensor with a fixed state."""

    def __init__(self, entry, key, value, *, station=None, attributes=None, kind=()):
        """Set the state."""
        super().__init__(entry, key, station)
        self._attr_native_value = value
        self._attr_extra_state_attributes = attributes
        if kind:
            self._attr_native_unit_of_measurement, self._attr_device_class = kind


async def async_setup_entry(_hass, entry, async_add_entities):
    """Add the entities."""
    now = dt_util.now()
    today = now.replace(minute=0, second=0, microsecond=0)
    timestamp = (None, SensorDeviceClass.TIMESTAMP)
    fog = {"date": today.date().isoformat(), "type": "fog", "description": "Köd"}
    sensors = [
        TestSensor(entry, "condition_hu", "Erősen felhős"),
        TestSensor(entry, "short_forecast", "Nem várható front"),
        TestSensor(
            entry,
            "day_forecast",
            "Esős nap",
            attributes={
                "title": "Esős nap",
                "text": "Eső várható.",
                "dress_title": "Esernyővel",
            },
        ),
        TestSensor(entry, "sunrise", today.replace(hour=7), kind=timestamp),
        TestSensor(entry, "sunset", today.replace(hour=16), kind=timestamp),
        TestSensor(entry, "phenomenon_today", "Köd"),
        TestSensor(entry, "phenomenon_tomorrow", "Szeles nap"),
        TestSensor(entry, "next_phenomenon", "Köd", attributes={"phenomena": [fog]}),
        TestSensor(
            entry,
            "nearest_observation",
            "cloudy",
            attributes={"place": "Zugló", "distance": 3.2, "description": "borult"},
        ),
    ]
    for name in ALERT_TYPES:
        level = "yellow" if name == "fog" else "none"
        attributes = {"now": level, "today": level}
        sensors.append(TestSensor(entry, f"alert_{name}", level, attributes=attributes))
    for name, (value, *kind) in MEASUREMENTS.items():
        attributes = {"station": "Zugló (user)"}
        sensors.append(
            TestSensor(entry, f"measured_{name}", value, attributes=attributes, kind=kind)
        )
        key = name if name == "temperature" else f"station_{name}"
        sensors += [
            TestSensor(entry, key, value, station=station, kind=kind)
            for station in ("Zugló", "Etyek")
        ]
    sensors += [
        TestSensor(
            entry,
            "station_measured_at",
            now - timedelta(minutes=5),
            station=station,
            kind=timestamp,
        )
        for station in ("Zugló", "Etyek")
    ]
    async_add_entities(sensors)
