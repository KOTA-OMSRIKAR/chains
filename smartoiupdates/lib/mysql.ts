import mysql from "mysql2/promise"

// MySQL Database Configuration
const mysqlConfig = {
  host: process.env.MYSQL_HOST || "localhost",
  port: Number.parseInt(process.env.MYSQL_PORT || "3306"),
  user: process.env.MYSQL_USER || "root",
  password: process.env.MYSQL_PASSWORD || "root",
  database: process.env.MYSQL_DATABASE || "trendify_ecommerce",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
}

// Create MySQL connection pool
let pool: mysql.Pool | null = null

export function getMySQLPool() {
  if (!pool) {
    try {
      // Check if we're in a browser environment
      if (typeof window !== 'undefined') {
        console.warn("[v0] MySQL cannot be used in browser environment")
        return null
      }

      // Check if MySQL environment variables are configured
      const requiredVars = ['MYSQL_HOST', 'MYSQL_USER', 'MYSQL_PASSWORD']
      const missingVars = requiredVars.filter(varName => !process.env[varName])
      
      if (missingVars.length > 0) {
        console.warn(`[v0] MySQL environment variables not configured: ${missingVars.join(', ')}`)
        console.warn("[v0] Please create a .env.local file with the following variables:")
        console.warn("[v0] MYSQL_HOST=localhost")
        console.warn("[v0] MYSQL_USER=root")
        console.warn("[v0] MYSQL_PASSWORD=root")
        console.warn("[v0] MYSQL_DATABASE=trendify_ecommerce")
        console.warn("[v0] For now, using mock data instead of database")
        return null
      }

      pool = mysql.createPool(mysqlConfig)
      console.log("[v0] MySQL connection pool created successfully")
    } catch (error) {
      console.error("[v0] Failed to create MySQL connection pool:", error instanceof Error ? error.message : String(error))
      return null
    }
  }
  return pool
}

// Test MySQL connection
export async function testMySQLConnection() {
  try {
    const pool = getMySQLPool()
    if (!pool) {
      console.error("[v0] MySQL pool not available")
      return false
    }
    
    const connection = await pool.getConnection()
    await connection.ping()
    connection.release()
    console.log("[v0] MySQL connection successful")
    return true
  } catch (error) {
    console.error("[v0] MySQL connection failed:", error instanceof Error ? error.message : String(error))
    return false
  }
}

// Execute MySQL query with error handling
export async function executeMySQLQuery(query: string, params: any[] = []) {
  try {
    const pool = getMySQLPool()
    if (!pool) {
      return { success: false, error: "MySQL pool not available" }
    }
    
    const [results] = await pool.execute(query, params)
    return { success: true, data: results }
  } catch (error) {
    console.error("[v0] MySQL query error:", error instanceof Error ? error.message : String(error))
    return { success: false, error: error instanceof Error ? error.message : String(error) }
  }
}
