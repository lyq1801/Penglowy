import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";

const rows = (result) => (Array.isArray(result) ? result : result?.items ?? []);

export const categoriesKey = (userId) => ["categories", userId];

// The member's own categories, shaped like the built-in ones.
export function useCategories() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: categoriesKey(user?.id),
    queryFn: async () => {
      const records = rows(await base44.entities.Category.list({ sort: "created_date", limit: 100 }));
      return records.map((record) => ({
        id: record.id,
        label: record.name,
        icon: record.icon || "sparkles",
        color: record.color || "lavender",
        type: record.type === "income" ? "income" : "expense",
        custom: true,
      }));
    },
    enabled: !!user,
    staleTime: 60_000,
  });

  return {
    custom: query.data ?? [],
    isLoading: query.isLoading,
    reload: () => queryClient.invalidateQueries({ queryKey: ["categories"] }),
  };
}