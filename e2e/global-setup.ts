module.exports = async function () {
  const Database = require('better-sqlite3')
  const path = require('path')
  const db = new Database(path.join(process.cwd(), 'dev.db'))
  db.exec('DELETE FROM messages')
  db.exec('DELETE FROM replies')
  db.exec('DELETE FROM likes')
  db.exec('DELETE FROM sessions')
  db.exec('DELETE FROM posts')
  db.exec('DELETE FROM friends')
  db.exec('DELETE FROM users')
  db.close()
}
