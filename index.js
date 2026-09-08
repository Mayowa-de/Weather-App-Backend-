import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import fetchWeatherDataRoute from "./src/Routes/FetchWeatherDataRoute.js"
import weatherAssistantRoute from "./src/Routes/WeatherAssistantRoute.js"

dotenv.config()
const app = express()
app.set("trust proxy", true)
app.use(cors())
app.use(express.json())
app.use('/api', fetchWeatherDataRoute)

app.use('/api', weatherAssistantRoute)

const PORT = process.env.PORT || 3001;
app.listen(PORT, ()=>console.log(`Port running on ${PORT}`));