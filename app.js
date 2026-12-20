const SUPABASE_URL = "https://euvqbyiyagiztzzvgnji.supabase.co";
const SUPABASE_KEY = "sb_publishable_NjLaUtW2_tKW1ho7m-yRcg_Dn93kKVk";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

console.log("SC CARDS E BREAKS conectado ao Supabase!");

async function carregarBreaks() {
  const { data, error } = await supabaseClient
    .from("breaks")
    .select("*")
    .eq("status", "open");

  if (error) {
    console.error("Erro ao carregar breaks:", error);
    return [];
  }

  return data;
}
