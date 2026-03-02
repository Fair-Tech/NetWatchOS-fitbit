function mySettings(props) {
    return (
        <Page>
            <Section title={<Text bold align="center">NetWatchOS - By FairTech</Text>}>
                <Select
                    label="Select Logo"
                    settingsKey="dynamicLogo"
                    options={[
                        { name: "Netwatch", value: "netwatch" },
                        { name: "Arasaka", value: "arasaka" },
                        { name: "Kiroshi", value: "kiroshi" },
                        { name: "Cyberdeck", value: "cyberdeck" },
                        { name: "Delamain", value: "delamain" },
                        { name: "Militech", value: "militech" },
                        { name: "Trauma Team", value: "trauma" },
                        { name: "None", value: "none" }
                    ]}
                />
                <Toggle
                    settingsKey="enableWeather"
                    label="Enable Weather"
                />
                <Select
                    label="Temperature Unit"
                    settingsKey="weatherUnit"
                    options={[
                        { name: "Default (Fitbit Settings)", value: "default" },
                        { name: "Celsius", value: "celsius" },
                        { name: "Fahrenheit", value: "fahrenheit" }
                    ]}
                />
                <Text align="center">Hour/Minute Color</Text>
                <ColorSelect
                    settingsKey="colorTime"
                    colors={[
                        { color: '#FF4500', value: '#FF4500' }, // Red
                        { color: '#00FFFF', value: '#00FFFF' }, // Cyan
                        { color: '#FFD700', value: '#FFD700' }, // Yellow
                        { color: '#52d053', value: '#52d053' }, // Green
                        { color: '#a200ff', value: '#a200ff' }, // Purple
                        { color: '#FF00FF', value: '#FF00FF' }, // Pink
                        { color: '#FFFFFF', value: '#FFFFFF' }, // White
                        { color: '#000000', value: '#000000' }, // Black
                    ]}
                    title="Hour/Minute Color"
                />
                <Text align="center">Seconds Color</Text>
                <ColorSelect
                    settingsKey="colorseconds"
                    colors={[
                        { color: '#FF4500', value: '#FF4500' }, // Red
                        { color: '#00FFFF', value: '#00FFFF' }, // Cyan
                        { color: '#FFD700', value: '#FFD700' }, // Yellow
                        { color: '#52d053', value: '#52d053' }, // Green
                        { color: '#a200ff', value: '#a200ff' }, // Purple
                        { color: '#FF00FF', value: '#FF00FF' }, // Pink
                        { color: '#FFFFFF', value: '#FFFFFF' }, // White
                        { color: '#000000', value: '#000000' }, // Black
                    ]}
                    title="Seconds Color"
                />
                <Text align="center">Primary Color</Text>
                <ColorSelect
                    settingsKey="colorPrimary"
                    colors={[
                        { color: '#FF4500', value: '#FF4500' }, // Red
                        { color: '#00FFFF', value: '#00FFFF' }, // Cyan
                        { color: '#FFD700', value: '#FFD700' }, // Yellow
                        { color: '#52d053', value: '#52d053' }, // Green
                        { color: '#a200ff', value: '#a200ff' }, // Purple
                        { color: '#FF00FF', value: '#FF00FF' }, // Pink
                        { color: '#FFFFFF', value: '#FFFFFF' }, // White
                        { color: '#000000', value: '#000000' }, // Black
                    ]}
                    title="Primary Color"
                />
                <Text align="center">Secondary Color</Text>
                <ColorSelect
                    settingsKey="colorSecondary"
                    colors={[
                        { color: '#FF4500', value: '#FF4500' }, // Red
                        { color: '#00FFFF', value: '#00FFFF' }, // Cyan
                        { color: '#FFD700', value: '#FFD700' }, // Yellow
                        { color: '#52d053', value: '#52d053' }, // Green
                        { color: '#a200ff', value: '#a200ff' }, // Purple
                        { color: '#FF00FF', value: '#FF00FF' }, // Pink
                        { color: '#FFFFFF', value: '#FFFFFF' }, // White
                        { color: '#000000', value: '#000000' }, // Black
                    ]}
                    title="Secondary Color"
                />
                <Text align="center">Heart Icon Color</Text>
                <ColorSelect
                    settingsKey="colorHeartIcon"
                    colors={[
                        { color: '#FF4500', value: '#FF4500' }, // Red
                        { color: '#00FFFF', value: '#00FFFF' }, // Cyan
                        { color: '#FFD700', value: '#FFD700' }, // Yellow
                        { color: '#52d053', value: '#52d053' }, // Green
                        { color: '#a200ff', value: '#a200ff' }, // Purple
                        { color: '#FF00FF', value: '#FF00FF' }, // Pink
                        { color: '#FFFFFF', value: '#FFFFFF' }, // White
                        { color: '#000000', value: '#000000' }, // Black
                    ]}
                    title="Heart Icon Color"
                />
                <Text align="center">Heart Rate Color</Text>
                <ColorSelect
                    settingsKey="colorHeartRate"
                    colors={[
                        { color: '#FF4500', value: '#FF4500' }, // Red
                        { color: '#00FFFF', value: '#00FFFF' }, // Cyan
                        { color: '#FFD700', value: '#FFD700' }, // Yellow
                        { color: '#52d053', value: '#52d053' }, // Green
                        { color: '#a200ff', value: '#a200ff' }, // Purple
                        { color: '#FF00FF', value: '#FF00FF' }, // Pink
                        { color: '#FFFFFF', value: '#FFFFFF' }, // White
                        { color: '#000000', value: '#000000' }, // Black
                    ]}
                    title="Heart Rate Color"
                />
                <Text align="center">Background Color</Text>
                <ColorSelect
                    settingsKey="colorBackground"
                    colors={[
                        { color: '#531600', value: '#531600' }, // RedBG
                        { color: '#003030', value: '#003030' }, // CyanBG
                        { color: '#383000', value: '#383000' }, // YellowBG
                        { color: '#003300', value: '#003300' }, // GreenBG
                        { color: '#3f0047', value: '#3f0047' }, // PurpleBG
                        { color: '#FFFFFF', value: '#FFFFFF' }, // WhiteBG
                        { color: '#000000', value: '#000000' }, // Black
                    ]}
                    title="Background Color"
                />
                <Text align="center">NetWatchOS</Text>
                <Text align="center">Created By</Text>
                <Text align="center"><Link source="https://fairtech.app">FairTech.app</Link></Text>
            </Section>
        </Page>
    );
}

registerSettingsPage(mySettings);
