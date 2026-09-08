import axios from "axios";

const fetchWeatherData = async (req, res) => {
    const { city, country, latitude, longitude, units = "celsius" } = req.query;
    const apiUrl = process.env.WEATHER_API_URL || "https://api.open-meteo.com/v1";

    try {
        let resolvedLatitude = Number(latitude);
        let resolvedLongitude = Number(longitude);
        let resolvedCity = city;
        let resolvedCountry = country;

        if (!Number.isFinite(resolvedLatitude) || !Number.isFinite(resolvedLongitude)) {
            if (!city) {
                return res.status(400).json({
                    error: "Provide city or both latitude and longitude",
                });
            }

            const searchResponse = await axios.get(
                "https://geocoding-api.open-meteo.com/v1/search",
                { params: { name: city, count: 1, language: "en", format: "json" } },
            );
            const location = searchResponse.data.results?.[0];

            if (!location) {
                return res.status(404).json({ error: "Location not found" });
            }

            resolvedLatitude = location.latitude;
            resolvedLongitude = location.longitude;
            resolvedCity = location.name;
            resolvedCountry = location.country;
        }

        const temperatureUnit = units.toLowerCase().startsWith("f")
            ? "fahrenheit"
            : "celsius";
        const weatherResponse = await axios.get(`${apiUrl}/forecast`, {
            params: {
                latitude: resolvedLatitude,
                longitude: resolvedLongitude,
                current: "temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m",
                hourly: "temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m",
                daily: "temperature_2m_max,temperature_2m_min,weather_code,precipitation_sum,wind_speed_10m_max",
                temperature_unit: temperatureUnit,
                timezone: "auto",
                forecast_days: 7,
            },
        });

        return res.json({
            ...weatherResponse.data,
            location: {
                city: resolvedCity,
                country: resolvedCountry,
                latitude: resolvedLatitude,
                longitude: resolvedLongitude,
            },
        });
    } catch (error) {
        console.error("Error fetching weather data:", error.message);
        return res.status(502).json({ error: "Failed to fetch weather data" });
    }
};

export { fetchWeatherData };