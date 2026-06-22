import express from 'express'
import cors from 'cors'
import { config } from './config.js'
import { pool } from './db.js'
import { initSqlite } from './db/sqlite.js'
import resetRouter from './routes/reset.js'
import importRouter from './routes/import.js'
import dashboardRouter from './routes/dashboard.js'
import assetsRouter from './routes/assets.js'
import ticketsRouter from './routes/tickets.js'
import kanbanRouter from './routes/kanban.js'

const app = express()

app.use(cors())
app.use(express.json())

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1')
    res.json({
      success: true,
      message: 'NewAPP backend OK',
      database: config.db.database,
    })
  } catch (error) {
    res.status(503).json({
      success: false,
      message: 'Backend OK mais MySQL inaccessible',
      error: error.message,
    })
  }
})

app.use('/api', resetRouter)
app.use('/api', importRouter)
app.use('/api', dashboardRouter)
app.use('/api', assetsRouter)
app.use('/api', ticketsRouter)
app.use('/api', kanbanRouter)




async function start() {
  try {
    await pool.query('SELECT 1')
    console.log(`MySQL connecté : ${config.db.database}@${config.db.host}`)

    if (!config.snipeIt.apiToken) {
      console.warn('⚠ SNIPEIT_API_TOKEN absent — l\'import CSV ne fonctionnera pas')
    } else {
      console.log(`Snipe-IT API : ${config.snipeIt.apiUrl}`)
    }

    const sqlitePath = await initSqlite()
    console.log(`SQLite connecté : ${sqlitePath}`)
  } catch (error) {
    console.error('ERREUR MySQL au démarrage:', error.message)
    console.error('→ Copiez .env.example vers .env et renseignez DB_PASSWORD (identique à Snipe-IT)')
    process.exit(1)
  }

  app.listen(config.port, () => {
    console.log(`NewAPP backend démarré sur http://localhost:${config.port}`)
  })
}

start()
