import express from "express";
import { fetchWeatherData } from "../Controller/FetchWeatherController.js";

const router = express.Router();

router.get("/weather", fetchWeatherData);

export default router;