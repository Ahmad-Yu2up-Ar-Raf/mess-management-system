import { db } from "@/db";
import * as schema from "@/db/schema";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const page = Number(searchParams.get("page") || "1");
  const limit = Number(searchParams.get("limit") || "10");
  const tableName = searchParams.get("table");
  
  // Validasi input
  if (!tableName) {
    return Response.json({ error: "Table parameter is required" }, { status: 400 });
  }
  
  if (isNaN(page) || page < 1) {
    return Response.json({ error: "Invalid page number" }, { status: 400 });
  }
  
  if (isNaN(limit) || limit < 1) {
    return Response.json({ error: "Invalid limit" }, { status: 400 });
  }

  const offset = (page - 1) * limit;
  
  try {
    // Pilih tabel berdasarkan nama
    const selectedTable = getTableByName(tableName);
    
    if (!selectedTable) {
      return Response.json({ error: `Table '${tableName}' not found` }, { status: 404 });
    }
    
    // Query data dari tabel yang dipilih
    const data = await db
      .select()
      .from(selectedTable)
      .limit(limit)
      .offset(offset);
      
    return Response.json({ data });
  } catch (error) {
    console.error("Database error:", error);
    return Response.json({ error: "Database error occurred" }, { status: 500 });
  }
}

// Helper function untuk mendapatkan tabel berdasarkan nama
function getTableByName(tableName: string) {
  const tables: Record<string, any> = {
    profiles: schema.profiles,
    employes: schema.employes,
    beds: schema.beds,
    mess: schema.mess,
    rooms: schema.rooms,
    users: schema.usersInAuth
  };
  
  return tables[tableName];
}