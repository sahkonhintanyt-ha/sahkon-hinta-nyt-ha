/*
 * Sähkön hinta -kortti (Finnish spot electricity price card) for Home Assistant
 * Data: https://sähkönhintanyt.org  (ENTSO-E / Nord Pool day-ahead)
 * Ships with the Sähkön hinta nyt integration (sahkon_hinta_nyt) and is loaded automatically.
 * Works with sensor.sahkon_hinta_nyt.
 * License: MIT
 */
const SHN_VERSION = "1.5.0";
const SHN_PREFIX = "shn_";

const LEVELS = [
  { key: "negative", color: "var(--shn-negative)" },
  { key: "cheap", color: "var(--shn-cheap)" },
  { key: "normal", color: "var(--shn-normal)" },
  { key: "expensive", color: "var(--shn-expensive)" },
  { key: "very_expensive", color: "var(--shn-very)" },
];

/* ---------- texts: Finnish and English (1.4.0) ---------- */
const STR = {
  fi: {
    locale: "fi-FI", unit: "snt/kWh", u: "snt",
    lvl_negative: "Negatiivinen", lvl_cheap: "Halpa", lvl_normal: "Normaali", lvl_expensive: "Kallis", lvl_very_expensive: "Erittäin kallis",
    name: "Sähkön hinta nyt", today: "Tänään", tomorrow: "Huomenna", day: "Päivä",
    tomorrow_pending: "Huomisen hinnat julkaistaan yleensä noin klo 14.15 Suomen aikaa.<br>Tarkista hetken kuluttua uudelleen.",
    tomorrow_na: "Huomisen hinnat eivät ole vielä saatavilla.",
    cheapest3: "Halvin 3 h: klo {s}–{e}, keskimäärin <b>{v}</b> snt",
    cheap_list: "Halvimmat {n} h: {p}",
    cheapest: "Halvin hetki: klo {t}, <b>{v}</b> snt",
    slot: "Klo {s}–{e}: <b>{v}</b> snt/kWh", slot_tip: "klo {s}–{e}: {v} snt/kWh",
    chart_label: "Sähkön hinta tunneittain",
    min: "Alin", avg: "Keskihinta", max: "Ylin",
    demo: "Esimerkkidata. Anturia <b>{e}</b> ei löydy – asenna Sähkön hinta nyt -integraatio HACSista.",
    automations: "Automaatiot", alert: "Ilmoitus", control: "Ohjaus", scene: "Scene",
    source: "Lähde: sähkönhintanyt.org",
    on_now: "päällä", legend_on: "Laite päällä", legend_off: "Laite ei ole ollut päällä tänään",
    admin_only: "Automaatioiden ja scenejen luominen vaatii järjestelmänvalvojan oikeudet.",
    notify_when: "Ilmoita, kun", k_below: "hinta laskee alle rajan", k_above: "hinta nousee yli rajan", k_tomorrow: "huomisen hinnat on julkaistu",
    limit: "Raja (snt/kWh)", where: "Minne", to_ha: "Home Assistantin ilmoituksiin",
    no_phone: "Puhelinta ei löytynyt. Asenna Home Assistant -sovellus puhelimeen, niin se näkyy tässä.",
    create_alert: "Luo ilmoitus",
    none: "Ei mitään", what: "Mitä ohjataan", device: "Laite", scene_first: " (luo ensin Scene-välilehdellä)",
    scene_on: "Scene, kun sähkö on halpaa", scene_off: "Scene, kun halpa jakso päättyy",
    when: "Milloin", w_cheapest: "Vuorokauden halvimpina tunteina", w_below: "Kun hinta on alle rajan",
    control_hint: "Laite käynnistyy halvan jakson alussa ja sammuu sen päättyessä.", create_control: "Luo ohjaus",
    scene_hint: "Aseta laitteet ensin haluamaasi tilaan. Scene tallentaa valittujen laitteiden nykyisen tilan.",
    scene_name: "Nimi", scene_ph: "esim. Halpa sähkö", search: "Hae laitetta", devices: "Laitteet", no_devices: "Ei sopivia laitteita.",
    save_scene: "Tallenna scene",
    created_by: "Luotu Sähkön hinta -kortilla (sähkönhintanyt.org)",
    saved: "Tallennettu: {n}", save_failed: "Tallennus epäonnistui: {e}", give_number: "Anna raja numerona.",
    msg_tomorrow: "Huomisen hinnat on julkaistu. Halvin {min} snt, keskihinta {avg} snt/kWh.",
    alias_tomorrow: "⚡ Huomisen sähkön hinnat julkaistu",
    below_w: "alle", above_w: "yli",
    msg_price: "Hinta on nyt {p} snt/kWh ({dir} {l} snt).", alias_price: "⚡ Sähkön hinta {dir} {l} snt", notif_title: "⚡ Sähkön hinta",
    no_sensor: "Anturia {e} ei löydy.", when_cheapest: "halvimpina tunteina", when_below: "kun hinta alle {l} snt",
    pick_device: "Valitse laite.", pick_scene: "Valitse scene.",
    alias_device: "⚡ {d} päälle {w}", alias_scene: "⚡ Scene {s} {w}",
    scene_needs_name: "Anna scenelle nimi.", scene_needs_device: "Valitse vähintään yksi laite.",
    scene_saved: "Scene tallennettu: {n}. Käytä sitä Ohjaus-välilehdellä.",
    list_scenes: "Kortilla luodut scenet", list_autos: "Kortilla luodut automaatiot",
    on: "Päällä", off: "Pois", activate: "Aktivoi", delete: "Poista",
    scene_activated: "Scene aktivoitu.", confirm_delete: "Poistetaanko \"{n}\"?", deleted: "Poistettu.", action_failed: "Toiminto epäonnistui: {e}",
  },
  en: {
    locale: "en-GB", unit: "c/kWh", u: "c",
    lvl_negative: "Negative", lvl_cheap: "Cheap", lvl_normal: "Normal", lvl_expensive: "Expensive", lvl_very_expensive: "Very expensive",
    name: "Electricity price now", today: "Today", tomorrow: "Tomorrow", day: "Day",
    tomorrow_pending: "Tomorrow's prices are usually published around 14:15 Finnish time.<br>Please check again a little later.",
    tomorrow_na: "Tomorrow's prices are not available yet.",
    cheapest3: "Cheapest 3 h: {s}–{e}, average <b>{v}</b> c",
    cheap_list: "Cheapest {n} h: {p}",
    cheapest: "Cheapest moment: {t}, <b>{v}</b> c",
    slot: "{s}–{e}: <b>{v}</b> c/kWh", slot_tip: "{s}–{e}: {v} c/kWh",
    chart_label: "Electricity price by hour",
    min: "Lowest", avg: "Average", max: "Highest",
    demo: "Example data. Sensor <b>{e}</b> was not found – install the Sähkön hinta nyt integration from HACS.",
    automations: "Automations", alert: "Alert", control: "Control", scene: "Scene",
    source: "Source: sähkönhintanyt.org",
    on_now: "on", legend_on: "Device on", legend_off: "Device has not been on today",
    admin_only: "Creating automations and scenes requires administrator rights.",
    notify_when: "Notify me when", k_below: "the price drops below the limit", k_above: "the price rises above the limit", k_tomorrow: "tomorrow's prices are published",
    limit: "Limit (c/kWh)", where: "Send to", to_ha: "Home Assistant notifications",
    no_phone: "No phone found. Install the Home Assistant app on your phone and it will appear here.",
    create_alert: "Create alert",
    none: "Nothing", what: "What to control", device: "Device", scene_first: " (create one on the Scene tab first)",
    scene_on: "Scene when electricity is cheap", scene_off: "Scene when the cheap period ends",
    when: "When", w_cheapest: "During the cheapest hours of the day", w_below: "When the price is below the limit",
    control_hint: "The device turns on when the cheap period starts and off when it ends.", create_control: "Create control",
    scene_hint: "First set your devices the way you want. The scene saves the current state of the chosen devices.",
    scene_name: "Name", scene_ph: "e.g. Cheap electricity", search: "Search devices", devices: "Devices", no_devices: "No suitable devices.",
    save_scene: "Save scene",
    created_by: "Created with the Sähkön hinta card (sähkönhintanyt.org)",
    saved: "Saved: {n}", save_failed: "Saving failed: {e}", give_number: "Enter the limit as a number.",
    msg_tomorrow: "Tomorrow's prices are out. Lowest {min} c, average {avg} c/kWh.",
    alias_tomorrow: "⚡ Tomorrow's electricity prices published",
    below_w: "below", above_w: "above",
    msg_price: "The price is now {p} c/kWh ({dir} {l} c).", alias_price: "⚡ Electricity price {dir} {l} c", notif_title: "⚡ Electricity price",
    no_sensor: "Sensor {e} not found.", when_cheapest: "during the cheapest hours", when_below: "when price below {l} c",
    pick_device: "Choose a device.", pick_scene: "Choose a scene.",
    alias_device: "⚡ {d} on {w}", alias_scene: "⚡ Scene {s} {w}",
    scene_needs_name: "Give the scene a name.", scene_needs_device: "Choose at least one device.",
    scene_saved: "Scene saved: {n}. Use it on the Control tab.",
    list_scenes: "Scenes created with this card", list_autos: "Automations created with this card",
    on: "On", off: "Off", activate: "Activate", delete: "Delete",
    scene_activated: "Scene activated.", confirm_delete: "Delete \"{n}\"?", deleted: "Deleted.", action_failed: "Action failed: {e}",
  },
};

const DEVICE_DOMAINS = ["switch", "light", "input_boolean", "fan", "climate", "water_heater"];
const SCENE_DOMAINS = ["light", "switch", "fan", "climate", "input_boolean", "cover", "media_player"];
// States that mean "not running" for highlight_entities (anything else counts as on).
const OFF_STATES = ["off", "unavailable", "unknown", "none", "", "idle", "standby", "closed", "not_home"];
const HISTORY_REFRESH_MS = 5 * 60 * 1000;

class SahkonHintaCard extends HTMLElement {
  static getStubConfig(hass) {
    let entity = "sensor.sahkon_hinta_nyt";
    if (hass && hass.states && !hass.states[entity]) {
      const found = Object.keys(hass.states).find(
        (e) => e.startsWith("sensor.") && Array.isArray(hass.states[e].attributes.raw_today)
      );
      if (found) entity = found;
    }
    return { entity };
  }

  setConfig(config) {
    this._config = {
      entity: "sensor.sahkon_hinta_nyt",
      cheap_entity: "binary_sensor.sahko_halpaa",
      name: null,
      language: "auto",
      thresholds: [5, 10, 15],
      show_source: true,
      show_actions: true,
      time_zone: "Europe/Helsinki",
      highlight_entities: [],
      highlight_color: "var(--shn-on)",
      ...config,
    };
    // highlight_entities may be one entity id or a list of them.
    if (!this._config.name) this._config.name = null; // default name follows the language
    const he = this._config.highlight_entities;
    this._config.highlight_entities = (Array.isArray(he) ? he : he ? [he] : []).map(String).filter(Boolean);
    this._onIntervals = null;
    this._historyAt = 0;
    this._day = this._day || "today";
    this._hover = null;
    this._panel = this._panel || null; // null | "alert" | "control" | "scene"
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" });
      this.shadowRoot.innerHTML = `${this._style()}<ha-card>
        <div class="pad"><div id="main"></div><div id="panel"></div><div id="foot"></div></div>
      </ha-card>`;
    }
    this._$("#foot").innerHTML = `<div class="toast" hidden role="status"></div>${
      this._config.show_source
        ? `<a class="src" href="https://xn--shknhintanyt-gcb8w.org/" target="_blank" rel="noopener">${this._t("source")}</a>`
        : ""
    }`;
    this._renderMain();
    this._renderPanel();
  }

  set hass(hass) {
    const st = hass.states[this._config.entity];
    const first = !this._hass;
    let changed = first || st !== this._stateObj;
    // A highlighted device switched on/off: redraw so the current quarter follows at once.
    const hl = this._config.highlight_entities;
    if (hl.length) {
      const sig = hl.map((e) => (hass.states[e] ? hass.states[e].state : "")).join("|");
      if (sig !== this._hlSig) {
        if (this._hlSig !== undefined) this._historyAt = 0;
        this._hlSig = sig;
        changed = true;
      }
    }
    this._hass = hass;
    this._stateObj = st;
    const lang = this._lang();
    if (lang !== this._langUsed) {
      this._langUsed = lang;
      changed = true;
      if (!first) this._renderPanel();
      const src = this._$(".src");
      if (src) src.textContent = this._t("source");
    }
    if (hl.length && Date.now() - this._historyAt > HISTORY_REFRESH_MS) this._loadHistory();
    if (changed) this._renderMain();
    if (first) this._renderPanel();
    else this._refreshList();
  }

  connectedCallback() {
    this._tick = setInterval(() => this._renderMain(), 60000);
  }

  disconnectedCallback() {
    clearInterval(this._tick);
  }

  getCardSize() {
    return 6;
  }

  /* ---------- helpers ---------- */

  _$(sel) {
    return this.shadowRoot.querySelector(sel);
  }

  // Language: config "fi"/"en", otherwise Home Assistant's language (Finnish → fi, anything else → en).
  _lang() {
    const c = String((this._config && this._config.language) || "auto").toLowerCase();
    if (c === "fi" || c === "en") return c;
    const h = this._hass;
    const l = String((h && ((h.locale && h.locale.language) || h.language)) || "fi").toLowerCase();
    return l.startsWith("fi") ? "fi" : "en";
  }

  _t(key, vars) {
    const d = STR[this._lang()] || STR.fi;
    let s = d[key] !== undefined ? d[key] : STR.fi[key] !== undefined ? STR.fi[key] : key;
    if (vars) Object.keys(vars).forEach((k) => (s = s.split(`{${k}}`).join(vars[k])));
    return s;
  }

  _title() {
    return this._config.name || this._t("name");
  }

  _tz() {
    // Prices follow the Finnish day, so show Finnish time unless configured otherwise.
    return this._config.time_zone || (this._hass && this._hass.config && this._hass.config.time_zone) || "Europe/Helsinki";
  }

  _num(v) {
    if (v === null || v === undefined || v === "" || isNaN(Number(v))) return "–";
    const n = Number(v);
    const digits = Math.abs(n) < 0.1 && n !== 0 ? 3 : 2;
    return n
      .toLocaleString(this._t("locale"), { minimumFractionDigits: digits, maximumFractionDigits: digits })
      .replace("-", "−");
  }

  _time(iso) {
    return new Date(iso).toLocaleTimeString(this._t("locale"), { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: this._tz() });
  }

  _hour(iso) {
    return new Date(iso).toLocaleTimeString("fi-FI", { hour: "2-digit", timeZone: this._tz() }); // tick labels: always 00/06/12/18
  }

  _level(v) {
    const [a, b, c] = this._config.thresholds;
    if (v < 0) return LEVELS[0];
    if (v < a) return LEVELS[1];
    if (v < b) return LEVELS[2];
    if (v < c) return LEVELS[3];
    return LEVELS[4];
  }

  _esc(s) {
    return String(s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  }

  _name(entityId) {
    const st = this._hass && this._hass.states[entityId];
    return ((st && st.attributes.friendly_name) || entityId).replace(/^⚡\s*/, "");
  }

  _entities(domains) {
    if (!this._hass) return [];
    return Object.keys(this._hass.states)
      .filter((e) => domains.includes(e.split(".")[0]))
      .sort((a, b) => this._name(a).localeCompare(this._name(b), this._lang()));
  }

  _options(ids, selected) {
    return ids
      .map((e) => `<option value="${this._esc(e)}" ${e === selected ? "selected" : ""}>${this._esc(this._name(e))}</option>`)
      .join("");
  }

  _phones() {
    const notify = (this._hass && this._hass.services && this._hass.services.notify) || {};
    return Object.keys(notify)
      .filter((s) => s.startsWith("mobile_app_"))
      .map((s) => ({ id: `notify.${s}`, label: s.replace("mobile_app_", "").replace(/_/g, " ") }));
  }

  _isAdmin() {
    return !!(this._hass && this._hass.user && this._hass.user.is_admin);
  }

  _toast(msg, error = false) {
    const el = this._$(".toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.toggle("error", error);
    el.hidden = false;
    clearTimeout(this._toastT);
    this._toastT = setTimeout(() => (el.hidden = true), 5000);
  }

  /* ---------- device highlight (highlight_entities) ---------- */

  _isOn(state) {
    return !OFF_STATES.includes(String(state === undefined || state === null ? "" : state).toLowerCase());
  }

  // Loads today's on/off history of the highlighted devices from the recorder.
  async _loadHistory() {
    const ids = this._config.highlight_entities;
    const st = this._stateObj;
    const raw = st && st.attributes && Array.isArray(st.attributes.raw_today) ? st.attributes.raw_today : [];
    if (!ids.length || !raw.length || !this._hass || !this._hass.callWS || this._historyBusy) return;
    this._historyBusy = true;
    this._historyAt = Date.now();
    try {
      const res = await this._hass.callWS({
        type: "history/history_during_period",
        start_time: new Date(raw[0].start).toISOString(),
        end_time: new Date().toISOString(),
        entity_ids: ids,
        minimal_response: true,
        no_attributes: true,
        significant_changes_only: false,
      });
      const iv = {};
      ids.forEach((id) => {
        const rows = (res && res[id]) || [];
        const list = [];
        rows.forEach((r, k) => {
          const t = r.lu !== undefined ? r.lu * 1000 : new Date(r.last_changed || r.last_updated).getTime();
          const next = rows[k + 1];
          const tn = next ? (next.lu !== undefined ? next.lu * 1000 : new Date(next.last_changed || next.last_updated).getTime()) : null;
          if (this._isOn(r.s !== undefined ? r.s : r.state)) list.push([t, tn]); // tn null = still on (live)
        });
        iv[id] = list;
      });
      this._onIntervals = iv;
    } catch (err) {
      console.warn("sahkon-hinta-card: history for highlight_entities not available", err);
      this._onIntervals = this._onIntervals || {};
    } finally {
      this._historyBusy = false;
    }
    this._renderMain();
  }

  // Names of highlighted devices that were on at some point during [start, end).
  _onDuring(start, end) {
    const ids = this._config.highlight_entities;
    if (!ids.length) return [];
    const now = Date.now();
    const out = [];
    ids.forEach((id) => {
      let on = false;
      const list = this._onIntervals && this._onIntervals[id];
      if (list) on = list.some(([a, b]) => a < end && (b === null ? now : b) > start);
      // The live state covers the current quarter even before the history refresh.
      const s = this._hass && this._hass.states[id];
      if (!on && s && start <= now && now < end && this._isOn(s.state)) on = true;
      if (on) out.push(this._name(id));
    });
    return out;
  }

  /* ---------- chart ---------- */

  _chart(slots, now) {
    if (!slots || !slots.length) {
      return `<div class="empty">${this._t("tomorrow_pending")}</div>`;
    }
    const W = 300, H = 120, PAD_T = 6, PAD_B = 4;
    const vals = slots.map((s) => Number(s.value));
    const max = Math.max(...vals, 0);
    const min = Math.min(0, ...vals);
    const span = max - min || 1;
    const y = (v) => PAD_T + ((max - v) / span) * (H - PAD_T - PAD_B);
    const zero = y(0);
    const w = W / slots.length;
    const gap = Math.min(2, w * 0.25);

    const hl = this._config.highlight_entities.length > 0 && this._day === "today";
    this._onNames = [];
    let anyOn = false;
    let bars = "";
    slots.forEach((s, i) => {
      const v = Number(s.value);
      const start = new Date(s.start).getTime();
      const end = new Date(s.end).getTime();
      const isNow = now >= start && now < end;
      const isPast = end <= now;
      const top = Math.min(y(v), zero);
      const h = Math.max(1.5, Math.abs(y(v) - zero));
      const on = hl && start <= now ? this._onDuring(start, end) : [];
      this._onNames[i] = on;
      if (on.length) anyOn = true;
      const cls = `${isNow ? "now" : isPast ? "past" : ""}${on.length ? " on" : ""}`;
      const fill = on.length ? this._esc(this._config.highlight_color) : this._level(v).color;
      const tip = `${this._t("slot_tip", { s: this._time(s.start), e: this._time(s.end), v: this._num(v) })}${on.length ? ` · ${this._t("on_now")}: ${this._esc(on.join(", "))}` : ""}`;
      bars += `<rect class="bar ${cls}" data-i="${i}" x="${(i * w + gap / 2).toFixed(2)}" y="${top.toFixed(2)}"
        width="${(w - gap).toFixed(2)}" height="${h.toFixed(2)}" rx="${Math.min(2, (w - gap) / 2).toFixed(2)}"
        style="fill:${fill}"><title>${tip}</title></rect>`;
      if (isNow) {
        const cx = i * w + w / 2;
        bars += `<line class="nowline" x1="${cx}" x2="${cx}" y1="0" y2="${H}"/>`;
      }
    });

    let ticks = "";
    slots.forEach((s, i) => {
      const hh = this._hour(s.start);
      if (new Date(s.start).getUTCMinutes() === 0 && ["00", "06", "12", "18"].includes(hh)) {
        ticks += `<span style="left:${((i * w) / W) * 100}%">${hh}</span>`;
      }
    });

    return `<div class="chart" role="img" aria-label="${this._t("chart_label")}">
        <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">
          <line class="zero" x1="0" x2="${W}" y1="${zero}" y2="${zero}"/>${bars}
        </svg><div class="ticks">${ticks}</div>${hl ? `<div class="legend"><i style="background:${this._esc(this._config.highlight_color)}"></i>${
          anyOn ? this._t("legend_on") : this._t("legend_off")}: ${this._esc(this._config.highlight_entities.map((e) => this._name(e)).join(", "))}</div>` : ""}</div>`;
  }

  /* ---------- example data ---------- */

  _demoState() {
    const now = Date.now();
    const parts = Object.fromEntries(
      new Intl.DateTimeFormat("en-GB", {
        timeZone: this._tz(), hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
      }).formatToParts(new Date(now)).map((p) => [p.type, p.value])
    );
    const midnight = now - ((+parts.hour * 60 + +parts.minute) * 60 + +parts.second) * 1000;
    const curve = [3.1, 2.6, 2.2, 1.9, 2.1, 3.4, 6.8, 11.2, 13.5, 9.8, 7.1, 5.9,
      5.2, 4.8, 5.5, 7.4, 10.9, 16.3, 14.1, 9.6, 7.2, 5.4, 4.3, 3.6];
    const raw_today = curve.map((v, i) => ({
      start: new Date(midnight + i * 3600e3).toISOString(),
      end: new Date(midnight + (i + 1) * 3600e3).toISOString(),
      value: v,
    }));
    const cur = curve[Math.min(23, Math.max(0, +parts.hour))];
    return {
      state: String(cur),
      attributes: {
        raw_today, raw_tomorrow: [], tomorrow_valid: false,
        cheapest_3h_start: raw_today[2].start, cheapest_3h_avg: 2.07,
      },
    };
  }

  /* ---------- main (price) ---------- */

  _renderMain() {
    if (!this.shadowRoot || !this._config || !this._hass) return;
    const main = this._$("#main");
    // Without the sensor (e.g. in the card picker before the integration is installed)
    // show example data, clearly labelled, instead of an empty card.
    const demo = !this._stateObj;
    const st = this._stateObj || this._demoState();

    const a = st.attributes || {};
    const price = Number(st.state);
    const lvl = isNaN(price) ? null : this._level(price);
    const now = Date.now();
    const hasTomorrow = a.tomorrow_valid === true && Array.isArray(a.raw_tomorrow) && a.raw_tomorrow.length;
    const slots = (this._day === "today" ? a.raw_today : a.raw_tomorrow) || [];
    const vals = slots.map((s) => Number(s.value));
    const noData = this._day === "tomorrow" && !hasTomorrow;
    const dayMin = vals.length ? Math.min(...vals) : noData ? null : a.min;
    const dayMax = vals.length ? Math.max(...vals) : noData ? null : a.max;
    const dayAvg = vals.length ? vals.reduce((x, y) => x + y, 0) / vals.length : noData ? null : a.average;
    this._slots = slots;

    let readout = "&nbsp;";
    if (this._day === "tomorrow" && !hasTomorrow) {
      readout = this._t("tomorrow_na");
    } else if (this._day === "today" && a.cheapest_3h_start) {
      const s = new Date(a.cheapest_3h_start);
      const e = new Date(s.getTime() + 3 * 3600 * 1000);
      readout = this._t("cheapest3", { s: this._time(s), e: this._time(e), v: this._num(a.cheapest_3h_avg) });
    } else if (vals.length) {
      const i = vals.indexOf(dayMin);
      readout = this._t("cheapest", { t: this._time(slots[i].start), v: this._num(dayMin) });
    }
    this._defaultReadout = readout;

    // The hours binary_sensor.sahko_halpaa picks for the shown day (integration 1.5.0+).
    const ch = this._hass.states[this._config.cheap_entity];
    const cha = (ch && ch.attributes) || {};
    const chList = this._day === "today" ? cha.today_periods : cha.tomorrow_periods;
    const chText = Array.isArray(chList) && chList.length
      ? chList.map((x) => `${this._time(x.start)}–${this._time(x.end)}`).join(", ")
      : this._day === "today" ? cha.today_periods_text : cha.tomorrow_periods_text;
    const cheapLine = !demo && chText && !noData
      ? `<div class="cheaplist">${this._t("cheap_list", { n: this._esc(String(cha.cheap_hours ?? "")), p: this._esc(chText) })}</div>`
      : "";

    const p = this._panel;
    main.innerHTML = `
      <div class="head">
        <div class="title">${this._esc(this._title())}</div>
        <div class="tabs" role="tablist" aria-label="${this._t("day")}">
          <button role="tab" data-day="today" aria-selected="${this._day === "today"}">${this._t("today")}</button>
          <button role="tab" data-day="tomorrow" aria-selected="${this._day === "tomorrow"}"
            class="${hasTomorrow ? "" : "pending"}">${this._t("tomorrow")}</button>
        </div>
      </div>
      <div class="now">
        <span class="price" style="--c:${lvl ? lvl.color : "var(--primary-text-color)"}">${this._num(price)}</span>
        <span class="unit">${this._t("unit")}</span>
        ${lvl ? `<span class="level" style="--c:${lvl.color}">${this._t("lvl_" + lvl.key)}</span>` : ""}
      </div>
      <div class="readout">${readout}</div>
      ${cheapLine}
      ${this._chart(slots, now)}
      <div class="stats">
        <div><span>${this._t("min")}</span><b>${this._num(dayMin)}</b></div>
        <div><span>${this._t("avg")}</span><b>${this._num(dayAvg)}</b></div>
        <div><span>${this._t("max")}</span><b>${this._num(dayMax)}</b></div>
      </div>
      ${demo ? `<p class="demo">${this._t("demo", { e: this._esc(this._config.entity) })}</p>` : ""}
      ${this._config.show_actions && !demo ? `
      <div class="actions" role="tablist" aria-label="${this._t("automations")}">
        <button data-panel="alert" aria-expanded="${p === "alert"}"><ha-icon icon="mdi:bell-outline"></ha-icon>${this._t("alert")}</button>
        <button data-panel="control" aria-expanded="${p === "control"}"><ha-icon icon="mdi:power-plug-outline"></ha-icon>${this._t("control")}</button>
        <button data-panel="scene" aria-expanded="${p === "scene"}"><ha-icon icon="mdi:palette-outline"></ha-icon>${this._t("scene")}</button>
      </div>` : ""}`;

    main.querySelectorAll(".tabs button").forEach((b) =>
      b.addEventListener("click", () => {
        this._day = b.dataset.day;
        this._renderMain();
      })
    );
    main.querySelectorAll(".actions button").forEach((b) =>
      b.addEventListener("click", () => {
        this._panel = this._panel === b.dataset.panel ? null : b.dataset.panel;
        this._renderMain();
        this._renderPanel();
      })
    );

    const svg = main.querySelector("svg");
    if (svg) {
      svg.addEventListener("pointermove", (e) => {
        const r = svg.getBoundingClientRect();
        const i = Math.floor(((e.clientX - r.left) / r.width) * this._slots.length);
        if (i < 0 || i >= this._slots.length || i === this._hover) return;
        this._hover = i;
        const s = this._slots[i];
        const on = (this._onNames && this._onNames[i]) || [];
        main.querySelector(".readout").innerHTML =
          `${this._t("slot", { s: this._time(s.start), e: this._time(s.end), v: this._num(s.value) })}${
            on.length ? ` · ${this._t("on_now")}: ${this._esc(on.join(", "))}` : ""}`;
        main.querySelectorAll(".bar").forEach((bar) => bar.classList.toggle("hover", Number(bar.dataset.i) === i));
      });
      svg.addEventListener("pointerleave", () => {
        this._hover = null;
        main.querySelector(".readout").innerHTML = this._defaultReadout;
        main.querySelectorAll(".bar.hover").forEach((bar) => bar.classList.remove("hover"));
      });
    }
  }

  /* ---------- panel (forms) ---------- */

  _renderPanel() {
    const panel = this._$("#panel");
    if (!panel || !this._hass) return;
    if (!this._panel) {
      panel.innerHTML = "";
      return;
    }
    if (!this._isAdmin()) {
      panel.innerHTML = `<div class="panel"><p class="muted">${this._t("admin_only")}</p></div>`;
      return;
    }
    const body = { alert: this._alertForm(), control: this._controlForm(), scene: this._sceneForm() }[this._panel];
    panel.innerHTML = `<div class="panel">${body}<div class="list"></div></div>`;
    this._bindPanel();
    this._refreshList(true);
  }

  _alertForm() {
    const phones = this._phones();
    const phoneOpts = phones.map((p) => `<option value="${p.id}">${this._esc(p.label)}</option>`).join("");
    return `
      <form id="f-alert">
        <label>${this._t("notify_when")}
          <select name="kind">
            <option value="below">${this._t("k_below")}</option>
            <option value="above">${this._t("k_above")}</option>
            <option value="tomorrow">${this._t("k_tomorrow")}</option>
          </select>
        </label>
        <label class="limit">${this._t("limit")}
          <input name="limit" type="text" value="3" inputmode="decimal" autocomplete="off">
        </label>
        <label>${this._t("where")}
          <select name="target">
            ${phoneOpts}
            <option value="persistent">${this._t("to_ha")}</option>
          </select>
        </label>
        ${phones.length ? "" : `<p class="hint">${this._t("no_phone")}</p>`}
        <button class="primary" type="submit">${this._t("create_alert")}</button>
      </form>`;
  }

  _controlForm() {
    const devices = this._entities(DEVICE_DOMAINS);
    const scenes = this._entities(["scene"]);
    const sceneOpts = `<option value="">${this._t("none")}</option>${this._options(scenes)}`;
    return `
      <form id="f-control">
        <label>${this._t("what")}
          <select name="type">
            <option value="device">${this._t("device")}</option>
            <option value="scene" ${scenes.length ? "" : "disabled"}>${this._t("scene")}${scenes.length ? "" : this._t("scene_first")}</option>
          </select>
        </label>
        <label class="t-device">${this._t("device")}
          <select name="device">${this._options(devices)}</select>
        </label>
        <label class="t-scene" hidden>${this._t("scene_on")}
          <select name="scene_on">${this._options(scenes)}</select>
        </label>
        <label class="t-scene" hidden>${this._t("scene_off")}
          <select name="scene_off">${sceneOpts}</select>
        </label>
        <label>${this._t("when")}
          <select name="when">
            <option value="cheapest">${this._t("w_cheapest")}</option>
            <option value="below">${this._t("w_below")}</option>
          </select>
        </label>
        <label class="limit" hidden>${this._t("limit")}
          <input name="limit" type="text" value="5" inputmode="decimal" autocomplete="off">
        </label>
        <p class="hint t-device">${this._t("control_hint")}</p>
        <button class="primary" type="submit">${this._t("create_control")}</button>
      </form>`;
  }

  _sceneForm() {
    const ents = this._entities(SCENE_DOMAINS);
    const rows = ents
      .map(
        (e) => `<label class="check"><input type="checkbox" name="ent" value="${this._esc(e)}">
          <span>${this._esc(this._name(e))}</span><em>${this._esc(this._hass.states[e].state)}</em></label>`
      )
      .join("");
    return `
      <form id="f-scene">
        <p class="hint">${this._t("scene_hint")}</p>
        <label>${this._t("scene_name")}
          <input name="name" type="text" placeholder="${this._t("scene_ph")}" required maxlength="60">
        </label>
        <input class="filter" type="search" placeholder="${this._t("search")}" aria-label="${this._t("search")}" autocomplete="off">
        <div class="checks" role="group" aria-label="${this._t("devices")}">${rows || `<p class="muted">${this._t("no_devices")}</p>`}</div>
        <button class="primary" type="submit">${this._t("save_scene")}</button>
      </form>`;
  }

  _bindPanel() {
    const fa = this._$("#f-alert");
    if (fa) {
      const sync = () => (fa.querySelector(".limit").hidden = fa.elements["kind"].value === "tomorrow");
      fa.elements["kind"].addEventListener("change", sync);
      sync();
      fa.addEventListener("submit", (e) => {
        e.preventDefault();
        this._createAlert(fa);
      });
    }
    const fc = this._$("#f-control");
    if (fc) {
      const sync = () => {
        const scene = fc.elements["type"].value === "scene";
        fc.querySelectorAll(".t-scene").forEach((el) => (el.hidden = !scene));
        fc.querySelectorAll(".t-device").forEach((el) => (el.hidden = scene));
        fc.querySelector(".limit").hidden = fc.elements["when"].value !== "below";
      };
      fc.elements["type"].addEventListener("change", sync);
      fc.elements["when"].addEventListener("change", sync);
      sync();
      fc.addEventListener("submit", (e) => {
        e.preventDefault();
        this._createControl(fc);
      });
    }
    const fs = this._$("#f-scene");
    if (fs) {
      fs.querySelector(".filter").addEventListener("input", (e) => {
        const q = e.target.value.toLowerCase();
        fs.querySelectorAll(".check").forEach((row) => {
          row.hidden = q && !row.textContent.toLowerCase().includes(q) && !row.querySelector("input").value.includes(q);
        });
      });
      fs.addEventListener("submit", (e) => {
        e.preventDefault();
        this._createScene(fs);
      });
    }
  }

  /* ---------- builders ---------- */

  async _saveAutomation(config) {
    const id = `${SHN_PREFIX}${Date.now()}${Math.floor(Math.random() * 1000)}`;
    try {
      await this._hass.callApi("POST", `config/automation/config/${id}`, {
        id,
        description: this._t("created_by"),
        mode: "single",
        ...config,
      });
      this._toast(this._t("saved", { n: config.alias }));
      setTimeout(() => this._refreshList(true), 1500);
    } catch (err) {
      this._toast(this._t("save_failed", { e: (err && err.body && err.body.message) || err.message || err }), true);
    }
  }

  _createAlert(f) {
    const price = this._config.entity;
    const kind = f.elements["kind"].value;
    const limit = Number(String(f.elements["limit"].value).replace(",", "."));
    if (kind !== "tomorrow" && isNaN(limit)) return this._toast(this._t("give_number"), true);

    let trigger, message, alias;
    const limitTxt = this._num(limit);
    if (kind === "tomorrow") {
      trigger = { trigger: "state", entity_id: price, attribute: "tomorrow_valid", to: true };
      message = this._t("msg_tomorrow", {
        min: "{{ state_attr('" + price + "','raw_tomorrow') | map(attribute='value') | min | round(2) }}",
        avg: "{{ state_attr('" + price + "','raw_tomorrow') | map(attribute='value') | average | round(2) }}",
      });
      alias = this._t("alias_tomorrow");
    } else {
      trigger = { trigger: "numeric_state", entity_id: price, [kind]: limit };
      const dir = this._t(kind === "below" ? "below_w" : "above_w");
      message = this._t("msg_price", { p: `{{ states('${price}') }}`, dir, l: limitTxt });
      alias = this._t("alias_price", { dir, l: limitTxt });
    }

    const target = f.elements["target"].value;
    const action =
      target === "persistent"
        ? { action: "persistent_notification.create", data: { title: this._t("notif_title"), message } }
        : { action: target, data: { title: this._t("notif_title"), message } };
    alias += target === "persistent" ? " → Home Assistant" : ` → ${target.replace("notify.mobile_app_", "").replace(/_/g, " ")}`;

    this._saveAutomation({ alias, triggers: [trigger], conditions: [], actions: [action] });
  }

  _createControl(f) {
    const type = f.elements["type"].value;
    const when = f.elements["when"].value;
    const limit = Number(String(f.elements["limit"].value).replace(",", "."));
    if (when === "below" && isNaN(limit)) return this._toast(this._t("give_number"), true);

    let triggers;
    let whenTxt;
    let syncOn;
    let syncOff;
    if (when === "cheapest") {
      const cheap = this._config.cheap_entity;
      if (!this._hass.states[cheap]) return this._toast(this._t("no_sensor", { e: cheap }), true);
      triggers = [
        { trigger: "state", entity_id: cheap, to: "on", id: "on" },
        { trigger: "state", entity_id: cheap, to: "off", id: "off" },
      ];
      syncOn = { condition: "state", entity_id: cheap, state: "on" };
      syncOff = { condition: "state", entity_id: cheap, state: "off" };
      whenTxt = this._t("when_cheapest");
    } else {
      triggers = [
        { trigger: "numeric_state", entity_id: this._config.entity, below: limit, id: "on" },
        { trigger: "numeric_state", entity_id: this._config.entity, above: limit, id: "off" },
      ];
      syncOn = { condition: "numeric_state", entity_id: this._config.entity, below: limit };
      syncOff = { condition: "numeric_state", entity_id: this._config.entity, above: limit };
      whenTxt = this._t("when_below", { l: this._num(limit) });
    }

    let onAct, offAct, alias;
    if (type === "device") {
      const dev = f.elements["device"].value;
      if (!dev) return this._toast(this._t("pick_device"), true);
      onAct = [{ action: "homeassistant.turn_on", target: { entity_id: dev } }];
      offAct = [{ action: "homeassistant.turn_off", target: { entity_id: dev } }];
      alias = this._t("alias_device", { d: this._name(dev), w: whenTxt });
    } else {
      const sOn = f.elements["scene_on"].value;
      const sOff = f.elements["scene_off"].value;
      if (!sOn) return this._toast(this._t("pick_scene"), true);
      onAct = [{ action: "scene.turn_on", target: { entity_id: sOn } }];
      offAct = sOff ? [{ action: "scene.turn_on", target: { entity_id: sOff } }] : [];
      alias = this._t("alias_scene", { s: this._name(sOn), w: whenTxt });
    }

    // Also set the right state when Home Assistant starts and when automations are
    // saved or reloaded, so a limit that is already crossed takes effect at once (#2).
    // Scenes are only re-applied at start, so editing other automations never resets them.
    triggers.push({ trigger: "homeassistant", event: "start", id: "sync" });
    if (type === "device") triggers.push({ trigger: "event", event_type: "automation_reloaded", id: "sync" });
    const cond = (id, sync) => ({
      condition: "or",
      conditions: [
        { condition: "trigger", id },
        { condition: "and", conditions: [{ condition: "trigger", id: "sync" }, sync] },
      ],
    });
    const choose = [{ conditions: [cond("on", syncOn)], sequence: onAct }];
    if (offAct.length) choose.push({ conditions: [cond("off", syncOff)], sequence: offAct });

    this._saveAutomation({ alias, mode: "restart", triggers, conditions: [], actions: [{ choose }] });
  }

  async _createScene(f) {
    const name = f.elements["name"].value.trim();
    const picked = [...f.querySelectorAll("input[name=ent]:checked")].map((i) => i.value);
    if (!name) return this._toast(this._t("scene_needs_name"), true);
    if (!picked.length) return this._toast(this._t("scene_needs_device"), true);

    const keep = {
      light: ["brightness", "color_temp_kelvin", "rgb_color"],
      climate: ["temperature", "hvac_mode"],
      fan: ["percentage"],
      cover: ["current_position"],
      media_player: ["volume_level"],
    };
    const entities = {};
    picked.forEach((e) => {
      const st = this._hass.states[e];
      const conf = { state: st.state };
      (keep[e.split(".")[0]] || []).forEach((k) => {
        if (st.attributes[k] !== undefined && st.attributes[k] !== null) conf[k] = st.attributes[k];
      });
      if (e.startsWith("cover.") && conf.current_position !== undefined) {
        conf.position = conf.current_position;
        delete conf.current_position;
      }
      entities[e] = conf;
    });

    const id = `${SHN_PREFIX}${Date.now()}${Math.floor(Math.random() * 1000)}`;
    try {
      await this._hass.callApi("POST", `config/scene/config/${id}`, { id, name: `⚡ ${name}`, entities });
      this._toast(this._t("scene_saved", { n: name }));
      f.reset();
      setTimeout(() => this._refreshList(true), 1500);
    } catch (err) {
      this._toast(this._t("save_failed", { e: (err && err.body && err.body.message) || err.message || err }), true);
    }
  }

  /* ---------- list of things this card created ---------- */

  _refreshList(force = false) {
    const list = this._$("#panel .list");
    if (!list || !this._hass) return;
    const domain = this._panel === "scene" ? "scene" : "automation";
    const mine = Object.values(this._hass.states).filter(
      (s) => s.entity_id.startsWith(`${domain}.`) && String(s.attributes.id || "").startsWith(SHN_PREFIX)
    );
    const sig = mine.map((s) => `${s.entity_id}:${s.state}`).join("|");
    if (!force && sig === this._listSig) return;
    this._listSig = sig;

    if (!mine.length) {
      list.innerHTML = "";
      return;
    }
    list.innerHTML = `<div class="list-title">${domain === "scene" ? this._t("list_scenes") : this._t("list_autos")}</div>
      ${mine
        .map((s) => {
          const on = s.state === "on";
          const toggle =
            domain === "automation"
              ? `<button class="mini" data-act="toggle" data-e="${s.entity_id}" aria-pressed="${on}">${on ? this._t("on") : this._t("off")}</button>`
              : `<button class="mini" data-act="run" data-e="${s.entity_id}">${this._t("activate")}</button>`;
          return `<div class="row"><span>${this._esc(s.attributes.friendly_name || s.entity_id)}</span>
            ${toggle}<button class="mini danger" data-act="delete" data-e="${s.entity_id}"
            data-id="${this._esc(s.attributes.id)}" aria-label="${this._t("delete")}">${this._t("delete")}</button></div>`;
        })
        .join("")}`;

    list.querySelectorAll("button").forEach((b) =>
      b.addEventListener("click", async () => {
        const e = b.dataset.e;
        const dom = e.split(".")[0];
        try {
          if (b.dataset.act === "toggle") {
            await this._hass.callService("automation", b.getAttribute("aria-pressed") === "true" ? "turn_off" : "turn_on", { entity_id: e });
          } else if (b.dataset.act === "run") {
            await this._hass.callService("scene", "turn_on", { entity_id: e });
            this._toast(this._t("scene_activated"));
          } else if (b.dataset.act === "delete") {
            if (!confirm(this._t("confirm_delete", { n: this._name(e) }))) return;
            await this._hass.callApi("DELETE", `config/${dom}/config/${b.dataset.id}`);
            this._toast(this._t("deleted"));
            setTimeout(() => this._refreshList(true), 1500);
          }
        } catch (err) {
          this._toast(this._t("action_failed", { e: (err && err.body && err.body.message) || err.message || err }), true);
        }
      })
    );
  }

  /* ---------- styles ---------- */

  _style() {
    return `<style>
      :host {
        --shn-negative: #5aa7e0;
        --shn-cheap: #5fbf9f;
        --shn-normal: #c8b45a;
        --shn-expensive: #e29654;
        --shn-very: #e0607a;
        --shn-on: #ffd60a;
        --shn-line: var(--divider-color, rgba(127,127,127,.3));
      }
      ha-card { overflow: hidden; }
      .pad { padding: 16px 18px 12px; }
      .head { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
      .title { font-size: 1rem; font-weight: 500; color: var(--primary-text-color); }
      button { font: inherit; }
      button:focus-visible, select:focus-visible, input:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
      .tabs { display: inline-flex; border: 1px solid var(--shn-line); border-radius: 999px; padding: 2px; }
      .tabs button { font-size: .8rem; border: 0; background: none; cursor: pointer; color: var(--secondary-text-color); padding: 4px 12px; border-radius: 999px; }
      .tabs button[aria-selected="true"] { background: var(--primary-color); color: var(--text-primary-color, #fff); }
      .tabs button.pending:not([aria-selected="true"]) { opacity: .55; }
      .now { display: flex; align-items: baseline; flex-wrap: wrap; gap: 6px 10px; margin: 14px 0 2px; }
      .price { color: color-mix(in srgb, var(--c) 78%, var(--primary-text-color)); font-size: 3rem; font-weight: 300; line-height: 1; font-variant-numeric: tabular-nums; letter-spacing: -.02em; }
      .unit { color: var(--secondary-text-color); font-size: .95rem; }
      .level { font-size: .8rem; padding: 2px 10px; border-radius: 999px; align-self: center; color: color-mix(in srgb, var(--c) 78%, var(--primary-text-color)); border: 1px solid var(--c); }
      .cheaplist { margin: -4px 0 8px; font-size: .85rem; color: var(--secondary-text-color); font-variant-numeric: tabular-nums; }
      .readout { min-height: 1.4em; margin: 10px 0 8px; font-size: .9rem; color: var(--secondary-text-color); font-variant-numeric: tabular-nums; }
      .readout b { color: var(--primary-text-color); font-weight: 500; }
      .chart { position: relative; }
      svg { display: block; width: 100%; height: 120px; touch-action: pan-y; }
      .bar { transition: opacity .15s; }
      .bar.past { opacity: .3; }
      .bar.on.past { opacity: .85; }
      .legend { display: flex; align-items: center; gap: 6px; margin-top: 6px; font-size: .75rem; color: var(--secondary-text-color); }
      .legend i { width: 10px; height: 10px; border-radius: 2px; flex: none; }
      .bar.hover { opacity: 1; filter: brightness(1.25); }
      .zero { stroke: var(--shn-line); stroke-width: 1; vector-effect: non-scaling-stroke; }
      .nowline { stroke: var(--primary-text-color); stroke-width: 1; stroke-dasharray: 2 3; opacity: .6; vector-effect: non-scaling-stroke; }
      .ticks { position: relative; height: 16px; margin-top: 4px; font-size: .72rem; color: var(--secondary-text-color); }
      .ticks span { position: absolute; transform: translateX(-2px); }
      .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 12px; padding-top: 10px; border-top: 1px solid var(--shn-line); }
      .stats div { display: flex; flex-direction: column; gap: 2px; }
      .stats span { font-size: .75rem; color: var(--secondary-text-color); }
      .stats b { font-weight: 400; font-size: 1.05rem; font-variant-numeric: tabular-nums; color: var(--primary-text-color); }
      .empty { height: 120px; display: grid; place-items: center; text-align: center; color: var(--secondary-text-color); font-size: .9rem; border: 1px dashed var(--shn-line); border-radius: 8px; }

      .actions { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 14px; }
      .actions button {
        display: flex; align-items: center; justify-content: center; gap: 6px; cursor: pointer;
        background: none; border: 1px solid var(--shn-line); border-radius: 10px; padding: 8px 6px;
        color: var(--primary-text-color); font-size: .85rem;
      }
      .actions button[aria-expanded="true"] { border-color: var(--primary-color); color: var(--primary-color); }
      .actions ha-icon { --mdc-icon-size: 18px; }

      .panel { margin-top: 10px; padding: 14px; border-radius: 10px; background: color-mix(in srgb, var(--primary-text-color) 4%, transparent); }
      form { display: flex; flex-direction: column; gap: 12px; }
      label { display: flex; flex-direction: column; gap: 4px; font-size: .8rem; color: var(--secondary-text-color); }
      label[hidden], p[hidden] { display: none; }
      select, input[type=text], input[type=search] {
        font: inherit; font-size: .95rem; color: var(--primary-text-color); background: var(--card-background-color, transparent);
        border: 1px solid var(--shn-line); border-radius: 8px; padding: 8px 10px; min-width: 0;
      }
      .hint { margin: 0; font-size: .8rem; color: var(--secondary-text-color); }
      .primary { align-self: flex-start; cursor: pointer; border: 0; border-radius: 8px; padding: 9px 16px; background: var(--primary-color); color: var(--text-primary-color, #fff); font-size: .9rem; }
      .checks { max-height: 220px; overflow: auto; border: 1px solid var(--shn-line); border-radius: 8px; padding: 4px 0; }
      .check[hidden] { display: none; }
      .check { flex-direction: row; align-items: center; gap: 10px; padding: 6px 10px; font-size: .9rem; color: var(--primary-text-color); cursor: pointer; }
      .check span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .check em { font-style: normal; font-size: .75rem; color: var(--secondary-text-color); }
      .list:empty { display: none; }
      .list { margin-top: 14px; padding-top: 10px; border-top: 1px solid var(--shn-line); }
      .list-title { font-size: .8rem; color: var(--secondary-text-color); margin-bottom: 6px; }
      .row { display: flex; align-items: center; gap: 8px; padding: 6px 0; font-size: .88rem; color: var(--primary-text-color); }
      .row span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .mini { cursor: pointer; border: 1px solid var(--shn-line); background: none; color: var(--primary-text-color); border-radius: 6px; padding: 3px 9px; font-size: .78rem; }
      .mini[aria-pressed="true"] { border-color: var(--shn-cheap); color: var(--shn-cheap); }
      .mini.danger { color: var(--error-color, #db4437); }

      .toast { margin-top: 10px; padding: 8px 10px; border-radius: 8px; font-size: .85rem; border: 1px solid var(--shn-cheap); color: var(--primary-text-color); }
      .toast.error { border-color: var(--error-color, #db4437); }
      .toast[hidden] { display: none; }
      .src { display: block; margin-top: 10px; text-align: right; font-size: .7rem; color: var(--secondary-text-color); text-decoration: none; }
      .src:hover { text-decoration: underline; }
      .muted { color: var(--secondary-text-color); font-size: .9rem; }
      .demo { margin: 12px 0 0; padding: 8px 10px; border-radius: 8px; font-size: .8rem; color: var(--secondary-text-color);
        border: 1px dashed var(--shn-line); }
      @media (prefers-reduced-motion: reduce) { .bar { transition: none; } }
    </style>`;
  }
}

if (!customElements.get("sahkon-hinta-card")) {
  customElements.define("sahkon-hinta-card", SahkonHintaCard);
} else {
  // An older stand-alone copy of the card was loaded first and is the one being used.
  console.warn(
    `sahkon-hinta-card ${SHN_VERSION}: an older copy of the card is also loaded and is used instead. ` +
      "Remove the old 'sahkon-hinta-card' from the Marketplace/HACS or from Settings → Dashboards → Resources, then refresh."
  );
}
window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === "sahkon-hinta-card")) window.customCards.push({
  type: "sahkon-hinta-card",
  name: "Sähkön hinta",
  preview: true,
  description: "Finnish spot electricity price now, today and tomorrow, with price alerts and controls · Pörssisähkön hinta nyt, tänään ja huomenna (sähkönhintanyt.org)",
  documentationURL: "https://github.com/sahkonhintanyt-ha/sahkon-hinta-nyt-ha#3-price-card",
});
console.info(`%c SAHKON-HINTA-CARD %c ${SHN_VERSION} `, "background:#5fbf9f;color:#000", "background:#333;color:#fff");
