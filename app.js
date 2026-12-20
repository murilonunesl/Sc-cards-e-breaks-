const SUPABASE_URL = "https://euvqbyiyagiztzzvgnji.supabase.co";
const SUPABASE_KEY = "sb_publishable_NjLaUtW2_tKW1ho7m-yRcg_Dn93kKVk";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

async function carregarBreaks() {
  const lista = document.getElementById("breaks-list");

  lista.innerHTML = "<p>Carregando breaks...</p>";

  const { data, error } = await supabaseClient
    .from("breaks")
    .select("*")
    .eq("status", "open");

  if (error) {
    lista.innerHTML = "<p>Não foi possível carregar os breaks.</p>";
    console.error(error);
    return;
  }

  if (!data.length) {
    lista.innerHTML = "<p>Nenhum break aberto no momento.</p>";
    return;
  }

  lista.innerHTML = data.map(breakItem => `
    <article class="break-card">
      <h3>${breakItem.title}</h3>
      <p>${breakItem.description || ""}</p>
      <strong>R$ ${Number(breakItem.price).toFixed(2).replace(".", ",")}</strong>
      <p>${breakItem.total_spots} vagas disponíveis no total</p>
    </article>
  `).join("");
}

carregarBreaks();
