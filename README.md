<img alt="A következő 36 óra Budapesten egyetlen égbolt-panorámán: hőmérsékleti görbe, felhőzet, eső, napnyugta, holdas éjszaka, csapadékvalószínűség és szélsebesség" src="https://raw.githubusercontent.com/FabianGabor/ha-skyscape-cards/main/docs/images/panorama.webp">

# Skyscape Weather Cards

Időjárás-kártyák élő, mozgó égbolttal a Home Assistant irányítópultjára. A hatból három [bármelyik időjárás-forrással](#más-időjárás-források) működik, mind a hat az [Időkép integrációval](https://github.com/FabianGabor/ha-idokep-hu). Mindegyik grafikus felületen állítható be, követi a Home Assistant témáját világos és sötét módban, és telefonon is használható.

> [!NOTE]
> A kártyák neve korábban „Időkép kártyák” volt. Ha így telepítetted őket, vagy az Időkép integráció 2026.12.1-es verziójával érkezett kártyákat használod, lásd: [Átállás a régi nevekről](#átállás-a-régi-nevekről).

## Követelmények

- Home Assistant **2026.10.0** vagy újabb
- Az [Időkép integráció](https://github.com/FabianGabor/ha-idokep-hu) legalább egy beállított helyszínnel, vagy bármilyen más integráció `weather` entitása

## Telepítés HACS-on keresztül

[![Skyscape Weather Cards hozzáadása a HACS-hoz](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=FabianGabor&repository=ha-skyscape-cards&category=plugin)

1. Kattints a fenti gombra, vagy a HACS **⋮ > Egyedi repók** menüpontjában add hozzá a `https://github.com/FabianGabor/ha-skyscape-cards` címet `Irányítópult` (Dashboard) típussal.
2. Keresd meg a „Skyscape Weather Cards” elemet, és kattints a **Letöltés** gombra.
3. Töltsd újra az oldalt a böngészőben. A mobilalkalmazást zárd be, és nyisd meg újra.

A HACS az irányítópult-erőforrást is felveszi. Ha az erőforrásaidat YAML-ben kezeled, ezt neked kell megtenned:

```yaml
lovelace:
  resource_mode: yaml
  resources:
    - url: /hacsfiles/ha-skyscape-cards/ha-skyscape-cards.js
      type: module
```

### Kézi telepítés

1. Töltsd le a `ha-skyscape-cards.js` fájlt a [legújabb kiadásból](https://github.com/FabianGabor/ha-skyscape-cards/releases/latest), és másold a Home Assistant konfigurációs könyvtárának `www` mappájába. Ha a `www` mappát most hoztad létre, indítsd újra a Home Assistantot.
2. A **Beállítások > Irányítópultok > ⋮ > Erőforrások** oldalon add hozzá a `/local/ha-skyscape-cards.js?v=1` címet **JavaScript modul** típussal. Ha nem látod az **Erőforrások** pontot, kapcsold be a profilodban a haladó módot.
3. Frissítéskor cseréld le a fájlt, és növeld a cím végén a számot, különben a böngésző a régit használja.

### Átállás a régi nevekről

1. Ha az „Időkép kártyák” (`ha-idokep-hu-cards`) van telepítve a HACS-ban, töröld onnan, majd telepítsd a fentiek szerint a „Skyscape Weather Cards” elemet. Az **Erőforrások** között ne maradjon ott a régi `ha-idokep-hu-cards.js`.
2. A régi `custom:idokep-…-card` típusú kártyák továbbra is működnek, az irányítópultokat nem kell átírnod. Az új beállítások leírása is érvényes rájuk.
3. Az Időkép integráció 2026.12.1-es verziója még maga is tartalmazza a régi típusok egy korábbi változatát, és általában az töltődik be előbb. Az nem ismeri az újabb beállításokat, és csak az `idokep` azonosítójú integráció adatait látja. Az új `custom:skyscape-…-card` típusokat ez nem érinti, ezért ilyenkor a kártya YAML-jében írd át a típus elejét `idokep-`-ről `skyscape-`-re.

## Kártyák

1. Nyisd meg az irányítópultot, válaszd az **Irányítópult szerkesztése** (ceruza), majd a **Kártya hozzáadása** gombot.
2. A **Kártya szerint** lapon keress rá a „Skyscape” szóra. Az **Entitás szerint** lapon egy időjárás vagy Időkép entitást kiválasztva a hozzá illő kártyákat is felajánlja a Home Assistant.
3. Válaszd ki a helyszínt, és állítsd be a kártyát.

<img alt="A Skyscape panoráma kártya grafikus szerkesztője a helyszín és az órák számának mezőjével, mellette az előnézettel" src="https://raw.githubusercontent.com/FabianGabor/ha-skyscape-cards/main/docs/images/szerkeszto.webp" width="640">

A beállítások YAML-ben is megadhatók:

```yaml
type: custom:skyscape-panorama-card
entity: weather.idokep_budapest
hours: 24
```

A legtöbb adatra kattintva megnyílnak az entitás részletei. A panorámán kívül mindegyik kártyának saját címet adhatsz (`title`), vagy elrejtheted a címét (`hide_title: true`).

Időkép helyszínnél a kártyák sarkában az „Időkép” felirat a helyszín oldalát nyitja meg az idokep.hu-n. Ha a helyszínek kártyán több Időkép helyszín van, vagy a helyszín oldala nem ismert, a kezdőlapot.

### Más időjárás-források

A panoráma, a napi előrejelzés és a helyszínek kártya bármelyik integráció `weather` entitásával működik, például a Met.no, az OpenWeatherMap vagy egy saját sablon adataival. A mai áttekintés, a riasztások és az állomások kártyához az Időkép integráció szenzorai kellenek.

Amit egy forrás nem ad, az kimarad a kártyáról:

- **Előrejelzés:** ha a forrásnak nincs óránkénti vagy napi előrejelzése, a kártya ezt kiírja; válaszd a másikat, vagy a `current` módot. A fél napokra bontott (`twice_daily`) előrejelzést a kártyák még nem ismerik.
- **Lépésköz:** ha az „óránkénti” előrejelzés valójában például háromóránkénti, az oszlopok szélesebbek, és a `hours` továbbra is órákat jelent.
- **Csapadék:** ha a forrás nem ad esélyt, az óránkénti oszlopok a várható mennyiséget mutatják.
- **Napkelte és napnyugta:** a Home Assistant saját `sun.sun` entitásából jön, ezért az otthonodra érvényes. Távoli helyszínnél az ég napszaka eltérhet.
- **Rövid előrejelzés, a szél leírása, riasztás, időjárási jelenségek és az „Időkép” link:** csak Időkép helyszínnél látszik.

### Skyscape panoráma

`custom:skyscape-panorama-card`: a következő órák vagy napok egyetlen égbolton, az aktuális idővel és figyelmeztetéssel. Egy órára vagy napra mutatva vagy koppintva annak minden adata látszik. Keskeny helyen oldalra görgethető. A lap tetején az óránkénti előrejelzés látható, itt a napi:

<img alt="A következő két hét Budapesten egyetlen égbolt-panorámán: napi legmagasabb és legalacsonyabb hőmérséklet, csapadék és időjárás" src="https://raw.githubusercontent.com/FabianGabor/ha-skyscape-cards/main/docs/images/panorama-napi.webp">

| Beállítás | Leírás | Alapérték |
|---|---|---|
| `entity` | A helyszín `weather` entitása | kötelező |
| `forecast_type` | Az előrejelzés: `hourly` (óránkénti) vagy `daily` (napi). A `current` csak a mostani eget mutatja, előrejelzés nélkül | `hourly` |
| `hours` | Órák száma az óránkénti előrejelzésnél, 6–36 | 36 |
| `days` | Napok száma a napi előrejelzésnél, 3–30 | 14 |

A kártya elemei egyenként kikapcsolhatók, a szerkesztőben vagy YAML-ben a `true` értékkel. Alapból mindegyik látszik.

| Beállítás | Mit rejt el? | Melyik módban? |
|---|---|---|
| `hide_name` | A helyszín neve | mindegyik |
| `hide_current_temperature` | Aktuális hőmérséklet | mindegyik |
| `hide_condition` | Az időjárás leírása | mindegyik |
| `hide_short_forecast` | Rövid előrejelzés | mindegyik |
| `hide_alert` | Figyelmeztetés | mindegyik |
| `hide_temperature` | A hőmérséklet vonala és értékei | óránkénti, napi |
| `hide_precipitation` | A csapadék oszlopai | óránkénti, napi |
| `hide_times` | Órák, illetve dátumok | óránkénti, napi |
| `hide_icons` | Időjárásikonok | napi |
| `hide_wind` | Szélirány és szélsebesség | óránkénti |
| `hide_wind_description` | A szél leírása | óránkénti |
| `hide_sun` | Napkelte és napnyugta ideje | óránkénti |
| `hide_day_names` | A napok neve éjfélnél | óránkénti |
| `hide_row_names` | A sorok felirata bal oldalt, például „legalacsonyabb”. Ha az aktuális időjárás minden eleme is rejtett, a grafikon a kártya bal szélén kezdődik | óránkénti, napi |

Például napi előrejelzés egy hétre, figyelmeztetés nélkül:

```yaml
type: custom:skyscape-panorama-card
entity: weather.idokep_budapest
forecast_type: daily
days: 7
hide_alert: true
```

#### Megjelenés és használat háttérként

Ezek a beállítások a `cloud_motion` kivételével mindegyik módban működnek. Mindegyik elhagyható.

| Beállítás | Leírás | Alapérték |
|---|---|---|
| `min_height` | A kártya legkisebb magassága képpontban, 0–1000. `0` esetén a kártya a befoglaló elemet tölti ki, ezért annak legyen saját magassága | a mód és a nézet szerinti magasság |
| `fade_start`, `fade_end` | Az ég a két magasság között fokozatosan átlátszóvá válik. Felülről mért százalék, 0–100; ha csak az egyiket adod meg, a másik 0, illetve 100 | nincs átmenet |
| `sun_size`, `moon_size` | A Nap és a Hold mérete százalékban, 50–200 | `100` |
| `cloud_motion` | A felhők mozgása a `current` mód élő egén: `normal` (élő), `slow` (ötször lassabb) vagy `still` (álló). A `slow` és a `still` kevésbé terheli a készüléket | `normal` |
| `hide_land` | A domb elrejtése | `false` |
| `hide_background` | A kártya hátterének, keretének, árnyékának és lekerekítésének elrejtése | `false` |
| `hide_source` | Az „Időkép” link elrejtése; más forrásnál nincs is ilyen link. Ha elrejted, kérjük, máshol tüntesd fel, hogy az adatok az Időképről származnak | `false` |
| `hide_animation` | Az ég mozgásának kikapcsolása. Az ég ilyenkor állókép, ez kevesebb energiát fogyaszt | `false` |

A `forecast_type: current` módban az ég a kártya teljes szélességében a mostani napszakot és időjárást mutatja, és magától követi a hajnalt és az alkonyatot. Szekciós nézetben alacsonyabbra is állítható, mint az előrejelzések. Így lehet belőle például egy másik kártya háttere, amelynek az alja beleolvad a mögötte lévő színbe:

```yaml
type: custom:skyscape-panorama-card
entity: weather.idokep_budapest
forecast_type: current
min_height: 0
fade_start: 38
fade_end: 78
hide_land: true
hide_background: true
hide_name: true
hide_current_temperature: true
hide_condition: true
hide_short_forecast: true
hide_alert: true
```

#### Időjárás az égen

A `current` módban az ég él: gomolyognak a felhők, hull az eső, a hó vagy a jég, viharban pedig a felhők közül csap le a villám. Mind a 15 időjárásnak saját ege van, nappal és éjjel is. A nap és a hold a napkelte és a napnyugta ideje szerint vándorol, a hold a valódi felszínével és fázisával látszik. Este bal oldalt kel fel, éjfél körül van a legmagasabban, reggelre jobb oldalt ér le. Derült vagy gomolyfelhős időben hajnalban és alkonyatkor vörös az ég.

- A mozgó eget a készülék grafikus processzora rajzolja (WebGL 2). Csak akkor dolgozik, amikor a kártya látszik, lassabb eszközön pedig magától csökkenti a kép részletességét.
- Folyamatosan bekapcsolt vagy gyengébb kijelzőn a `cloud_motion: slow` vagy a `cloud_motion: still` csökkenti a terhelést. A villám, a csapadék, a szél, a nap, a hold és a csillagok ilyenkor is ugyanúgy mozognak.
- Ha a készülék ezt nem tudja, a kártya egyszerűbb, rajzolt eget mutat.
- Ha a készüléken be van kapcsolva a mozgás csökkentése, vagy a `hide_animation` értéke `true`, az ég állókép.

Az óránkénti és a napi előrejelzés rajzolt eget használ, mert ott egyszerre többféle időjárás látszik. Viharban sötét gomolyfelhők tornyosulnak, zivatarban villámlik, jégesőben kis jégkockák hullanak, felhőszakadásban sűrűbb az eső. A porvihar homokszínűre festi az eget; ezt a Home Assistant „rendkívüli” állapotnak nevezi. Más forrásnál a „rendkívüli” bármi lehet, ezért ott csak felhős ég látszik.

A csillagok is valódiak: déli irányba nézve a magyarországi eget látod, az éjszaka és az évszakok szerint fordulva, a csillagok valódi fényességével és színével. Télen este például az Orion látszik. A hold helye a csillagok között nem valódi, mert a kártyán egész éjjel fent van.

A csillagok adatai a [d3-celestial](https://github.com/ofrohn/d3-celestial) projektből származnak (© 2015 Olaf Frohn, BSD-3-Clause); a teljes licenc a [`src/sky-stars.js`](src/sky-stars.js) elején van.

A hold felszíne a Clementine holdszonda felvételeiből készült, közkincs [USGS-térkép](https://astrogeology.usgs.gov/search/map/moon_clementine_uvvis_global_mosaic_118m) alapján látszik.

### Skyscape napi előrejelzés

`custom:skyscape-daily-card`: napi hőmérséklet, csapadék és időjárási jelenségek. Keskeny helyen oldalra görgethető.

<img alt="Napi legmagasabb és legalacsonyabb hőmérséklet, csapadék és időjárási jelenségek a következő 30 napra" src="https://raw.githubusercontent.com/FabianGabor/ha-skyscape-cards/main/docs/images/napi-elorejelzes.webp">

| Beállítás | Leírás | Alapérték |
|---|---|---|
| `entity` | A helyszín `weather` entitása | kötelező |
| `days` | Napok száma, 1–30 | 30 |
| `hide_phenomena` | Időjárási jelenségek elrejtése | `false` |
| `hide_precipitation` | Csapadék elrejtése | `false` |

### Skyscape mai áttekintés

`custom:skyscape-summary-card`: mai csapadék, mai és holnapi jelenség, a legközelebbi észlelés, és hogy várható-e vihar a következő órában.

<img alt="Mai áttekintés: várható csapadék, szeles nap ma és holnap, a legközelebbi észlelés és a vihar esélye" src="https://raw.githubusercontent.com/FabianGabor/ha-skyscape-cards/main/docs/images/mai-attekintes.webp">

| Beállítás | Leírás | Alapérték |
|---|---|---|
| `entity` | A helyszín `weather` entitása | kötelező |
| `items` | A megjelenített adatok és a sorrendjük: `precipitation`, `phenomenon_today`, `phenomenon_tomorrow`, `observation`, `storm` | mindegyik |

### Skyscape szöveges előrejelzés

`custom:skyscape-day-card`: az Időkép napi előrejelzése szövegben, a „Mit vegyek fel?” tanáccsal.

| Beállítás | Leírás | Alapérték |
|---|---|---|
| `entity` | A helyszín `weather` entitása | kötelező |
| `hide_dress` | Öltözködési tanács elrejtése | `false` |

### Skyscape egyórás esőjelzés

`custom:skyscape-rain-card`: várható-e eső a településen a következő órában, percről percre. Az oszlopok magassága az Időkép saját, mértékegység nélküli skálája, nem mm.

| Beállítás | Leírás | Alapérték |
|---|---|---|
| `entity` | A helyszín `weather` entitása | kötelező |

### Skyscape riasztások

`custom:skyscape-alerts-card`: sárga, narancs és piros figyelmeztetések, és a riasztások típusonként.

<img alt="Riasztások szintenként és típusonként, éppen egy sincs érvényben" src="https://raw.githubusercontent.com/FabianGabor/ha-skyscape-cards/main/docs/images/riasztasok.webp">

| Beállítás | Leírás | Alapérték |
|---|---|---|
| `entity` | A helyszín `weather` entitása | kötelező |
| `hide_levels` | Figyelmeztetési szintek elrejtése | `false` |
| `hide_types` | Riasztástípusok elrejtése | `false` |
| `only_active` | Csak az érvényben lévők | `false` |

### Skyscape időjárás-állomások

`custom:skyscape-stations-card`: a helyszínhez felvett állomások mérései iránytűvel. Több állomásnál azé, amelyiknek friss adata van.

<img alt="Időjárás-állomások mérései: hőmérséklet, páratartalom, légnyomás, szél iránytűvel, csapadék és az állomások listája" src="https://raw.githubusercontent.com/FabianGabor/ha-skyscape-cards/main/docs/images/allomasok.webp">

| Beállítás | Leírás | Alapérték |
|---|---|---|
| `entity` | A helyszín `weather` entitása | kötelező |
| `station` | Egy kiválasztott állomás eszközazonosítója, a grafikus szerkesztő kitölti | amelyiknek friss adata van |
| `hide_stations` | Az állomások listájának elrejtése | `false` |

### Skyscape helyszínek

`custom:skyscape-locations-card`: több település aktuális időjárása egymás mellett.

<img alt="Budapest és Győr aktuális időjárása egymás mellett" src="https://raw.githubusercontent.com/FabianGabor/ha-skyscape-cards/main/docs/images/helyszinek.webp">

| Beállítás | Leírás | Alapérték |
|---|---|---|
| `entities` | A helyszínek `weather` entitásainak listája | kötelező |

### Színek

A kártyák a témád színeit használják. A témában ezeket külön is felülírhatod:

| Változó | Mire vonatkozik |
|---|---|
| `skyscape-ground-color` | A panoráma talaja |
| `skyscape-rain-color` | Csapadék |
| `skyscape-accent-color` | Ikonok, szélirány |
| `skyscape-phenomenon-color` | Időjárási jelenségek |

A régi, `idokep-` kezdetű változók is érvényesek maradnak.

### Radar és térkép

Ezekhez a Home Assistant saját **Kép entitás** és **Térkép** kártyája való. A beállításukat az integráció leírása mutatja: [Radar](https://github.com/FabianGabor/ha-idokep-hu#radar-kamera), [Észlelések](https://github.com/FabianGabor/ha-idokep-hu#észlelések-térkép).

## Hibaelhárítás

- **A kártyák nem jelennek meg a kártyaválasztóban, vagy „Custom element doesn't exist” hiba látszik:** töltsd újra az oldalt a gyorsítótár törlésével (Ctrl+F5). Ha nem segít, nézd meg a **Beállítások > Irányítópultok > ⋮ > Erőforrások** oldalon, hogy szerepel-e a `ha-skyscape-cards.js`. A Home Assistant csökkentett módjában az egyéni kártyák nem töltődnek be.
- **„Az Időkép integráció nincs telepítve vagy beállítva”:** telepítsd az [integrációt](https://github.com/FabianGabor/ha-idokep-hu), és vegyél fel benne egy helyszínt.
- **„Ez a kártya csak az Időkép integráció helyszíneivel működik”:** más forrás nem ad ilyen adatokat, lásd a [más időjárás-forrásokat](#más-időjárás-források).
- **„Ez a forrás nem ad óránkénti előrejelzést”:** állítsd a `forecast_type` értékét `daily` vagy `current` módra.
- **„Az entitás nem található”:** a beállított helyszínt törölték vagy átnevezték. A kártya szerkesztőjében válaszd ki újra.
- **„a szenzor hiányzik vagy le van tiltva”:** a kártyának olyan szenzor kellene, amelyet az integráció telepített verziója nem ad, vagy amelyet letiltottál. Hogy melyik kártya mit használ, az [entitások listájában](docs/entitasok.md) látod.
- **Rossz vagy hiányzó érték:** nézd meg magát az entitást. Ha ott is rossz, a hibát az [integrációnál](https://github.com/FabianGabor/ha-idokep-hu/issues) jelezd, ha ott jó, [itt](https://github.com/FabianGabor/ha-skyscape-cards/issues).

## Fejlesztés

A közreműködés lépései a [CONTRIBUTING.md](CONTRIBUTING.md) fájlban vannak.

A kártyák közösségi fejlesztés, nem az Időkép hivatalos termékei. Licenc: [MIT](LICENSE).
