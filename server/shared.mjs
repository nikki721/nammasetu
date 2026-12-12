import { createHash } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

// A demo room is a bearer capability. Keep the database outside the web root.
export function createSharedApi(file = process.env.NAMMASETU_DB) {
  let db;
  function open() {
    if (db) return db;
    if (!file) {
      const dir = join(homedir(), '.nammasetu');
      mkdirSync(dir, { recursive: true, mode: 0o700 });
      file = join(dir, 'demo.sqlite');
    }
    db = new DatabaseSync(file);
    db.exec(`CREATE TABLE IF NOT EXISTS rooms (room TEXT PRIMARY KEY, version INTEGER, snapshot TEXT);
      CREATE TABLE IF NOT EXISTS photos (room TEXT, id TEXT, mime TEXT, data BLOB, PRIMARY KEY(room,id));`);
    return db;
  }
  return async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    const end = (code, data) => res.writeHead(code).end(data);
    const token = req.headers.authorization?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
    if (!token) return end(401);
    const room = createHash('sha256').update(token).digest('hex');
    const id = req.headers['x-photo-id'];
    if (id !== undefined && !/^[a-zA-Z0-9-]{1,100}$/.test(id)) return end(400);
    try {
      const sql = open();
      if (req.method === 'GET') {
        if (id) {
          const row = sql.prepare('SELECT mime,data FROM photos WHERE room=? AND id=?').get(room,id);
          if (!row) return end(404);
          res.setHeader('Content-Type',row.mime);
          return end(200,row.data);
        }
        const row = sql.prepare('SELECT version,snapshot FROM rooms WHERE room=?').get(room);
        res.setHeader('Content-Type','application/json');
        res.setHeader('X-Version', String(row?.version ?? 0));
        if (req.headers['x-version'] === String(row?.version ?? 0)) return end(204);
        return end(200,row?.snapshot ?? '{}');
      }
      if (req.method !== 'PUT') return end(405);
      const chunks = [];
      let size = 0;
      for await (const chunk of req) {
        size += chunk.length;
        if (size > 4 * 1024 * 1024) return end(413);
        chunks.push(chunk);
      }
      const body = Buffer.concat(chunks);
      if (id) {
        const mime = req.headers['content-type'];
        if (!['image/jpeg','image/png','image/webp'].includes(mime)) return end(415);
        const result = sql.prepare('INSERT OR IGNORE INTO photos VALUES (?,?,?,?)').run(room,id,mime,body);
        return end(result.changes ? 201 : 409);
      }
      const version = Number(req.headers['x-version']);
      if (!Number.isSafeInteger(version) || version < 0) return end(400);
      const snapshot = body.toString();
      const data = JSON.parse(snapshot);
      if (![data?.issues,data?.assignments,data?.notifications].every(Array.isArray)) return end(400);
      const result = version === 0
        ? sql.prepare('INSERT OR IGNORE INTO rooms VALUES (?,1,?)').run(room,snapshot)
        : sql.prepare('UPDATE rooms SET version=version+1,snapshot=? WHERE room=? AND version=?').run(snapshot,room,version);
      return end(result.changes ? 204 : 409);
    } catch (error) {
      return end(error instanceof SyntaxError ? 400 : 500);
    }
  };
}
