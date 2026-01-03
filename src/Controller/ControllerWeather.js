import axios from "axios"
import OpenAi from "openai";
import  "dotenv/config";
const openai = new OpenAi({
    apiKey: process.env.OPENAI_API_KEY,

});

async function responseAssistant( req, res){
    const prompt = req.body;
    if(!prompt) return res.status(400).json({ error: "Prompt is required" });   
    try{
        const response = await openai.chat.completions.create(
        {
            model: "gpt-3.5-turbo",
            messages: [{ role: "user", content: prompt }],
            max_tokens: 500,
        });
       
        return res.status(response.status).json(response.data);
    }catch(err){
            console.log(err, "error in assistant");
            return res.status(500).json({ error: "Failed to fetch assistant response" });  
    }
  
} 



export default responseAssistant ;