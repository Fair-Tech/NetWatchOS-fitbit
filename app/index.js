import clock from "clock";
import { battery } from "power";
import * as document from "document";
import { HeartRateSensor } from "heart-rate";
import { BodyPresenceSensor } from "body-presence";
import { display } from "display";
import { today, goals } from "user-activity";
import * as messaging from "messaging";
import { preferences, units } from "user-settings";
import * as fs from "fs";
import { FitFont } from './fitfont.js';
import { inbox } from "file-transfer";

// --- Elements ---
const tapTargetBottom = document.getElementById("tap-target-bottom");
const timeGroup = document.getElementById("time-group");
const expandedGroup = document.getElementById("expanded-group");
const statsBar = document.getElementById("stats-bar");
const diagnosticText = document.getElementById("diagnosticText");
const diagnosticText2 = document.getElementById("diagnosticText2");
const diagnosticText3 = document.getElementById("diagnosticText3");

const brailleSpinner = new FitFont({
  id: 'brailleSpinner',
  font: 'Segoe_UI_Symbol_8_28',
  halign: 'start',
  sec_class: 'primary'
});

// Time Elements
const digitalTime = new FitFont({
  id: 'digitalTime',
  font: 'Rajdhani_Medium_80',
  halign: 'middle',
  sec_class: 'time'
});
// const digitalSeconds = document.getElementById("digitalSeconds");
const digitalSeconds = new FitFont({
  id: 'digitalSeconds',
  font: 'Rajdhani_Bold_28',
  halign: 'start',
  sec_class: 'time-seconds'
});
// const dateText = document.getElementById("dateText");
const dateText = new FitFont({
  id: 'dateText',
  font: 'Rajdhani_Medium_28',
  halign: 'middle',
  sec_class: 'secondary'
});


// Stat Elements
const streetCredFill = document.getElementById("streetCredFill");
const stepsVal = document.getElementById("stepsVal");
const stepsPct = document.getElementById("stepsPct");
const calsVal = document.getElementById("calsVal");
const calsPct = document.getElementById("calsPct");
const floorsVal = document.getElementById("floorsVal");
const floorsPct = document.getElementById("floorsPct");
const heartRateVal = document.getElementById("heartRateVal");
const bodyPresenceIndicator = document.getElementById("bodyPresenceIndicator");

const dynamicLogos = {
  arasaka: document.getElementById("logo-arasaka"),
  kiroshi: document.getElementById("logo-kiroshi"),
  cyberdeck: document.getElementById("logo-cyberdeck"),
  delamain: document.getElementById("logo-delamain"),
  militech: document.getElementById("logo-militech"),
  trauma: document.getElementById("logo-trauma"),
  netwatch: document.getElementById("logo-netwatch")
};
const batteryFill = document.getElementById("batteryFill");

// Weather Elements
const weatherTemp = new FitFont({
  id: 'weatherTemp',
  font: 'Rajdhani_Regular_28',
  halign: 'end',
  sec_class: 'primary'
});
const weatherIcon = document.getElementById("weatherIcon");
const weatherGroup = document.getElementById("weather-group");
weatherTemp.text = "--";

// Background
const background = document.getElementById("background");

// --- State ---
let isExpanded = false;
let animationFrameId = null;

// The target Y translations for groups
let uiProgress = 0; // 0 = Corresponds to collapsed, 1 = Corresponds to expanded
const TARGET_PROGRESS = { COLLAPSED: 0, EXPANDED: 1 };

// --- Helper Functions ---
function zeroPad(i) {
  if (i < 10) return "0" + i;
  return i;
}

function updateActivity() {
  if (display.on) {
    const steps = (today.local.steps || 0);
    const cals = (today.local.calories || 0);
    const flrs = (today.local.elevationGain || 0);

    stepsVal.text = steps.toString();
    calsVal.text = cals.toString();
    floorsVal.text = flrs.toString();

    // Percentages
    const stepGoal = (goals.steps || 10000);
    const calGoal = (goals.calories || 2500);
    const flrGoal = (goals.elevationGain || 10);

    const sPct = Math.min(Math.floor((steps / stepGoal) * 100), 100);
    stepsPct.text = `${sPct}%`;
    calsPct.text = `${Math.min(Math.floor((cals / calGoal) * 100), 100)}%`;
    floorsPct.text = `${Math.min(Math.floor((flrs / flrGoal) * 100), 100)}%`;

    // Update Street Cred Bar based on Steps %
    // width needs to be an integer representing pixels. The original width is 60% of the screen.
    // Let's assume a 336 screen. 60% is 201px. 
    streetCredFill.width = Math.max(2, Math.floor(sPct / 100 * 266));
  }
}

// --- Scrolling Diagnostic Text & Spinner ---
const DIAG_MESSAGE = "READ DIAGNOSTIC DATA                    SYSTEM NOMINAL                          NETWORK SECURE                          SENSORS ONLINE                          REFRESH_RATE: 1000ms                    ";
const BRAILLE_CHARS = ["⣼", "⣹", "⢻", "⠿", "⡟", "⣏", "⣧", "⣶"];
let diagIndex = 0;
let brailleIndex = 0;
let diagInterval = null;
let brailleInterval = null;

function updateDiagnosticText() {
  const getLine = (offset) => {
    let index = (diagIndex + offset) % DIAG_MESSAGE.length;
    let textOut = DIAG_MESSAGE.substring(index, index + 40);
    if (textOut.length < 40) {
      textOut += DIAG_MESSAGE.substring(0, 40 - textOut.length);
    }
    return textOut;
  };

  diagnosticText.text = getLine(0);
  diagnosticText2.text = getLine(40);
  diagnosticText3.text = getLine(80);

  diagIndex = (diagIndex + 40) % DIAG_MESSAGE.length;
}

function updateSpinner() {
  brailleIndex = (brailleIndex + 1) % BRAILLE_CHARS.length;
  if (brailleSpinner) brailleSpinner.text = BRAILLE_CHARS[brailleIndex];
}

// --- Battery ---
function setBatteryLevel() {
  let batLevel = Math.floor(battery.chargeLevel); // 0 to 100
  batteryFill.width = Math.floor((batLevel / 100) * 22);
}

// --- Clock ---
clock.granularity = "seconds";
clock.ontick = (evt) => {
  const tDate = evt.date;
  let hours = tDate.getHours();
  if (preferences.clockDisplay === "12h") {
    // 12h format: 12-hour clock, with leading zero
    hours = hours % 12 || 12;
  }
  hours = zeroPad(hours);
  const mins = tDate.getMinutes();
  const secs = tDate.getSeconds();

  digitalTime.text = `${hours}:${zeroPad(mins)}`;
  digitalSeconds.text = zeroPad(secs);

  const days = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
  const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  dateText.text = `${days[tDate.getDay()]} ${months[tDate.getMonth()]} ${zeroPad(tDate.getDate())}`;

  if (secs % 5 === 0) {
    updateActivity();
  }
};

// --- Heart Rate ---
const hrm = new HeartRateSensor({ frequency: 1, batch: 5 });
if (HeartRateSensor) {
  hrm.onreading = () => {
    heartRateVal.text = `${hrm.heartRate ? hrm.heartRate : "---"}`;
  };
  hrm.start();
}

const body = new BodyPresenceSensor();
if (BodyPresenceSensor) {
  body.onreading = () => {
    if (!body.present) {
      // ADD FUNCTION FOR HIDING BODY PRESENCE INDICATOR
      bodyPresenceIndicator.style.display = "none";
      heartRateVal.text = "---";
    } else {
      if (display.on) hrm.start();
      // ADD FUNCTION FOR SHOWING BODY PRESENCE INDICATOR
      bodyPresenceIndicator.style.display = "inline";
    }
  };
  body.start();
}

// --- Interaction / Animation ---
function easeOutQuad(t) { return t * (2 - t); }

function animateUI(timestamp) {
  if (!animationFrameId) animationFrameId = timestamp;
  let progress = (timestamp - animationFrameId) / 250;

  if (progress >= 1) progress = 1;
  let easedProgress = easeOutQuad(progress);

  // Calculate current interpolation based on expand/collapse direction
  let p = isExpanded ? easedProgress : (1 - easedProgress);

  // statsBar moves from Y=0 to Y=-100
  statsBar.groupTransform.translate.y = Math.floor(p * -100);

  // timeGroup moves from Y=0 to Y=-100
  timeGroup.groupTransform.translate.y = Math.floor(p * -70);

  expandedGroup.style.opacity = p;

  if (progress < 1) {
    requestAnimationFrame(animateUI);
  } else {
    animationFrameId = null;

    // We strictly DO NOT hide timeGroup, so the clock never disappears
    if (!isExpanded) {
      expandedGroup.style.display = "none";
    }
  }
}

// --- Bottom Tap Target (Stats Expand/Collapse) ---
tapTargetBottom.onmouseup = () => {
  if (animationFrameId) return; // Ignore taps while animating
  isExpanded = !isExpanded;
  animationFrameId = null; // reset timer

  // Prep elements for animation playback
  expandedGroup.style.display = "inline";

  requestAnimationFrame(animateUI);
  if (isExpanded) {
    updateActivity();
  }
};

// --- Display Lifecycle ---
display.addEventListener("change", () => {
  if (display.on) {
    setBatteryLevel();
    updateActivity();
    if (!diagInterval) diagInterval = setInterval(updateDiagnosticText, 200);
    if (!brailleInterval) brailleInterval = setInterval(updateSpinner, 150);
    if (body.present) hrm.start();
  } else {
    if (diagInterval) { clearInterval(diagInterval); diagInterval = null; }
    if (brailleInterval) { clearInterval(brailleInterval); brailleInterval = null; }
    hrm.stop();
  }
});

// Init
setBatteryLevel();
battery.onchange = setBatteryLevel;
updateActivity();
diagInterval = setInterval(updateDiagnosticText, 200);
brailleInterval = setInterval(updateSpinner, 150);

// --- Settings Messaging ---
function darkenHexColor(hex, darkenPercent) {
  if (!hex) return "#000000";
  hex = hex.replace('#', '');
  if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
  let r = parseInt(hex.substring(0, 2), 16);
  let g = parseInt(hex.substring(2, 4), 16);
  let b = parseInt(hex.substring(4, 6), 16);

  r = Math.max(0, Math.floor(r * (1 - darkenPercent)));
  g = Math.max(0, Math.floor(g * (1 - darkenPercent)));
  b = Math.max(0, Math.floor(b * (1 - darkenPercent)));

  const toHex = c => {
    let res = c.toString(16);
    return res.length === 1 ? "0" + res : res;
  };
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function applySetting(key, newValue) {
  if (key === "colorPrimary" && newValue) {
    let color = JSON.parse(newValue);

    let bgStats = document.getElementsByClassName("bg-stats");
    let darkColor = darkenHexColor(color, 0.85); // 85% darker shade
    for (let i = 0; i < bgStats.length; i++) bgStats[i].style.fill = darkColor;

    let topBars = document.getElementsByClassName("primary");
    for (let i = 0; i < topBars.length; i++) topBars[i].style.fill = color;

    let fills = document.getElementsByClassName("primary");
    for (let i = 0; i < fills.length; i++) {
      fills[i].style.fill = color;
      fills[i].style.stroke = color;
    }

    let borders = document.getElementsByClassName("border-primary");
    for (let i = 0; i < borders.length; i++) {
      borders[i].style.fill = color;
      borders[i].style.stroke = color;
    }
  }

  if (key === "colorSecondary" && newValue) {
    let color = JSON.parse(newValue);

    let reds = document.getElementsByClassName("secondary");
    for (let i = 0; i < reds.length; i++) reds[i].style.fill = color;

    let redFills = document.getElementsByClassName("secondary");
    for (let i = 0; i < redFills.length; i++) {
      redFills[i].style.fill = color;
      redFills[i].style.stroke = color;
    }

    let outlines = document.getElementsByClassName("stat-icon-outline");
    for (let i = 0; i < outlines.length; i++) {
      outlines[i].style.fill = color;
      outlines[i].style.stroke = color;
    }
  }

  if (key === "weather" && newValue) {
    let wData = typeof newValue === 'string' ? JSON.parse(newValue) : newValue;
    weatherTemp.text = String(wData.temperature);
    weatherIcon.href = `icons/weather/${wData.icon}`;
  }

  if (key === "enableWeather" && newValue) {
    let show = typeof newValue === 'string' ? JSON.parse(newValue) : newValue;
    weatherGroup.style.display = show ? "inline" : "none";
  }

  if (key === "colorHeartIcon" && newValue) {
    let color = JSON.parse(newValue);

    let heartIcons = document.getElementsByClassName("heart-icon");
    for (let i = 0; i < heartIcons.length; i++) heartIcons[i].style.fill = color;
  }

  if (key === "colorHeartRate" && newValue) {
    let color = JSON.parse(newValue);

    let heartRates = document.getElementsByClassName("heart-rate");
    for (let i = 0; i < heartRates.length; i++) heartRates[i].style.fill = color;
    for (let i = 0; i < heartRates.length; i++) heartRates[i].style.stroke = color;
  }

  if (key === "colorTime" && newValue) {
    let color = JSON.parse(newValue);

    let time = document.getElementsByClassName("time");
    for (let i = 0; i < time.length; i++) time[i].style.fill = color;
  }

  if (key === "colorseconds" && newValue) {
    let color = JSON.parse(newValue);

    let seconds = document.getElementsByClassName("seconds");
    for (let i = 0; i < seconds.length; i++) seconds[i].style.fill = color;
  }

  if (key === "colorBackground" && newValue) {
    let color = JSON.parse(newValue);

    let background = document.getElementsByClassName("background");
    for (let i = 0; i < background.length; i++) background[i].style.fill = color;
  }

  if (key === "dynamicLogo" && newValue) {
    let selection = JSON.parse(newValue);
    if (selection.values && selection.values.length > 0) {
      let logoName = selection.values[0].value;
      for (let k in dynamicLogos) {
        if (dynamicLogos[k]) {
          dynamicLogos[k].style.visibility = (k === logoName) ? "visible" : "hidden";
        }
      }
    }
  }
}

// Intercept new messages, apply them, and push to cache
messaging.peerSocket.addEventListener("message", (evt) => {
  let key = evt.data.key;
  let newValue = evt.data.newValue;

  applySetting(key, newValue);

  // Write changes to local fs
  userSettingsCache[key] = newValue;
  fs.writeFileSync("settings.cbor", userSettingsCache, "cbor");

  if (key === "weatherUnit") {
    try {
      let wData = fs.readFileSync("/private/data/weather.cbor", "cbor");
      applySetting("weather", formatWeatherTemp(wData));
    } catch (e) { }
  }
});

let userSettingsCache = {};

// Apply settings from cache on Boot
try {
  userSettingsCache = fs.readFileSync("settings.cbor", "cbor");
  for (let key in userSettingsCache) {
    applySetting(key, userSettingsCache[key]);
  }
} catch (e) {
  // no settings cached yet
}

// Weather math scalar (Offline)
function formatWeatherTemp(data) {
  if (!data || data.temperature === undefined) return data;

  let temp = parseFloat(data.temperature);
  let apiUnit = data.unit ? String(data.unit).toLowerCase() : "fahrenheit";

  let targetUnit = "fahrenheit";
  if (units.temperature === "C") targetUnit = "celsius";

  const override = userSettingsCache["weatherUnit"];
  if (override) {
    let p = typeof override === 'string' ? JSON.parse(override) : override;
    if (p && p.values && p.values.length > 0) {
      if (p.values[0].value === "celsius") targetUnit = "celsius";
      if (p.values[0].value === "fahrenheit") targetUnit = "fahrenheit";
    }
  }

  if ((apiUnit === "celsius" || apiUnit === "c") && targetUnit === "fahrenheit") {
    temp = (temp * 9 / 5) + 32;
  } else if ((apiUnit === "fahrenheit" || apiUnit === "f") && targetUnit === "celsius") {
    temp = (temp - 32) * 5 / 9;
  }

  data.temperature = Math.floor(temp);
  return data;
}

try {
  let wData = fs.readFileSync("/private/data/weather.cbor", "cbor");
  applySetting("weather", formatWeatherTemp(wData));
} catch (e) { }

// Process incoming files from Companion (like Weather)
function processFiles() {
  let fileName;
  while ((fileName = inbox.nextFile())) {
    if (fileName === "weather.cbor") {
      try {
        let data = fs.readFileSync(`/private/data/${fileName}`, "cbor");
        applySetting("weather", formatWeatherTemp(data));
      } catch (ex) {
        console.log(`Failed to process weather file: ${ex}`);
      }
    }
  }
}

inbox.addEventListener("newfile", processFiles);
processFiles();
