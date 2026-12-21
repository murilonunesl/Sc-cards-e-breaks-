
const SUPABASE_URL = "https://euvqbyiyagiztzzvgnji.supabase.co";
const SUPABASE_KEY = "sb_publishable_NjLaUtW2_tKW1ho7m-yRcg_Dn93kKVk";

const lista = document.getElementById("breaks-list");
const detalhe = document.getElementById("break-detail");
const conteudo = document.getElementById("break-detail-content");
const voltar = document.getElementById("back-to-breaks");

if (!window.supabase) {
  lista.textContent = "Erro: biblioteca do Supabase não carregou.";
  throw new Error("Supabase não encontrado.");
}

const cliente = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

const poteA = [
  "Real Madrid", "Barcelona", "PSG", "Chelsea", "Arsenal",
  "Liverpool", "Bayern de Munique", "Manchester City",
  "Manchester United", "Inter de Milão", "Juventus",
  "Atlético de Madrid", "Borussia Dortmund", "AC Milan",
  "Bayer Leverkusen"
];

const poteB = [
  "Napoli", "AS Monaco", "Galatasaray", "Crystal Palace",
  "SC Braga", "Shakhtar Donetsk", "VfB Stuttgart",
  "RC Strasbourg", "FC Salzburg", "Club Brugge",
  "Dinamo Zagreb", "FC Copenhagen", "Estrela Vermelha",
  "Shamrock Rovers", "FC Kairat Almaty"
];

function escapar(texto) {
  return String(texto ?? "").replace(/[&<>"']/g, caractere => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[caractere]);
}

async function abrirBreak(id, breaks) {
  const item = breaks.find(b => String(b.id) === String(id));
  if (!item) return;

  lista.hidden = true;
  detalhe.hidden = false;

  const imagem = item.image_url
    ? `<img src="${escapar(item.image_url)}" alt="Caixas do break" class="break-product-image">`
    : `<div class="image-placeholder">Imagem das caixas em breve</div>`;

  conteudo.innerHTML = `
    <div class="break-top">
      <button id="back-to-breaks" type="button">
        ← VOLTAR AOS BREAKS
      </button>
    </div>

    <div class="break-product-section">
      ${imagem}
      <div class="break-info">
        <span class="eyebrow">SC CARDS & BREAKS</span>
        <h2>${escapar(item.title)}</h2>
        <p>${escapar(item.description)}</p>
        <div class="break-price">
          R$ ${Number(item.price).toFixed(2).replace(".", ",")}
        </div>
        <p>${item.total_spots} números disponíveis</p>
        <a class="outline-button"
           href="${escapar(item.checklist_url || "#")}"
           target="_blank" rel="noopener">
          VER CHECKLIST
        </a>
      </div>
    </div>

    <section class="break-how">
      <span class="eyebrow">ENTENDA O PROCESSO</span>
      <h3>Como funciona o break?</h3>
      <p>
        Cada número recebe dois times sorteados:
        um do Pote A e outro do Pote B.
        Assim, você participa com duas equipes!
      </p>
    </section>

    <div class="pots-container">
      <section class="pot-card">
        <span class="eyebrow">PRIMEIRO SORTEIO</span>
        <h3>POTE A</h3>
        <ul>${poteA.map(t => `<li>${escapar(t)}</li>`).join("")}</ul>
      </section>

      <section class="pot-card">
        <span class="eyebrow">SEGUNDO SORTEIO</span>
        <h3>POTE B</h3>
        <ul>${poteB.map(t => `<li>${escapar(t)}</li>`).join("")}</ul>
      </section>
    </div>

    <section class="spots-section">
      <span class="eyebrow">GARANTA SUA PARTICIPAÇÃO</span>
      <h3>Escolha seu número</h3>
      <div class="spots-legend">
        <span>🟢 Livre</span>
        <span>🟡 Reservado</span>
        <span>⚫ Pago</span>
      </div>
      <div id="spots-grid">Carregando números...</div>
    </section>

    <section class="related-section">
      <span class="eyebrow">CONTINUE EXPLORANDO</span>
      <h3>Você também pode gostar</h3>
      <div id="related-products">Carregando produtos...</div>
    </section>
  `;

  document.getElementById("back-to-breaks").addEventListener("click", () => {
    detalhe.hidden = true;
    lista.hidden = false;
  });

  const { data: spots, error } = await cliente
    .from("break_spots")
    .select("*")
    .eq("break_id", id)
    .order("spot_number");

  const grade = document.getElementById("spots-grid");

  if (error) {
    grade.textContent = "Não foi possível carregar os números.";
  } else {
    grade.innerHTML = (spots || []).map(vaga => {
      const status = vaga.status === "paid"
        ? "Pago"
        : vaga.status === "reserved"
          ? "Reservado"
          : "Livre";

      const classe = vaga.status === "paid"
        ? "paid"
        : vaga.status === "reserved"
          ? "reserved"
          : "free";

      return `
        <div class="spot-item ${classe}">
          <strong>${vaga.spot_number}</strong>
          <span>${status}</span>
        </div>
      `;
    }).join("");
  }

  carregarProdutosSemelhantes(id);
}


    lista.innerHTML = data.map(item => `
      <article class="break-card">
        ${item.image_url
          ? `<img src="${escapar(item.image_url)}" class="break-cover" alt="Caixas Topps Merlin">`
          : `<div class="image-placeholder">Imagem em breve</div>`
        }
        <h3>${escapar(item.title)}</h3>
        <strong>R$ ${Number(item.price).toFixed(2).replace(".", ",")}</strong>
        <p>${item.total_spots} números disponíveis</p>
        <button class="open-break" data-id="${escapar(item.id)}">
          VER BREAK
        </button>
      </article>
    `).join("");

    document.querySelectorAll(".open-break").forEach(botao => {
      botao.addEventListener("click", () => {
        abrirBreak(botao.dataset.id, data);
      });
    });

  } catch (erro) {
    lista.textContent = "Erro ao carregar: " + erro.message;
  }
}

async function abrirBreak(id, breaks) {
  const item = breaks.find(b => String(b.id) === String(id));
  if (!item) return;

  lista.hidden = true;
  detalhe.hidden = false;

  const imagem = item.image_url
    ? `<img src="${escapar(item.image_url)}" alt="Caixa Topps Merlin" class="break-product-image">`
    : `<div class="image-placeholder">Foto da caixa Topps Merlin será adicionada aqui.</div>`;

  conteudo.innerHTML = `
    ${imagem}
    <h2>${escapar(item.title)}</h2>
    <p>${escapar(item.description)}</p>

    <h3>Como funciona o break?</h3>
    <p>São 15 números disponíveis. Cada número recebe 2 times sorteados:
    1 time do Pote A e 1 time do Pote B.</p>

    <h3>Pote A</h3>
    <ul>${poteA.map(t => `<li>${escapar(t)}</li>`).join("")}</ul>

    <h3>Pote B</h3>
    <ul>${poteB.map(t => `<li>${escapar(t)}</li>`).join("")}</ul>

    <h3>Escolha seu número</h3>
    <div id="spots-grid">Carregando números...</div>

    <h3>Produtos semelhantes</h3>
    <div id="related-products">Carregando produtos...</div>

    <p>
      <a href="${escapar(item.checklist_url || "#")}" target="_blank" rel="noopener">
        Ver checklist
      </a>
    </p>
  `;

  const { data: spots, error } = await cliente
    .from("break_spots")
    .select("*")
    .eq("break_id", id)
    .order("spot_number");

  const grade = document.getElementById("spots-grid");

  if (error) {
    grade.textContent = "Não foi possível carregar os números.";
  } else {
    grade.innerHTML = (spots || []).map(vaga => `
      <div class="spot-item">
        <strong>${vaga.spot_number}</strong>
        <span>${vaga.status === "paid" ? "Pago" :
          vaga.status === "reserved" ? "Reservado" : "Livre"}</span>
      </div>
    `).join("");
  }

  carregarProdutosSemelhantes(id);
}

async function carregarProdutosSemelhantes(idAtual) {
  const area = document.getElementById("related-products");

  const { data: breaks } = await cliente
    .from("breaks")
    .select("id,title,price")
    .eq("status", "open")
    .neq("id", idAtual);

  const { data: cards } = await cliente
    .from("cards")
    .select("title,price")
    .eq("status", "published");

  const produtos = [
    ...(breaks || []).map(p => ({ ...p, tipo: "Break" })),
    ...(cards || []).map(p => ({ ...p, tipo: "Card" }))
  ];

  area.innerHTML = produtos.length
    ? produtos.map(p => `
      <div class="related-item">
        <strong>${escapar(p.title)}</strong>
        <p>${p.tipo} • R$ ${Number(p.price).toFixed(2).replace(".", ",")}</p>
      </div>
    `).join("")
    : "<p>Em breve teremos novos cards e breaks!</p>";
}

voltar.addEventListener("click", () => {
  detalhe.hidden = true;
  lista.hidden = false;
});

carregarBreaks();
const authPanel = document.getElementById("auth-panel");
const adminPanel = document.getElementById("admin-panel");
const loginButton = document.getElementById("loginButton");
const authMessage = document.getElementById("auth-message");

loginButton.addEventListener("click", () => {
  authPanel.hidden = !authPanel.hidden;
});

document.getElementById("auth-close").addEventListener("click", () => {
  authPanel.hidden = true;
});

async function entrarNaConta() {
  const email = document.getElementById("auth-email").value.trim();
  const password = document.getElementById("auth-password").value;

  authMessage.textContent = "Verificando acesso...";

  const { data, error } = await cliente.auth.signInWithPassword({
    email,
    password
  });

  if (error) {
    authMessage.textContent = "Erro: " + error.message;
    return;
  }

  const { data: admin, error: adminError } =
    await cliente.rpc("is_admin");

  if (adminError) {
    authMessage.textContent = "Erro ao verificar administrador.";
    return;
  }

  authPanel.hidden = true;

  if (admin === true) {
    adminPanel.hidden = false;
    authMessage.textContent = "Acesso administrativo autorizado!";
  } else {
    authMessage.textContent = "Login realizado! Área de cliente em construção.";
  }
}

document.getElementById("login-submit").addEventListener(
  "click", entrarNaConta
);

document.getElementById("register-submit").addEventListener(
  "click", async () => {
    const email = document.getElementById("auth-email").value.trim();
    const password = document.getElementById("auth-password").value;

    authMessage.textContent = "Criando conta...";

    const { error } = await cliente.auth.signUp({
      email,
      password
    });

    authMessage.textContent = error
      ? "Erro: " + error.message
      : "Cadastro enviado! Confira seu e-mail para confirmar a conta.";
  }
);

