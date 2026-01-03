import express from "express"
import cors from "cors"

import weatherAssistantRoute from "./src/Routes/WeatherAssistantRoute.js"


const app = express()
app.use(cors())

app.use('/api', weatherAssistantRoute)

const PORT = process.env.PORT || 3001;
app.listen(PORT, ()=>console.log(`Port running on ${PORT}`));