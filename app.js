const SUPABASE_URL = "https://euvqbyiyagiztzzvgnji.supabase.co";
console.log("URL Supabase:", SUPABASE_URL);
console.log("Biblioteca carregada:", !!window.supabase);
const SUPABASE_KEY = "sb_publishable_NjLaUtW2_tKW1ho7m-yRcg_Dn93kKVk";

const lista = document.getElementById("breaks-list");

async function carregarBreaks() {
  try {
    if (!window.supabase) {
      throw new Error("Biblioteca Supabase não carregou.");
    }

    const cliente = window.supabase.createClient(
      SUPABASE_URL,
      SUPABASE_KEY
    );

    lista.textContent = "Conectando ao banco...";

    const { data, error } = await cliente
      .from("breaks")
      .select("*")
      .eq("status", "open");

    if (error) throw error;

    if (!data || data.length === 0) {
      lista.textContent = "Nenhum break aberto.";
      return;
    }

    lista.innerHTML = data.map(item => `
      <article class="break-card">
        <h3>${item.title}</h3>
        <p>${item.description || ""}</p>
        <strong>R$ ${Number(item.price).toFixed(2).replace(".", ",")}</strong>
        <p>${item.total_spots} vagas no total</p>
      </article>
    `).join("");

  } catch (erro) {
    lista.textContent = "Erro ao carregar: " + erro.message;
  }
}

carregarBreaks();
