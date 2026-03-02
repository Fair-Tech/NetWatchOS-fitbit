# NetWatchOS
A Cyberpunk 2077 Themed digital watch face for Fitbit Versa 3/4 and Sense/Sense 2.

Cleanly animated with scrolling terminal text, functional indicators, and interactive menu.

## Features:
- Interactive Stats Bar - Tap to expand to show additional stats for Steps, Calories, and Elevation Gain.
- Weather Temperature and Icon based on the current weather conditions.
- Entirely Customizable Colors.
- Customizable Logo.
- Heart Rate Monitoring.
- Functional Battery Indicator. (Bottom Left)
- Functional Body Presence Indicator. (Bottom Right)

Try it out at: https://gallery.fitbit.com/details/b607ac0b-fa26-45a9-9bf7-d20ac5cb273d?key=176bca51-d7db-4c84-b96f-b70b4dd169db



## Notes:
- You may have to reload the watch face after applying settings to get them to load the first time. 
    - After reloading, your settings should start applying instantly again until your smartwatch disconnects from your phone.

- The weather will update every ~30 minutes.

- This has only been physically tested on a Versa 4, it's the only smartwatch I personally have. 
- It has been tested on the FitBit OS Simulator, but If you find any issues with it on other watch models, please let me know!


## Possible Future Features:
- Leveling System for completing your daily goals.
- New Interactive Menu for Leveling System
- New Logos to unlock
- User-uploaded Logos
- Color picker instead of preset colors? Fitbit SDK doesn't support this easily though. I'd have to allow users to type in a hexi color code, or create a custom UI on the watch to choose colors. :c


## Setup and Building:
- Open a terminal in the repo directory
- Run `npx fitbit` to open the cli. 
- Run `build` to build the `build/app.fba` file.
- Run `install` to install the built `build/app.fba` file to the connected devices (Simulator / Watch & Phone)
    - Alternatively run `bi` to build then install the app quickly.
- Create a new clockface, and upload the `build/app.fba` file to the [FitBit Gallery Manager](https://gam.fitbit.com/)
- Generate a Private link access key
- Visit the supplied URL on your phone with the FitBit App
- Install the clockface
- ???
- Profit?!

### I'd be happy to port/redesign this for other smartwatches, as long as I can test it myself without the hardware. Just let me know!
