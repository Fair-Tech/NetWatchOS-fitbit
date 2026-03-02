import * as messaging from "messaging";
import { settingsStorage } from "settings";
import { me as companion } from "companion";
import weather from "weather";
import { outbox } from "file-transfer";
import * as cbor from "cbor";
// Message queue for pending settings while socket connects
let messageQueue = [];

// Message socket opens
function onOpen() {
    // Flush queued messages
    while (messageQueue.length > 0) {
        messaging.peerSocket.send(messageQueue.shift());
    }
    restoreSettings();
    fetchWeather();
}

messaging.peerSocket.addEventListener("open", onOpen);

if (messaging.peerSocket.readyState === messaging.peerSocket.OPEN) {
    onOpen();
}

// Listen for the onchange event
settingsStorage.addEventListener("change", evt => {
    if (evt.key === "weatherUnit") {
        fetchWeather();
    }
    let data = {
        key: evt.key,
        newValue: evt.newValue
    };
    sendVal(data);
});

// Restore any previously saved settings and send to the device
function restoreSettings() {
    for (let index = 0; index < settingsStorage.length; index++) {
        let key = settingsStorage.key(index);
        if (key) {
            let data = {
                key: key,
                newValue: settingsStorage.getItem(key)
            };
            sendVal(data);
        }
    }
}

// Send data to device using Messaging API
function sendVal(data) {
    if (messaging.peerSocket.readyState === messaging.peerSocket.OPEN) {
        messaging.peerSocket.send(data);
    } else {
        messageQueue.push(data);
    }
}

function getWeatherIcon(condition) {
    switch (condition) {
        case 1: case 30: return "clear-day.png";
        case 33: return "clear-night.png";
        case 2: case 3: return "cloudy-1-day.png";
        case 34: case 35: return "cloudy-1-night.png";
        case 4: return "cloudy-2-day.png";
        case 6: return "cloudy-3-day.png";
        case 36: case 38: return "cloudy-3-night.png";
        case 7: case 8: return "cloudy.png";
        case 11: return "fog.png";
        case 5: return "haze-day.png";
        case 37: return "haze-night.png";
        case 12: case 13: case 14: return "rainy-1-day.png";
        case 39: case 40: return "rainy-1-night.png";
        case 18: return "rainy-3.png";
        case 15: return "thunderstorms.png";
        case 16: case 17: return "isolated-thunderstorms-day.png";
        case 41: case 42: return "isolated-thunderstorms-night.png";
        case 19: case 20: case 21: return "snowy-1-day.png";
        case 43: return "snowy-1-night.png";
        case 22: case 23: return "snowy-3-day.png";
        case 44: return "snowy-3-night.png";
        case 24: case 26: case 31: return "frost.png";
        case 25: case 29: return "snow-and-sleet-mix.png";
        case 32: return "wind.png";
        default: return "clear-day.png";
    }
}

function fetchWeather() {
    if (companion.permissions.granted("access_location")) {
        // Run with ZERO parameters; Android OS rejects arbitrary unit queries from background proxies
        weather.getWeatherData()
            .then((data) => {
                if (data.locations.length > 0 && data.locations[0].currentWeather) {
                    let temp = Math.floor(data.locations[0].currentWeather.temperature);
                    let cond = data.locations[0].currentWeather.weatherCondition;

                    let weatherData = {
                        key: "weather",
                        temperature: temp,
                        icon: getWeatherIcon(cond),
                        unit: data.temperatureUnit
                    };

                    outbox.enqueue("weather.cbor", cbor.encode(weatherData)).catch(error => {
                        console.warn(`Failed to enqueue weather data. Error: ${error}`);
                    });
                } else {
                    console.log("Weather fetch returned no valid currentWeather data.");
                }
            })
            .catch((ex) => {
                console.log("Weather fetch error: ", ex);
            });
    } else {
        console.log("Location permission not granted.");
    }
}

// Fetch weather every 30 minutes
const MILLISECONDS_PER_MINUTE = 1000 * 60;
companion.wakeInterval = 30 * MILLISECONDS_PER_MINUTE;
companion.addEventListener("wakeinterval", fetchWeather);
