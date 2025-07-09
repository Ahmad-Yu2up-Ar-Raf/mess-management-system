import { unstable_cache } from "@/lib/unstable-cache";
import * as schema from "@/db/schema";
import { querisType } from "@/types";
import { and, eq, ilike } from "drizzle-orm";
import { db } from "@/db";

// Interface untuk struktur data yang sesuai dengan CommandSearch
interface SearchItem {
  title: string;
  url: string;
}

interface SearchSection {
  title: string;
  items: SearchItem[];
}

interface SearchResponse {
  success: boolean;
  data: SearchSection[];
  error?: string;
}

export async function SearchData({ user, searchInput }: querisType): Promise<SearchResponse> {
  // CONDITIONAL EXECUTION: Hanya jalankan jika ada search query
  if (!searchInput?.search || searchInput.search.trim() === '') {
    console.log('No search query provided, skipping database query');
    return {
      success: true,
      data: []
    };
  }

  const searchTerm = searchInput.search.trim();
  
  // Jika search term terlalu pendek, skip query untuk performa
  if (searchTerm.length < 2) {
    console.log('Search term too short, skipping query');
    return {
      success: true,
      data: []
    };
  }

  return unstable_cache(
    async (): Promise<SearchResponse> => {
      try {
        console.log('Executing search with term:', searchTerm);
        
        const Room = schema.rooms;
        const mess = schema.mess;
        const employee = schema.employes;

        const searchPattern = `%${searchTerm}%`;
        
        // Filter conditions
        const searchRoom = ilike(Room.name, searchPattern);
        const searchEmploye = ilike(employee.name, searchPattern);
        const searchMess = ilike(mess.name, searchPattern);
        
        const userFilterRooms = eq(Room.userId, user!.id);
        const userFilterEmploye = eq(employee.userId, user!.id);
        const userFilterMess = eq(mess.userId, user!.id);

        const whereRooms = and(searchRoom, userFilterRooms);
        const whereEmploye = and(searchEmploye, userFilterEmploye);
        const whereMess = and(searchMess, userFilterMess);

        const data = await db.transaction(async (tx) => {
          // Query employees
          const employeeQuery = await tx
            .select({ 
              id: employee.id,
              name: employee.name,
            })
            .from(employee)
            .where(whereEmploye)
            .limit(5);

          // Query mess
          const messQuery = await tx
            .select({     
              id: mess.id,
              name: mess.name,
            })
            .from(mess)
            .where(whereMess)
            .limit(5);

          // Query rooms
          const roomQuery = await tx
            .select({ 
              id: Room.id,
              name: Room.name,
            })
            .from(Room)
            .where(whereRooms)
            .limit(5);

          // Transform data ke format SearchSection[] yang sesuai dengan CommandSearch
          const sections: SearchSection[] = [];

          // Tambahkan section Employees jika ada data
          if (employeeQuery.length > 0) {
            sections.push({
              title: "Employees",
              items: employeeQuery.map(emp => ({
                title: emp.name,
                url: `/dashboard/employe/${emp.id}`
              }))
            });
          }

          // Tambahkan section Mess jika ada data
          if (messQuery.length > 0) {
            sections.push({
              title: "Mess",
              items: messQuery.map(m => ({
                title: m.name,
                url: `/dashboard/mess/${m.id}`
              }))
            });
          }

          // Tambahkan section Rooms jika ada data
          if (roomQuery.length > 0) {
            sections.push({
              title: "Rooms",
              items: roomQuery.map(room => ({
                title: room.name,
                url: `/dashboard/rooms/${room.id}`
              }))
            });
          }

          return sections;
        });

        console.log('Search results:', {
          sectionsCount: data.length,
          totalItems: data.reduce((acc, section) => acc + section.items.length, 0)
        });

        return {
          success: true,
          data
        };

      } catch (error) {
        console.error('Search Data Error:', error);
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Search failed',
          data: []
        };
      }
    },
    [`search-${user!.id}-${searchTerm}`],
    {
      revalidate: 60, // Cache lebih lama untuk performa
      tags: [`user-${user!.id}`, "search"],
    },
  )();
}