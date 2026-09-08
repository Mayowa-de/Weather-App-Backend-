import express from "express"
import  responseAssistant  from "../Controller/ControllerWeather.js"

const router = express.Router()
router.post('/assistant', responseAssistant)

export default router



