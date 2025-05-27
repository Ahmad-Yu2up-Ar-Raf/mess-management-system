import { db } from "@/db";
import * as schema from "@/db/schema";
import { unstable_cache } from "next/cache";
import { and, eq } from "drizzle-orm";
import { getUser } from "@/queries/user";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = Number(searchParams.get("page") || "1");
    const limit = Number(searchParams.get("limit") || "10");
    const tableName = searchParams.get("table");
    const filterByStatus = searchParams.get("status");
    const filterByCapacity = searchParams.get("capacity");
    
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
    const selectedTable = getTableByName(tableName);
    
    if (!selectedTable) {
      return Response.json({ error: `Table '${tableName}' not found` }, { status: 404 });
    }

    // Get user - selalu diperlukan untuk filter berdasarkan user

    const user = await getUser();
    try {
      if (!user) {
        return Response.json({ error: "User not authenticated" }, { status: 401 });
      }
    } catch (error) {
      console.error("Failed to get user:", error);
      return Response.json({ error: "Failed to get user" }, { status: 401 });
    }

    // Build where conditions
    const userId = eq(selectedTable.userId, user.id);
    const statusCondition = filterByStatus ? eq(selectedTable.status, filterByStatus) : undefined;
    const capacityCondition = filterByCapacity ? eq(selectedTable.statusCapacity, filterByCapacity) : undefined;
    const whereConditions = and(userId, statusCondition, capacityCondition);

    // Fetch data function
    const fetchData = async () => {
      try {
        const query = db.select().from(selectedTable).where(whereConditions);
        const data = await query.limit(limit).offset(offset);
        
        return {
          data,
          pagination: {
            page,
            limit,
            offset,
            total: data.length
          }
        };
      } catch (dbError) {
        console.error("Database query error:", dbError);
        throw dbError;
      }
    };

    // Execute query (tanpa cache untuk sementara untuk debugging)
    const result = await fetchData();
    return Response.json(result);

  } catch (error) {
    console.error("API Route Error:", error);
    return Response.json({ 
      error: "Internal server error",
      details: process.env.NODE_ENV === 'development' ? error : undefined
    }, { status: 500 });
  }
}

// Helper function untuk mendapatkan tabel berdasarkan nama
function getTableByName(tableName: string) {
  const tables: Record<string, any> = {
    employes: schema.employes,
    inventory_room: schema.inventoryRoom,
    mess: schema.mess,
    rooms: schema.rooms,
  };
  
  return tables[tableName];
}