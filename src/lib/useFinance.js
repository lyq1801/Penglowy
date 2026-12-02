import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";

const rows = (result) => (Array.isArray(result) ? result : result?.items ?? []);

export const blankProfile = (user) => ({
  display_name: user?.full_name || user?.email?.split("@")[0] || "Friend",
  currency: "MYR",
  monthly_income: 0,
  monthly_budget: 0,
  category_budgets: {},
  savings_goal: 0,
  pet_name: "Mochi",
  pet_variant: "classic",
  pet_level: 1,
  pet_xp: 0,
  pet_bond: 0,
  coins: 0,
  owned_items: [],
  equipped: {},
  food_inventory: {},
  streak: 0,
  onboarding_complete: false,
});

export const financeKey = (userId) => ["finance", userId];

async function fetchFinance(user) {
  const [profileRows, transactionPage] = await Promise.all([
    base44.entities.Profile.filter({ created_by_id: user.id }),
    base44.entities.Transaction.filter({}, { sort: "-date", limit: 500 }),
  ]);
  let profile = rows(profileRows)[0];
  if (!profile) profile = await base44.entities.Profile.create(blankProfile(user));
  return { profile, transactions: rows(transactionPage) };
}

// One shared read for the whole app: the profile, the pet and the ledger.
// Every page reads the same query key, so switching tabs reuses the fetch.
export function useFinance() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const key = financeKey(user?.id);

  const query = useQuery({
    queryKey: key,
    queryFn: () => fetchFinance(user),
    enabled: !!user,
    staleTime: 30_000,
  });

  const profile = query.data?.profile;

  const reload = () => queryClient.invalidateQueries({ queryKey: ["finance"] });

  const updateProfile = async (patch) => {
    if (!profile) return;
    queryClient.setQueryData(key, (old) => (old ? { ...old, profile: { ...old.profile, ...patch } } : old));
    try {
      await base44.entities.Profile.update(profile.id, patch);
    } catch (error) {
      await reload();
      throw error;
    }
  };

  return {
    ...query,
    profile,
    transactions: query.data?.transactions ?? [],
    reload,
    updateProfile,
  };
}

// The companion conversation, kept out of the finance read so chat history
// never loads on the dashboard.
export function useCompanion() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const key = ["chat", user?.id];

  const query = useQuery({
    queryKey: key,
    queryFn: async () => rows(await base44.entities.ChatMessage.list({ sort: "created_date", limit: 60 })),
    enabled: !!user,
    staleTime: 10_000,
  });

  return {
    messages: query.data ?? [],
    isLoading: query.isLoading,
    append: (message) => queryClient.setQueryData(key, (old) => [...(old ?? []), message]),
    reload: () => queryClient.invalidateQueries({ queryKey: ["chat"] }),
    clear: async () => {
      await base44.entities.ChatMessage.deleteMany({});
      queryClient.setQueryData(key, []);
    },
  };
}