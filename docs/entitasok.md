# Milyen entitásokra épülnek a kártyák?

A kártyák és az integráció külön verzióban változik, ezért ez a lista a kettő közötti megállapodás. Ha az integrációban ezek közül valami megváltozik vagy megszűnik, a kártyákat is módosítani kell.

## Hogyan találják meg az entitásokat?

A beállításban csak a helyszín `weather` entitása szerepel. A többit a kártyák a Home Assistant nyilvántartásából keresik ki, soha nem az azonosítójuk vagy a nevük alapján:

- **Integráció:** `idokep_hu` vagy `idokep` (a nyilvántartás `platform` mezője). Ha mindkettő jelen van, az `idokep_hu` helyszíneit ajánlják fel előbb.
- **Helyszín:** az az eszköz, amelyhez a `weather` entitás tartozik.
- **Szenzorok:** a helyszín eszközének entitásai a típusuk és a fordítási kulcsuk (`translation_key`) alapján.
- **Állomások:** ugyanannak a konfigurációs bejegyzésnek azok a további eszközei, amelyeknek van `temperature` vagy `station_` kezdetű szenzoruk. A választómezőben az eszköz modellje `Weather station`.
- **Nevek:** az eszköz neve, az elejéről az „Időkép” szó, az állomásoknál a végéről a zárójeles felhasználónév nélkül.
- **Link az Időképre:** a helyszín eszközének címe (`configuration_url`). Ha hiányzik, vagy nem a `https://www.idokep.hu/` oldalra mutat, a link a kezdőlapot nyitja meg.

## Más integrációk

A panoráma, a napi előrejelzés és a helyszínek kártya bármelyik `weather` entitással működik, akkor is, ha az nincs a nyilvántartásban (például YAML-ből jön). Ilyenkor csak ezeket használja:

- a `weather` entitás szabványos állapotát, attribútumait és előrejelzését; hogy melyik előrejelzés van, azt a `supported_features` mondja meg,
- a `sun.sun` entitás `next_rising` és `next_setting` attribútumát. Ez az Időkép helyszíneknél is beugrik, ha a `sunrise` vagy a `sunset` szenzor hiányzik.

## Időjárás (`weather`)

| Adat | Kártya |
|---|---|
| állapot, `temperature` | panoráma, helyszínek |
| `icon`: `mdi:weather-night-partly-cloudy`, ha éjszaka részben felhős az ég | helyszínek |
| `precipitation` (mai csapadék, mindig mm) | mai áttekintés |
| `temperature_unit`, `precipitation_unit` | napi előrejelzés, az utóbbi a panorámán is |
| `wind_speed_unit`, `precipitation_unit` | panoráma |
| Óránkénti előrejelzés: `datetime`, `condition`, `temperature`, `precipitation`, `precipitation_probability`, `wind_speed`, `wind_bearing`, `wind_description` | panoráma |
| Napi előrejelzés: `datetime`, `condition`, `temperature`, `templow`, `precipitation` | napi előrejelzés, panoráma |

A panoráma `current` módja nem kér előrejelzést, csak a `weather` entitás állapotát és a szenzorokat használja. Ha az állapot nem ismert, az ég semleges marad: nincs rajta sem felhő, sem nap, hold vagy csillag.

A `wind_description` és a `precipitation` attribútum nem része a Home Assistant szabványos időjárás-entitásának.

## Szenzorok (`sensor`)

| Fordítási kulcs | Attribútumok | Kártya | Ha hiányzik |
|---|---|---|---|
| `condition_hu` | | panoráma | a Home Assistant szövege látszik |
| `short_forecast` | | panoráma | kimarad |
| `sunrise`, `sunset` | | panoráma | a `sun.sun` entitás; ha az sincs, nincs éjszaka, nap és hold; a `current` mód `clear-night` állapotnál éjszakai eget mutat |
| `day_forecast` | `title`, `text`, `author`, `updated`, `dress_title`, `dress_image` | szöveges előrejelzés | üzenet |
| `next_phenomenon` | `phenomena`: `date`, `type`, `description` | napi előrejelzés | nincsenek jelenségek |
| `phenomenon_today`, `phenomenon_tomorrow` | | mai áttekintés | üzenet |
| `nearest_observation` | `place`, `distance`, `description`, `temperature` | mai áttekintés | üzenet |
| `alert_thunderstorm`, `alert_wind`, `alert_rain`, `alert_freezing_rain`, `alert_blowing_snow`, `alert_snow`, `alert_fog`, `alert_frost`, `alert_heat` (állapot: `none`, `yellow`, `orange`, `red`) | `now` | riasztások | az adott típus kimarad |
| `measured_temperature`, `measured_humidity`, `measured_pressure`, `measured_wind_bearing`, `measured_wind_speed`, `measured_wind_gust`, `measured_precipitation_intensity`, `measured_precipitation_24h` | `station` | állomások; a hőmérséklet a helyszínek kártyán is | „–”, a helyszínek kártyán kimarad |

## Bináris szenzorok (`binary_sensor`)

| Fordítási kulcs | Attribútumok | Kártya | Ha hiányzik |
|---|---|---|---|
| `weather_alert` | `alerts`: `level`, `description` | panoráma, helyszínek, riasztások | nincs figyelmeztetés a kártyán; a riasztások kártya a szintekből dolgozik |
| `alert_yellow`, `alert_orange`, `alert_red` | `alerts`: `description` | riasztások | „–”; ha egyetlen riasztásszenzor sincs, üzenet |
| `storm_expected_1h` | | mai áttekintés | üzenet |
| `rain_within_hour` | `forecast`: `datetime`, `intensity` | egyórás esőjelzés | üzenet |

## Az állomások eszközeinek szenzorai

`temperature`, `station_humidity`, `station_pressure`, `station_wind_bearing`, `station_wind_speed`, `station_wind_gust`, `station_precipitation_intensity`, `station_precipitation_24h` és `station_measured_at`. Ami az állomáson nincs, annak a helyén „–” áll. Ha a helyszínnek nincs állomása, a kártya ezt kiírja.
