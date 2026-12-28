# Közreműködés

Hibát és ötletet az [issue-k](https://github.com/FabianGabor/ha-idokep-hu-cards/issues) között jelezhetsz.

## Fejlesztés

Node.js 22.8 vagy újabb kell hozzá.

```sh
npm install      # a függőségek és a commitüzenetet ellenőrző Git hook
npm run format   # formázás
npm run check    # formázás ellenőrzése, összeállítás és tesztek
```

- A forrás a `src/` mappában van. A `dist/ha-idokep-hu-cards.js` ebből készül az `npm run build` paranccsal; kézzel ne szerkeszd, de a módosítással együtt commitold.
- Új működéshez teszt is kell, a szélső esetekre is.
- A kinézet változását valódi Home Assistantban is nézd meg: világos és sötét módban, széles és keskeny kártyán. Ehhez másold a `dist/ha-idokep-hu-cards.js` fájlt a konfigurációs könyvtár `www` mappájába, és vedd fel erőforrásnak.
- Ha a kártyák új entitást vagy attribútumot használnak, írd be a [docs/entitasok.md](docs/entitasok.md) fájlba.

## Pull requestek

- A commitok tárgya és a pull request címe a [Conventional Commits](https://www.conventionalcommits.org/) formátumot követi, például `fix: ...` vagy `feat: ...`. A pull request címe és leírása magyar, a commitüzenet angol.
- Ha a változást a felhasználók is észreveszik, a commitüzenet törzsébe kerüljön egy `Changelog: <magyar mondat>` sor. A kiadási jegyzet ezekből készül.
- A pull requestek a `main` ágra mennek, és squash merge-dzsel kerülnek be.

## Kiadás

Kiadás csak a kézzel indított **Kiadás** workflow-val készül. A verzió `ÉÉÉÉ.H.N`, ahogy az integrációnál; a `package.json` verzióját kézzel ne módosítsd.
