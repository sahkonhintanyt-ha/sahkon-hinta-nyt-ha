# ⚡ Sähkön hinta nyt – Home Assistant

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25203253.svg)](https://doi.org/10.5281/zenodo.25203253)
<img width="1723" height="1043" alt="image" src="https://github.com/user-attachments/assets/042b8517-8d9c-4829-84c0-68a0df02dc35" />

Finnish spot electricity price (pörssisähkö) in Home Assistant: current price,
cheapest hours, tomorrow's prices and ready-made automations.
Install it from the Home Assistant **Marketplace** (search for "Sähkön hinta nyt"; HACS on Home Assistant older than 2026.11) – or use the plain YAML package.
No API key, no registration.

Data: **[Sähkön hinta nyt – sähkönhintanyt.org](https://sähkönhintanyt.org/)**
(ENTSO-E / Nord Pool day-ahead, 15-minute resolution, VAT 25.5 % included).

🇫🇮 [Suomeksi alempana](#suomeksi)

## What you get

| Entity | What it does |
|---|---|
| `sensor.sahkon_hinta_nyt` | Current price in snt/kWh, with today's and tomorrow's prices as attributes |
| `binary_sensor.sahko_halpaa` | `on` during the 4 cheapest hours of the day |

### Which hours are cheap today and tomorrow? (1.5.0)

`binary_sensor.sahko_halpaa` shows the hours it has chosen, for today and – once
tomorrow's prices are published around 14:00 Finnish time – for tomorrow:

| Attribute | Example |
|---|---|
| `today_periods_text` | `01:00–02:00, 03:00–05:00, 05:15–05:45` |
| `tomorrow_periods_text` | `17:00–17:30, 21:00–00:00` (empty until tomorrow's prices are out) |
| `today_periods` / `tomorrow_periods` | the same as a list of `start` / `end` times |
| `today_threshold` / `tomorrow_threshold` | the highest price (snt/kWh) that still counts as cheap |
| `next_cheap_start` | when the next cheap period starts |

The cheap hours are the day's N × 4 cheapest 15-minute prices (N = cheap hours per
day in the integration options), so they can be split into several periods. Check them
in **Developer tools → States**, or show them on a dashboard:

```yaml
type: markdown
content: >
  **Halvimmat tunnit huomenna:**
  {{ state_attr('binary_sensor.sahko_halpaa', 'tomorrow_periods_text') or 'ei vielä julkaistu' }}
```

The price card shows the same list under the chart.

Plus two blueprints:

- **Cheapest hours → turn on device** – water heater, EV charger, floor heating
- **Price alert** – phone notification when the price goes below or above your limit

## Installation

### 1. Add the sensors

#### Option A: Marketplace / HACS (recommended, no YAML)

[![Open your Home Assistant instance and open this repository in the Marketplace (HACS).](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=sahkonhintanyt-ha&repository=sahkon-hinta-nyt-ha&category=integration)

**Home Assistant 2026.11 and newer** – HACS is now built in as the **Marketplace**:

1. Settings → **Marketplace**, search for **Sähkön hinta nyt** and open it (or click the button above – it opens the Marketplace).
2. Click **Install**. The setup opens right away; choose how many cheap hours per day you want (default 4).

If you used HACS before, nothing to do: the update to 2026.11 moves it to the Marketplace and the integration keeps receiving updates (Settings → Updates).

**Older Home Assistant (HACS):**

1. Open HACS, search for **Sähkön hinta nyt** and open it (or click the button above).
2. Click **Download** and restart Home Assistant.
3. Add the integration:

[![Open your Home Assistant instance and start setting up a new integration.](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=sahkon_hinta_nyt)

   or Settings → Devices & services → **Add integration** → "Sähkön hinta nyt".
   Choose how many cheap hours per day you want (default 4). You can change it
   later from the integration's **Configure** button.

   Not showing up in the search? Add it as a custom repository instead
   (Marketplace or HACS): `https://github.com/sahkonhintanyt-ha/sahkon-hinta-nyt-ha`,
   type **Integration**.

#### Option B: YAML package

In `configuration.yaml`, enable packages (if you haven't already):

```yaml
homeassistant:
  packages: !include_dir_named packages
```

Copy [`packages/sahkon_hinta_nyt.yaml`](packages/sahkon_hinta_nyt.yaml) into
your `config/packages/` folder and restart Home Assistant.
Want a different number of cheap hours? Change `hours=4` in the URL.

Use **either** A or B, not both – they create the same entities.

### 2. Import the blueprints

[![Import: cheapest hours](https://my.home-assistant.io/badges/blueprint_import.svg)](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2Fsahkonhintanyt-ha%2Fsahkon-hinta-nyt-ha%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Fsahkon-hinta-nyt%2Fcheap_hours_switch.yaml)
Cheapest hours → turn on device

[![Import: price alert](https://my.home-assistant.io/badges/blueprint_import.svg)](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2Fsahkonhintanyt-ha%2Fsahkon-hinta-nyt-ha%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Fsahkon-hinta-nyt%2Fprice_alert.yaml)
Price alert

### 3. Price card

![Sähkön hinta card](images/card-preview.png)

The integration includes a ready-made dashboard card: current price, price level,
today's and tomorrow's prices as a bar chart (negative prices hang below the zero
line), cheapest 3-hour window, and lowest / average / highest price.

The card is installed together with the integration – there is nothing to copy and
no resource to add. After you add the integration, refresh the browser, then edit a
dashboard → **Add card** → search for **Sähkön hinta**, or use YAML:

```yaml
type: custom:sahkon-hinta-card
entity: sensor.sahkon_hinta_nyt
# optional:
# name: Sähkön hinta nyt
# language: auto           # auto (follows Home Assistant), fi or en
# thresholds: [5, 10, 15]   # cheap / normal / expensive limits in snt/kWh
# show_source: true
# time_zone: Europe/Helsinki # times are shown in Finnish time by default
# show_actions: true        # alert / control / scene buttons
# highlight_entities:       # colour the quarters when these devices were on (today)
#   - switch.boiler
#   - climate.radiator
# highlight_color: "#ffd60a"
```

**Finnish or English (1.4.0+).** The card follows your Home Assistant language:
Finnish when Home Assistant is in Finnish, English otherwise. Set `language: fi` or
`language: en` to choose yourself. Automations and alerts created from the card
use the same language.

**Show when your devices ran (1.3.1+).** List devices under `highlight_entities`
and the card colours today's quarters in which any of them was on, using Home
Assistant's history (the recorder must keep these entities, which it does by
default). Hover a bar to see which device was on. Any state other than `off`,
`idle`, `standby`, `unavailable` or `unknown` counts as on, so switches, lights,
climate (`heat`) and water heaters all work. Change the colour with
`highlight_color` (any CSS colour). The Huomenna tab is not affected.

Right from the card (admin users) you can also:

- **Ilmoitus** – create a price alert (below / above a limit, or when tomorrow's
  prices are published) to your phone or Home Assistant notifications
- **Ohjaus** – run a device or a scene during the cheapest hours, or whenever the
  price is below your limit
- **Scene** – save the current state of chosen devices as a scene

Everything the card creates is a normal Home Assistant automation or scene
(marked with ⚡), so you can edit it later in Settings. The card lists them and
lets you switch them on/off or delete them.

The card comes with the integration (Option A). If you used an older manual copy
of the card, you can remove the old `/local/sahkon-hinta-card.js` resource and file.

### 4. Optional: ApexCharts chart

Needs [apexcharts-card](https://github.com/RomRider/apexcharts-card) from the Marketplace (HACS).

```yaml
type: custom:apexcharts-card
header:
  show: true
  title: Sähkön hinta
graph_span: 2d
span:
  start: day
now:
  show: true
series:
  - entity: sensor.sahkon_hinta_nyt
    type: column
    data_generator: |
      return [...entity.attributes.raw_today, ...entity.attributes.raw_tomorrow]
        .map((p) => [new Date(p.start).getTime(), p.value]);
```

## API

Free, no key, CORS enabled. Base URL: `https://api.sähkönhintanyt.org`

| Endpoint | Returns |
|---|---|
| `/v1/now?zone=FI` | Current price (JSON) |
| `/v1/now.txt?zone=FI` | Current price (plain number) |
| `/v1/is-cheap?zone=FI&hours=4` | Is it cheap now? |
| `/v1/cheapest?zone=FI&hours=3` | Cheapest 3-hour window |
| `/v1/prices?zone=FI&day=today` | Today's 15-minute prices |
| `/v1/ha?zone=FI` | Home Assistant format |

Full documentation: [sähkönhintanyt.org/integraatiot/home-assistant](https://sähkönhintanyt.org/integraatiot/home-assistant/)

If you show the prices publicly, please credit the source with a link to
[sähkönhintanyt.org](https://sähkönhintanyt.org/).

---

## Suomeksi

Pörssisähkön hinta Home Assistantiin: hinta nyt, päivän halvimmat tunnit,
huomisen hinnat ja valmiit automaatiot. Asennus Marketplacesta (HACS) integraationa tai
YAML-pakettina. Ei API-avainta, ei rekisteröitymistä.

1. Home Assistant 2026.11 tai uudempi: Asetukset → **Marketplace**, hae **Sähkön hinta nyt**
   ja valitse **Install** – asetukset avautuvat heti.
   Vanhempi Home Assistant: avaa HACS, hae **Sähkön hinta nyt**, valitse **Download**,
   käynnistä Home Assistant uudelleen ja lisää integraatio: Asetukset → Laitteet ja
   palvelut → Lisää integraatio → Sähkön hinta nyt.
   Vaihtoehtoisesti voit käyttää YAML-pakettia (ks. yllä).
2. Jos integraatio ei löydy hausta, lisää se mukautettuna repositoriona
   (osoite yllä, tyyppi **Integration**).
3. Tuo blueprintit yllä olevilla painikkeilla.
4. Hintakortti asentuu integraation mukana: päivitä selain ja lisää kojelautaan kortti **Sähkön hinta** (`type: custom:sahkon-hinta-card`).

Uudet anturit: `sensor.sahkon_hinta_nyt` ja `binary_sensor.sahko_halpaa`
(päällä vuorokauden neljänä halvimpana tuntina).

Versiosta 1.5.0 alkaen `binary_sensor.sahko_halpaa` näyttää valitut halvat jaksot:
`today_periods_text` (tänään) ja `tomorrow_periods_text` (huomenna, kun hinnat on
julkaistu noin klo 14). Sama lista näkyy hintakortissa kaavion alla.

Tarkempi ohje ja vastaukset yleisiin kysymyksiin:
**[Sähkön hinta nyt – Home Assistant -ohje](https://sähkönhintanyt.org/integraatiot/home-assistant/)**

## Prices on the web / Hinnat verkossa

- [Sähkön hinta tänään](https://sähkönhintanyt.org/sahkon-hinta-tanaan/) – today's prices hour by hour
- [Sähkön hinta huomenna](https://sähkönhintanyt.org/sahkon-hinta-huomenna/) – tomorrow's prices (published around 14:15 Finnish time)
- [Sähkön keskihinta](https://sähkönhintanyt.org/sahkon-keskihinta/) – monthly averages
- [Sähkön siirtohinnat](https://sähkönhintanyt.org/sahkon-siirtohinta/) – network transfer prices
- [Sähköyhtiöt](https://sähkönhintanyt.org/sahkoyhtiot/) – contract and margin comparison

## How to cite

If you use this integration in research or a thesis, please cite it:

> Saleem, W., & Sähkön hinta nyt (sähkönhintanyt.org). (2026). *Sähkön hinta nyt – Finnish spot electricity price integration for Home Assistant* [Computer software]. Zenodo. https://doi.org/10.5281/zenodo.25203253

This DOI always points to the latest version. GitHub's **Cite this repository** button
(right-hand side) also gives the reference in APA and BibTeX.

## License

MIT
