import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';



import * as schema  from "./schema"; 
// Simpan instance di globalThis agar tidak dibuat ulang setiap hot-reload
declare global {
  var _db: ReturnType<typeof drizzle> | undefined;
}

function getDatabase() {
  if (!global._db) {
    // Inisiasi koneksi Postgres sekali saja
    const client = postgres(process.env.DATABASE_URL!, {
      prepare: false,        // nonaktifkan prepared statements
      max: 1,               // batasi 1 koneksi per client
      connect_timeout: 30,  // waktu tunggu koneksi (detik)
      idle_timeout: 300,    // waktu timeout idle (detik)
    //   ssl: { rejectUnauthorized: true, ca: fs.readFileSync('prod-ca.crt') } // jika perlu SSL kustom
    });
    global._db = drizzle(client , {schema});
  }
  return global._db;
}

export const db = getDatabase();
