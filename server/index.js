import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import OpenAI from 'openai'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000
const GROQ_API_KEY = process.env.GROQ_API_KEY

const allowedOrigins = [
  'https://infiniteloopnexusai.netlify.app',
  'http://localhost:5173',
  'http://localhost:3000',
  'http://localhost:5000',
]

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin) || origin.endsWith('.netlify.app')) {
      callback(null, true)
    } else {
      callback(null, true)
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}))
app.use(express.json())

// Initialize OpenAI SDK pointing to Groq's API endpoint
const openai = new OpenAI({
  apiKey: GROQ_API_KEY || 'dummy-key',
  baseURL: 'https://api.groq.com/openai/v1',
})

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    provider: 'Groq API',
    model: 'llama-3.3-70b-versatile',
    serverTime: new Date().toISOString(),
  })
})

// POST /api/generate-response
app.post('/api/generate-response', async (req, res) => {
  try {
    const { message } = req.body

    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ error: 'Field "message" (string) is required.' })
    }

    if (!GROQ_API_KEY) {
      return res.status(500).json({ error: 'GROQ_API_KEY environment variable is missing.' })
    }

    const systemPrompt = `You are an expert customer support AI assistant. Analyze customer messages and respond ONLY with a valid JSON object.

Your JSON object MUST contain these exact fields:
- "reply": a helpful, professional, and empathetic draft response to the customer.
- "sentiment": exact string matching one of: "positive", "neutral", "negative".
- "priority": exact string matching one of: "low", "medium", "high".
- "category": exact string matching one of: "billing", "technical", "general", "other".

Return ONLY the raw JSON object.`

    const userPrompt = `Customer Message:\n"${message.trim()}"`

    console.log('[Groq AI] Requesting completion from llama-3.3-70b-versatile...')

    const completion = await openai.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.3,
    })

    const rawContent = completion.choices[0]?.message?.content

    if (!rawContent) {
      return res.status(500).json({ error: 'Received empty response from Groq AI API.' })
    }

    // Clean potential markdown code blocks before parsing JSON
    const cleanedText = rawContent.replace(/```json\s*/gi, '').replace(/```\s*/gi, '').trim()
    const parsedData = JSON.parse(cleanedText)

    console.log('[Groq AI] Successfully generated response with llama-3.3-70b-versatile')

    return res.json({
      ...parsedData,
      _meta: {
        provider: 'Groq API',
        modelUsed: 'llama-3.3-70b-versatile',
      },
    })
  } catch (err) {
    console.error('Error in /api/generate-response via Groq:', err)
    return res.status(500).json({
      error: 'An error occurred while generating response via Groq API.',
      details: err.message,
    })
  }
})

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT} (http://localhost:${PORT})`)
  console.log(`Groq AI Provider active (model: llama-3.3-70b-versatile)`)
})
