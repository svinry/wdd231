const spotlightList = document.querySelector("#spotlight-list")
const weatherCurrent = document.querySelector("#weather-current")
const weatherForecast = document.querySelector("#weather-forecast")

const createSpotlight = (member) => {
    const card = document.createElement("article")
    card.className = "spotlight-card"

    const image = document.createElement("img")
    image.src = `images/${member.image}`
    image.alt = member.imageAlt

    const details = document.createElement("div")
    details.className = "spotlight-details"

    const name = document.createElement("h3")
    name.textContent = member.name

    const phone = document.createElement("p")
    phone.textContent = member.phone

    const address = document.createElement("p")
    address.textContent = member.address

    const website = document.createElement("a")
    website.href = member.websiteUrl
    website.target = "_blank"
    website.rel = "noopener noreferrer"
    website.textContent = member.website

    const membership = document.createElement("p")
    membership.textContent = `${member.membershipLevel} member`

    details.append(name, phone, address, website, membership)
    card.append(image, details)
    return card
}

const shuffleMembers = (members) => {
    const shuffled = [...members]
    for (let index = shuffled.length - 1; index > 0; index -= 1) {
        const randomIndex = Math.floor(Math.random() * (index + 1))
        const currentMember = shuffled[index]
        shuffled[index] = shuffled[randomIndex]
        shuffled[randomIndex] = currentMember
    }
    return shuffled
}

const loadSpotlights = async () => {
    try {
        const response = await fetch("data/members.json")
        if (!response.ok) {
            throw new Error(`Member data request failed with status ${response.status}.`)
        }

        const members = await response.json()
        if (!Array.isArray(members)) {
            throw new TypeError("Member data must be a JSON array.")
        }

        const eligibleMembers = members.filter((member) =>
            ["gold", "silver"].includes(member.membershipLevel?.toLowerCase())
        )
        if (eligibleMembers.length < 2) {
            throw new Error("At least two gold or silver members are required for spotlights.")
        }

        const selected = shuffleMembers(eligibleMembers).slice(0, 2)
        spotlightList.replaceChildren(...selected.map(createSpotlight))
        spotlightList.setAttribute("aria-busy", "false")
    } catch (error) {
        const message = document.createElement("p")
        message.setAttribute("role", "alert")
        message.textContent = "Member spotlights could not be loaded."
        spotlightList.replaceChildren(message)
        spotlightList.setAttribute("aria-busy", "false")
        console.error("Could not load member spotlights.", error)
    }
}

const weatherDescriptions = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Rime fog",
    51: "Light drizzle",
    53: "Drizzle",
    55: "Heavy drizzle",
    61: "Light rain",
    63: "Rain",
    65: "Heavy rain",
    71: "Light snow",
    73: "Snow",
    75: "Heavy snow",
    80: "Rain showers",
    81: "Rain showers",
    82: "Heavy rain showers",
    95: "Thunderstorm"
}

const fetchWeather = async () => {
    const apiKey = localStorage.getItem("maronderaOpenWeatherMapApiKey")

    if (apiKey) {
        const currentUrl = new URL("https://api.openweathermap.org/data/2.5/weather")
        currentUrl.search = new URLSearchParams({
            lat: "-18.1853",
            lon: "31.5519",
            appid: apiKey,
            units: "metric"
        })
        const forecastUrl = new URL("https://api.openweathermap.org/data/2.5/forecast")
        forecastUrl.search = currentUrl.search

        const [currentResponse, forecastResponse] = await Promise.all([
            fetch(currentUrl),
            fetch(forecastUrl)
        ])
        if (!currentResponse.ok || !forecastResponse.ok) {
            throw new Error("OpenWeatherMap could not return Marondera weather.")
        }

        const [currentData, forecastData] = await Promise.all([
            currentResponse.json(),
            forecastResponse.json()
        ])
        const dailyForecasts = new Map()
        forecastData.list.forEach((entry) => {
            const date = entry.dt_txt.slice(0, 10)
            const values = dailyForecasts.get(date) || []
            values.push(entry.main.temp)
            dailyForecasts.set(date, values)
        })
        const localDate = new Date((currentData.dt + currentData.timezone) * 1000)
            .toISOString()
            .slice(0, 10)

        return {
            current: {
                temperature: currentData.main.temp,
                description: currentData.weather[0].description
            },
            forecast: [...dailyForecasts.entries()]
                .filter(([date]) => date > localDate)
                .slice(0, 3)
                .map(([date, values]) => ({
                    date,
                    temperature: values.reduce((sum, value) => sum + value, 0) / values.length,
                    description: "Daily average"
                }))
        }
    }

    const url = new URL("https://api.open-meteo.com/v1/forecast")
    url.search = new URLSearchParams({
        latitude: "-18.1853",
        longitude: "31.5519",
        current: "temperature_2m,weather_code",
        daily: "temperature_2m_mean,weather_code",
        forecast_days: "4",
        timezone: "Africa/Harare"
    })
    const response = await fetch(url)
    if (!response.ok) {
        throw new Error(`Weather request failed with status ${response.status}.`)
    }
    const data = await response.json()

    return {
        current: {
            temperature: data.current.temperature_2m,
            description: weatherDescriptions[data.current.weather_code] || "Conditions available"
        },
        forecast: data.daily.time.slice(1, 4).map((date, index) => ({
            date,
            temperature: data.daily.temperature_2m_mean[index + 1],
            description: weatherDescriptions[data.daily.weather_code[index + 1]] || "Conditions available"
        }))
    }
}

const renderWeather = async () => {
    try {
        const weather = await fetchWeather()
        const temperature = document.createElement("p")
        temperature.className = "current-temperature"
        temperature.textContent = `${Math.round(weather.current.temperature)}°C`

        const description = document.createElement("p")
        description.textContent = weather.current.description
        weatherCurrent.replaceChildren(temperature, description)
        weatherCurrent.setAttribute("aria-busy", "false")

        const days = weather.forecast.map((day) => {
            const card = document.createElement("article")
            card.className = "forecast-day"

            const date = document.createElement("p")
            date.className = "forecast-label"
            date.textContent = new Date(`${day.date}T12:00:00`).toLocaleDateString("en-ZW", { weekday: "short" })

            const value = document.createElement("p")
            value.textContent = `${Math.round(day.temperature)}°C`

            const summary = document.createElement("p")
            summary.textContent = day.description
            card.append(date, value, summary)
            return card
        })
        weatherForecast.replaceChildren(...days)
        weatherForecast.setAttribute("aria-busy", "false")
    } catch (error) {
        const message = document.createElement("p")
        message.setAttribute("role", "alert")
        message.textContent = "Weather information is currently unavailable."
        weatherCurrent.replaceChildren(message)
        weatherForecast.replaceChildren()
        weatherCurrent.setAttribute("aria-busy", "false")
        weatherForecast.setAttribute("aria-busy", "false")
        console.error("Could not load Marondera weather.", error)
    }
}

if (spotlightList) loadSpotlights()
if (weatherCurrent && weatherForecast) renderWeather()
