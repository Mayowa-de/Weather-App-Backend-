import axios from "axios";

const getClientIp = (req) => {
    const forwardedFor = req.headers["x-forwarded-for"]?.split(",")[0]?.trim();
    const address = forwardedFor || req.socket.remoteAddress || req.ip;

    return address?.replace(/^::ffff:/, "");
};

const isPrivateIp = (ip) => {
    if (!ip) return true;

    return ip === "127.0.0.1"
        || ip === "::1"
        || ip.startsWith("10.")
        || ip.startsWith("192.168.")
        || /^172\.(1[6-9]|2\d|3[0-1])\./.test(ip);
};

const getLocationFromIp = async (req) => {
    const clientIp = getClientIp(req);

    if (isPrivateIp(clientIp)) {
        return null;
    }

    const response = await axios.get(`https://ipapi.co/${encodeURIComponent(clientIp)}/json/`);

    if (!Number.isFinite(response.data.latitude) || !Number.isFinite(response.data.longitude)) {
        return null;
    }

    return {
        latitude: response.data.latitude,
        longitude: response.data.longitude,
        city: response.data.city,
        country: response.data.country_name,
    };
};

const fetchWeatherData = async (req, res) => {
    const { city, country, latitude, longitude, units = "celsius" } = req.query;
    const apiUrl = process.env.WEATHER_API_URL || "https://api.open-meteo.com/v1";

    try {
        let resolvedLatitude = Number(latitude);
        let resolvedLongitude = Number(longitude);
        let resolvedCity = city;
        let resolvedCountry = country;
        let locationSource = "coordinates";

        if (!Number.isFinite(resolvedLatitude) || !Number.isFinite(resolvedLongitude)) {
            if (city) {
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
                locationSource = "city";
            } else {
                const ipLocation = await getLocationFromIp(req);

                if (!ipLocation) {
                    return res.status(400).json({
                        error: "Location is required",
                        details: "Allow browser location access and send latitude and longitude, or provide a city. IP fallback is unavailable for local/private addresses.",
                    });
                }

                resolvedLatitude = ipLocation.latitude;
                resolvedLongitude = ipLocation.longitude;
                resolvedCity = ipLocation.city;
                resolvedCountry = ipLocation.country;
                locationSource = "ip";
            }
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
                source: locationSource,
            },
        });
    } catch (error) {
        console.error("Error fetching weather data:", error.message);
        return res.status(502).json({ error: "Failed to fetch weather data" });
    }
};

export { fetchWeatherData };