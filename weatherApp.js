const apiKey = "34649fababf044d7a35162000252212&q=";
const apiMid = "&days=7&aqi=yes&alerts=yes";
const apiUrl = "https://api.weatherapi.com/v1/forecast.json?";

const searchBox = document.querySelector(".search input");
const searchBtn = document.querySelector(".search button");
const weatherPng = document.querySelector(".weatherPng");

function updateAQIBar(airQuality) {
    console.log("AQI DATA:", airQuality); // debug

    if (!airQuality || !airQuality["us-epa-index"]) return;

    const epaIndex = Math.min(airQuality["us-epa-index"], 5);

    const map = {
        1: { label: "GOOD", color: "#22c55e" },
        2: { label: "MODERATE", color: "#eab308" },
        3: { label: "UNHEALTHY", color: "#f97316" },
        4: { label: "VERY UNHEALTHY", color: "#ef4444" },
        5: { label: "HAZARDOUS", color: "#7e22ce" }
    };

    const valueEl = document.querySelector(".aqi-value");
    const labelEl = document.querySelector(".aqi-label");
    const fillEl = document.querySelector(".aqi-fill");

    if (!valueEl || !labelEl || !fillEl) {
        console.error("AQI HTML elements missing");
        return;
    }

    valueEl.textContent = epaIndex;
    labelEl.textContent = map[epaIndex].label;
    labelEl.style.backgroundColor = map[epaIndex].color;

    fillEl.style.width = `${(epaIndex / 5) * 100}%`;
    fillEl.style.backgroundColor = map[epaIndex].color;
}

async function checkWeather(place) {
    const response = await fetch(apiUrl + `&key=${apiKey}` + place + `${apiMid}`);

    var data = await response.json();

    const dateStr = data.location.localtime;
    const date = new Date(dateStr.replace(" ", "T"));

    const day = date.toLocaleDateString("en-US", { weekday: "long" });
    const time = date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
    });

    const clock = `${day}, ${time}`;

    const dateStrHourly = data.location.localtime;
    const dateHourly = new Date(dateStrHourly.replace(" ", "T"));
    const currentHour = dateHourly.getHours();

    const TOTAL_HOURS = 7;

    for (let i = 0; i < TOTAL_HOURS; i++) {

        let hourIndex = currentHour + i;
        let dayIndex = 0;

        if (hourIndex > 23) {
            hourIndex -= 24;
            dayIndex = 1;
        }

        const hourData = data.forecast.forecastday[dayIndex].hour[hourIndex];

        let displayHour = hourIndex;
        let ampm = displayHour >= 12 ? "PM" : "AM";
        displayHour = displayHour % 12 || 12;

        const iconUrl = "https:" + hourData.condition.icon;

        const temp = Math.round(hourData.temp_c) + "°";

        if (i === 0) {
            document.querySelector(".hourlyTimeNow").innerHTML = "Now";
            document.querySelector(".hourlyTempNow").innerHTML = temp;
            document.querySelector(".hourlyWeatherPngNow").src = iconUrl;
        } else {
            document.querySelector(`.hourlyTime${i}`).innerHTML =
                `${displayHour} ${ampm}`;

            document.querySelector(`.hourlyTemp${i}`).innerHTML = temp;
            document.querySelector(`.hourlyWeatherPng${i}`).src = iconUrl;
        }
    }

    const dayStrWeekly = data.location.localtime;
    const dateWeekly = new Date(dayStrWeekly.replace(" ", "T"));
    const currentDay = dateWeekly.getDay();

    const totalDays = 3;

    for (let i = 0; i < totalDays; i++) {

        const dateData = data.forecast.forecastday[i].day;
        const dateObj = new Date(data.forecast.forecastday[i].date);

        const dayName = dateObj.toLocaleDateString("en-US", { weekday: "short" });
        const iconUrl = "https:" + dateData.condition.icon;

        const maxTemp = " - " + Math.round(dateData.maxtemp_c) + "°";
        const minTemp = Math.round(dateData.mintemp_c) + "°";

        if (i === 0) {
            document.querySelector(".forecastHeadingToday").innerHTML = "Today";
            document.querySelector(".forecastLowToday").innerHTML = minTemp;
            document.querySelector(".forecastHighToday").innerHTML = maxTemp;
            document.querySelector(".forecastPngToday").src = iconUrl;
            document.querySelector(".forecastWeatherTypeToday").innerHTML = dateData.condition.text;
        } else {
            document.querySelector(`.forecastHeading${i}`).innerHTML = dayName;
            document.querySelector(`.forecastLow${i}`).innerHTML = minTemp;
            document.querySelector(`.forecastHigh${i}`).innerHTML = maxTemp;
            document.querySelector(`.forecastPng${i}`).src = iconUrl;
            document.querySelector(`.forecastWeatherType${i}`).innerHTML = dateData.condition.text;
        }
    }

    document.querySelector(".place").innerHTML = data.location.name;
    document.querySelector(".country").innerHTML = data.location.country;
    document.querySelector(".temp").innerHTML = Math.round(data.current.temp_c) + "°";
    document.querySelector(".weatherType").innerHTML = data.current.condition.text;
    document.querySelector(".maxTemp").innerHTML = Math.round(data.forecast.forecastday[0].day.maxtemp_c) + "°";
    document.querySelector(".minTemp").innerHTML = Math.round(data.forecast.forecastday[0].day.mintemp_c) + "°";
    document.querySelector(".feelsLikeValue").innerHTML = Math.round(data.current.feelslike_c) + "°";
    document.querySelector(".dayInfo").innerHTML = clock;
    updateAQIBar(data.current.air_quality);
    document.querySelector(".wind").innerHTML = Math.round(data.current.wind_kph) + " km/h";
    document.querySelector(".windDirection").innerHTML = data.current.wind_dir;
    document.querySelector(".humidityTemp").innerHTML = data.current.humidity + "%";
    document.querySelector(".dewPointTemp").innerHTML = Math.round(data.current.dewpoint_c) + "°";
    document.querySelector(".pressureValue").innerHTML = data.current.pressure_mb + " hPa";
    document.querySelector(".sunriseTime").innerHTML = data.forecast.forecastday[0].astro.sunrise;
    document.querySelector(".sunsetTime").innerHTML = data.forecast.forecastday[0].astro.sunset;

    weatherPng.src = "https:" + data.current.condition.icon;
}

searchBtn.addEventListener("click", () => {
    checkWeather(searchBox.value);

});

searchBox.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && searchBox.value.trim() !== "") {
        checkWeather(searchBox.value.trim());
    }

});

