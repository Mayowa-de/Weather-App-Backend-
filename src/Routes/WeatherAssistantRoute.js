import express from "express"
const router = express.Router()
import  responseAssistant  from "../Controller/ControllerWeather.js"

router.post('/assistant', responseAssistant)


export default router