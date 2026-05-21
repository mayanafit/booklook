import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import wishlistRouter from './routes/wishlist.js'

dotenv.config()

const app = express()
const port = Number(process.env.PORT ?? 5000)

app.use(cors({ origin: true }))
app.use(express.json())

app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' })
})

app.use('/api/wishlist', wishlistRouter)

app.listen(port, () => {
    console.log(`Backend server running on http://localhost:${port}`)
})
