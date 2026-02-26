const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

const envPath = path.join(__dirname, '..', '.env');
let env = {};
if (fs.existsSync(envPath)) {
  fs.readFileSync(envPath, 'utf8').split('\n').forEach((line) => {
    const m = line.match(/^\s*([^#=]+)=(.*)$/);
    if (m) env[m[1].trim()] = m[2].trim().replace(/^["']|["']$/g, '');
  });
}

const host = env.DB_HOST || 'localhost';
const port = parseInt(env.DB_PORT || '3306', 10);
const user = env.DB_USER || 'root';
const password = env.DB_PASSWORD || '';
const database = env.DB_DATABASE || 'nianjingdaka';

async function main() {
  console.log('正在连接 MySQL...');
  const conn = await mysql.createConnection({
    host,
    port,
    user,
    password,
    multipleStatements: true,
  });
  try {
    await conn.query(
      `CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    console.log(`数据库 "${database}" 已就绪。`);
  } finally {
    await conn.end();
  }
}

main().catch((err) => {
  console.error('创建数据库失败:', err.message);
  if (err.code === 'ECONNREFUSED') {
    console.error('请确认 MySQL 已启动，且 host/port 正确。');
  }
  if (err.code === 'ER_ACCESS_DENIED_ERROR') {
    console.error('请检查 .env 中的 DB_USER 和 DB_PASSWORD 是否正确。');
  }
  process.exit(1);
});
