import 'dotenv/config'

export const config = {
  port: Number(process.env.PORT) || 3001,
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || process.env.DB_USERNAME || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || process.env.DB_DATABASE || 'snipeit',
  },
  resetSecretCode: process.env.RESET_SECRET_CODE || '123456',
  superAdminId: Number(process.env.SUPERADMIN_ID) || 1,
  superAdminUsername: process.env.SUPERADMIN_USERNAME || 'admin',
  snipeIt: {
    apiUrl: process.env.SNIPEIT_API_URL || 'http://127.0.0.1:8000/api/v1',
    apiToken: process.env.SNIPEIT_API_TOKEN || '',
  },
  importDefaultPassword: process.env.IMPORT_DEFAULT_PASSWORD || 'ChangeMe123!',
  sqlite: {
    path: process.env.SQLITE_PATH || './data/newapp.db',
  },
}
