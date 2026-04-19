const Database = require('better-sqlite3')

const db = new Database('memory.db')

// create table
db.prepare(`
CREATE TABLE IF NOT EXISTS memory (
id INTEGER PRIMARY KEY AUTOINCREMENT,
role TEXT,
content TEXT,
timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
)
`).run()

function saveMemory(role, content){
  console.log("Saving memory:", role, content)
db.prepare(`
INSERT INTO memory (role, content)
VALUES (?, ?)
`).run(role, content)
}

function getMemory(limit = 10){
return db.prepare(`
SELECT role, content
FROM memory
ORDER BY id DESC
LIMIT ?
`).all(limit)
}

function getAllMemory(){
  return db.prepare(`
  SELECT id, role, content, timestamp
  FROM memory
  ORDER BY id DESC
  LIMIT 100
  `).all()
}

module.exports = { saveMemory, getMemory }


