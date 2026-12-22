const SUPABASE_URL = "https://euvqbyiyagiztzzvgnji.supabase.co";
const SUPABASE_KEY = "sb_publishable_NjLaUtW2_tKW1ho7m-yRcg_Dn93kKVk";

const lista = document.getElementById("breaks-list");
const detalhe = document.getElementById("break-detail");
const conteudo = document.getElementById("break-detail-content");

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

function formatarPreco(valor) {
  return Number(valor || 0).toFixed(2).replace(".", ",");
}

// FECHAR A TELA DO BREAK
function fecharBreak(destino = "breaks") {
  detalhe.hidden = true;
  lista.hidden = false;
  document.body.classList.remove("break-open");

  if (destino === "inicio") {
    window.scrollTo({ top: 0, behavior: "smooth" });
  } else {
    lista.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

// CARREGAR BREAKS
async function carregarBreaks() {
  lista.textContent = "Carregando breaks...";

  try {
    const { data, error } = await cliente
      .from("breaks")
      .select("*")
      .eq("status", "open");

    if (error) throw error;

    if (!data || data.length === 0) {
      lista.textContent = "Nenhum break aberto no momento.";
      return;
    }

    lista.innerHTML = data.map(item => `
      <article class="break-card">
        ${item.image_url
          ? `<img src="${escapar(item.image_url)}"
              class="break-cover" alt="Caixas do break">`
          : `<div class="image-placeholder">Imagem em breve</div>`
        }

        <h3>${escapar(item.title)}</h3>

        <strong>R$ ${formatarPreco(item.price)}</strong>

        <p>${item.total_spots} números disponíveis</p>

        <button class="open-break" data-id="${escapar(item.id)}" type="button">
          VER BREAK
        </button>
      </article>
    `).join("");

    lista.querySelectorAll(".open-break").forEach(botao => {
      botao.addEventListener("click", () => {
        abrirBreak(botao.dataset.id, data);
      });
    });

  } catch (erro) {
    lista.textContent = "Erro ao carregar: " + erro.message;
    console.error("Erro nos breaks:", erro);
  }
}

// ABRIR DETALHES DO BREAK
async function abrirBreak(id, breaks) {
  const item = breaks.find(b => String(b.id) === String(id));
  if (!item) return;

  lista.hidden = true;
  detalhe.hidden = false;
  document.body.classList.add("break-open");

  detalhe.scrollTop = 0;

  const imagem = item.image_url
    ? `<img src="${escapar(item.image_url)}"
        alt="Caixas do break" class="break-product-image">`
    : `<div class="image-placeholder">Imagem das caixas em breve</div>`;

  conteudo.innerHTML = `
    <div class="break-top">
      <div class="break-navigation">
        <button id="go-home" type="button">← INÍCIO</button>
        <button id="back-to-breaks" type="button">← VOLTAR AOS BREAKS</button>
      </div>
    </div>

    <div class="break-product-section">
      ${imagem}

      <div class="break-info">
        <span class="eyebrow">SC CARDS & BREAKS</span>
        <h2>${escapar(item.title)}</h2>
        <p>${escapar(item.description)}</p>

        <div class="break-price">
          R$ ${formatarPreco(item.price)}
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
        <ul>
          ${poteA.map(t => `<li>${escapar(t)}</li>`).join("")}
        </ul>
      </section>

      <section class="pot-card">
        <span class="eyebrow">SEGUNDO SORTEIO</span>
        <h3>POTE B</h3>
        <ul>
          ${poteB.map(t => `<li>${escapar(t)}</li>`).join("")}
        </ul>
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

  document.getElementById("go-home")
    .addEventListener("click", () => fecharBreak("inicio"));

  document.getElementById("back-to-breaks")
    .addEventListener("click", () => fecharBreak("breaks"));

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
          <strong>${escapar(vaga.spot_number)}</strong>
          <span>${status}</span>
        </div>
      `;
    }).join("");
  }

  carregarProdutosSemelhantes(id);
}

// PRODUTOS SEMELHANTES
async function carregarProdutosSemelhantes(idAtual) {
  const area = document.getElementById("related-products");

  try {
    const { data: breaks, error: erroBreaks } = await cliente
      .from("breaks")
      .select("id,title,price")
      .eq("status", "open")
      .neq("id", idAtual);

    if (erroBreaks) throw erroBreaks;

    const { data: cards, error: erroCards } = await cliente
      .from("cards")
      .select("title,price")
      .eq("status", "published");

    if (erroCards) throw erroCards;

    const produtos = [
      ...(breaks || []).map(p => ({ ...p, tipo: "Break" })),
      ...(cards || []).map(p => ({ ...p, tipo: "Card" }))
    ];

    area.innerHTML = produtos.length
      ? produtos.map(p => `
          <div class="related-item">
            <strong>${escapar(p.title)}</strong>
            <p>${p.tipo} • R$ ${formatarPreco(p.price)}</p>
          </div>
        `).join("")
      : "<p>Em breve teremos novos cards e breaks!</p>";

  } catch (erro) {
    area.textContent = "Não foi possível carregar os produtos.";
    console.error("Erro nos produtos:", erro);
  }
}

// LOGIN E ADMINISTRAÇÃO
const authPanel = document.getElementById("auth-panel");
const adminPanel = document.getElementById("admin-panel");
const loginButton = document.getElementById("loginButton");
const authMessage = document.getElementById("auth-message");

let adminSelectedSpot = null;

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

  const { error } = await cliente.auth.signInWithPassword({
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
    await carregarPainelAdmin();
  } else {
    authMessage.textContent =
      "Login realizado! Área de cliente em construção.";
  }
}

document.getElementById("login-submit")
  .addEventListener("click", entrarNaConta);

document.getElementById("register-submit")
  .addEventListener("click", async () => {
    const email = document.getElementById("auth-email").value.trim();
    const password = document.getElementById("auth-password").value;

    authMessage.textContent = "Criando conta...";

    const { error } = await cliente.auth.signUp({
      email,
      password
    });

    authMessage.textContent = error
      ? "Erro: " + error.message
      : "Cadastro enviado! Confira seu e-mail.";
  });

// ABAS DO PAINEL
document.querySelectorAll(".admin-tab").forEach(botao => {
  botao.addEventListener("click", () => {
    document.querySelectorAll(".admin-tab").forEach(b => {
      b.classList.remove("active");
    });

    document.querySelectorAll(".admin-view").forEach(view => {
      view.hidden = true;
    });

    botao.classList.add("active");

    const view = document.getElementById(
      "admin-" + botao.dataset.view + "-view"
    );

    if (view) view.hidden = false;
  });
});

// CARREGAR BREAKS NO PAINEL
async function carregarPainelAdmin() {
  const { data, error } = await cliente
    .from("breaks")
    .select("id,title,status")
    .order("created_at", { ascending: false });

  const listaAdmin = document.getElementById("admin-breaks-list");
  const seletor = document.getElementById("admin-break-select");

  if (error) {
    listaAdmin.textContent = "Erro: " + error.message;
    return;
  }

  seletor.innerHTML = '<option value="">Selecione um break</option>';

  (data || []).forEach(item => {
    const opcao = document.createElement("option");
    opcao.value = item.id;
    opcao.textContent = item.title;
    seletor.appendChild(opcao);
  });

  listaAdmin.innerHTML = (data || []).map(item => `
    <div class="admin-break-item">
      <strong>${escapar(item.title)}</strong>
      <span>${escapar(item.status)}</span>
    </div>
  `).join("");
}

// CARREGAR NÚMEROS
async function carregarNumerosAdmin() {
  const seletor = document.getElementById("admin-break-select");
  const grade = document.getElementById("admin-spots-grid");

  if (!seletor || !grade) return;

  const breakId = seletor.value;

  if (!breakId) {
    grade.textContent = "Selecione um break.";
    return;
  }

  grade.textContent = "Carregando números...";

  const { data, error } = await cliente
    .from("break_spots")
    .select("id,spot_number,status")
    .eq("break_id", breakId)
    .order("spot_number");

  if (error) {
    grade.textContent = "Erro: " + error.message;
    return;
  }

  grade.innerHTML = "";

  (data || []).forEach(spot => {
    const botao = document.createElement("button");

    botao.type = "button";
    botao.className = "admin-spot " + spot.status;

    const status = spot.status === "paid"
      ? "PAGO"
      : spot.status === "reserved"
      ? "RESERVADO"
      : "LIVRE";

    botao.innerHTML = `
      <strong>${escapar(spot.spot_number)}</strong>
      <small>${status}</small>
    `;

    botao.addEventListener("click", () => {
      adminSelectedSpot = spot;

      const editor = document.getElementById(
        "admin-reservation-editor"
      );

      const titulo = document.getElementById(
        "admin-selected-spot"
      );

      const nome = document.getElementById(
        "admin-reserved-name"
      );

      if (titulo) {
        titulo.textContent = "Número " + spot.spot_number;
      }

      if (nome) nome.value = "";
      if (editor) editor.hidden = false;
    });

    grade.appendChild(botao);
  });
}

// INICIAR SITE
carregarBreaks();

// ATIVAR SELETOR
document.getElementById("admin-break-select")
  ?.addEventListener("change", carregarNumerosAdmin);

// SAIR DO PAINEL
document.getElementById("admin-logout")
  ?.addEventListener("click", async () => {
    await cliente.auth.signOut();
    adminPanel.hidden = true;
    authPanel.hidden = true;
  });
const SUPABASE_URL = "https://euvqbyiyagiztzzvgnji.supabase.co";
const SUPABASE_KEY = "sb_publishable_NjLaUtW2_tKW1ho7m-yRcg_Dn93kKVk";

const lista = document.getElementById("breaks-list");
const detalhe = document.getElementById("break-detail");
const conteudo = document.getElementById("break-detail-content");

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

function formatarPreco(valor) {
  return Number(valor || 0).toFixed(2).replace(".", ",");
}

// FECHAR A TELA DO BREAK
function fecharBreak(destino = "breaks") {
  detalhe.hidden = true;
  lista.hidden = false;
  document.body.classList.remove("break-open");

  if (destino === "inicio") {
    window.scrollTo({ top: 0, behavior: "smooth" });
  } else {
    lista.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

// CARREGAR BREAKS
async function carregarBreaks() {
  lista.textContent = "Carregando breaks...";

  try {
    const { data, error } = await cliente
      .from("breaks")
      .select("*")
      .eq("status", "open");

    if (error) throw error;

    if (!data || data.length === 0) {
      lista.textContent = "Nenhum break aberto no momento.";
      return;
    }

    lista.innerHTML = data.map(item => `
      <article class="break-card">
        ${item.image_url
          ? `<img src="${escapar(item.image_url)}"
              class="break-cover" alt="Caixas do break">`
          : `<div class="image-placeholder">Imagem em breve</div>`
        }

        <h3>${escapar(item.title)}</h3>

        <strong>R$ ${formatarPreco(item.price)}</strong>

        <p>${item.total_spots} números disponíveis</p>

        <button class="open-break" data-id="${escapar(item.id)}" type="button">
          VER BREAK
        </button>
      </article>
    `).join("");

    lista.querySelectorAll(".open-break").forEach(botao => {
      botao.addEventListener("click", () => {
        abrirBreak(botao.dataset.id, data);
      });
    });

  } catch (erro) {
    lista.textContent = "Erro ao carregar: " + erro.message;
    console.error("Erro nos breaks:", erro);
  }
}

// ABRIR DETALHES DO BREAK
async function abrirBreak(id, breaks) {
  const item = breaks.find(b => String(b.id) === String(id));
  if (!item) return;

  lista.hidden = true;
  detalhe.hidden = false;
  document.body.classList.add("break-open");

  detalhe.scrollTop = 0;

  const imagem = item.image_url
    ? `<img src="${escapar(item.image_url)}"
        alt="Caixas do break" class="break-product-image">`
    : `<div class="image-placeholder">Imagem das caixas em breve</div>`;

  conteudo.innerHTML = `
    <div class="break-top">
      <div class="break-navigation">
        <button id="go-home" type="button">← INÍCIO</button>
        <button id="back-to-breaks" type="button">← VOLTAR AOS BREAKS</button>
      </div>
    </div>

    <div class="break-product-section">
      ${imagem}

      <div class="break-info">
        <span class="eyebrow">SC CARDS & BREAKS</span>
        <h2>${escapar(item.title)}</h2>
        <p>${escapar(item.description)}</p>

        <div class="break-price">
          R$ ${formatarPreco(item.price)}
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
        <ul>
          ${poteA.map(t => `<li>${escapar(t)}</li>`).join("")}
        </ul>
      </section>

      <section class="pot-card">
        <span class="eyebrow">SEGUNDO SORTEIO</span>
        <h3>POTE B</h3>
        <ul>
          ${poteB.map(t => `<li>${escapar(t)}</li>`).join("")}
        </ul>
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

  document.getElementById("go-home")
    .addEventListener("click", () => fecharBreak("inicio"));

  document.getElementById("back-to-breaks")
    .addEventListener("click", () => fecharBreak("breaks"));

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
          <strong>${escapar(vaga.spot_number)}</strong>
          <span>${status}</span>
        </div>
      `;
    }).join("");
  }

  carregarProdutosSemelhantes(id);
}

// PRODUTOS SEMELHANTES
async function carregarProdutosSemelhantes(idAtual) {
  const area = document.getElementById("related-products");

  try {
    const { data: breaks, error: erroBreaks } = await cliente
      .from("breaks")
      .select("id,title,price")
      .eq("status", "open")
      .neq("id", idAtual);

    if (erroBreaks) throw erroBreaks;

    const { data: cards, error: erroCards } = await cliente
      .from("cards")
      .select("title,price")
      .eq("status", "published");

    if (erroCards) throw erroCards;

    const produtos = [
      ...(breaks || []).map(p => ({ ...p, tipo: "Break" })),
      ...(cards || []).map(p => ({ ...p, tipo: "Card" }))
    ];

    area.innerHTML = produtos.length
      ? produtos.map(p => `
          <div class="related-item">
            <strong>${escapar(p.title)}</strong>
            <p>${p.tipo} • R$ ${formatarPreco(p.price)}</p>
          </div>
        `).join("")
      : "<p>Em breve teremos novos cards e breaks!</p>";

  } catch (erro) {
    area.textContent = "Não foi possível carregar os produtos.";
    console.error("Erro nos produtos:", erro);
  }
}

// LOGIN E ADMINISTRAÇÃO
const authPanel = document.getElementById("auth-panel");
const adminPanel = document.getElementById("admin-panel");
const loginButton = document.getElementById("loginButton");
const authMessage = document.getElementById("auth-message");

let adminSelectedSpot = null;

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

  const { error } = await cliente.auth.signInWithPassword({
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
    await carregarPainelAdmin();
  } else {
    authMessage.textContent =
      "Login realizado! Área de cliente em construção.";
  }
}

document.getElementById("login-submit")
  .addEventListener("click", entrarNaConta);

document.getElementById("register-submit")
  .addEventListener("click", async () => {
    const email = document.getElementById("auth-email").value.trim();
    const password = document.getElementById("auth-password").value;

    authMessage.textContent = "Criando conta...";

    const { error } = await cliente.auth.signUp({
      email,
      password
    });

    authMessage.textContent = error
      ? "Erro: " + error.message
      : "Cadastro enviado! Confira seu e-mail.";
  });

// ABAS DO PAINEL
document.querySelectorAll(".admin-tab").forEach(botao => {
  botao.addEventListener("click", () => {
    document.querySelectorAll(".admin-tab").forEach(b => {
      b.classList.remove("active");
    });

    document.querySelectorAll(".admin-view").forEach(view => {
      view.hidden = true;
    });

    botao.classList.add("active");

    const view = document.getElementById(
      "admin-" + botao.dataset.view + "-view"
    );

    if (view) view.hidden = false;
  });
});

// CARREGAR BREAKS NO PAINEL
async function carregarPainelAdmin() {
  const { data, error } = await cliente
    .from("breaks")
    .select("id,title,status")
    .order("created_at", { ascending: false });

  const listaAdmin = document.getElementById("admin-breaks-list");
  const seletor = document.getElementById("admin-break-select");

  if (error) {
    listaAdmin.textContent = "Erro: " + error.message;
    return;
  }

  seletor.innerHTML = '<option value="">Selecione um break</option>';

  (data || []).forEach(item => {
    const opcao = document.createElement("option");
    opcao.value = item.id;
    opcao.textContent = item.title;
    seletor.appendChild(opcao);
  });

  listaAdmin.innerHTML = (data || []).map(item => `
    <div class="admin-break-item">
      <strong>${escapar(item.title)}</strong>
      <span>${escapar(item.status)}</span>
    </div>
  `).join("");
}

// CARREGAR NÚMEROS
async function carregarNumerosAdmin() {
  const seletor = document.getElementById("admin-break-select");
  const grade = document.getElementById("admin-spots-grid");

  if (!seletor || !grade) return;

  const breakId = seletor.value;

  if (!breakId) {
    grade.textContent = "Selecione um break.";
    return;
  }

  grade.textContent = "Carregando números...";

  const { data, error } = await cliente
    .from("break_spots")
    .select("id,spot_number,status")
    .eq("break_id", breakId)
    .order("spot_number");

  if (error) {
    grade.textContent = "Erro: " + error.message;
    return;
  }

  grade.innerHTML = "";

  (data || []).forEach(spot => {
    const botao = document.createElement("button");

    botao.type = "button";
    botao.className = "admin-spot " + spot.status;

    const status = spot.status === "paid"
      ? "PAGO"
      : spot.status === "reserved"
      ? "RESERVADO"
      : "LIVRE";

    botao.innerHTML = `
      <strong>${escapar(spot.spot_number)}</strong>
      <small>${status}</small>
    `;

    botao.addEventListener("click", () => {
      adminSelectedSpot = spot;

      const editor = document.getElementById(
        "admin-reservation-editor"
      );

      const titulo = document.getElementById(
        "admin-selected-spot"
      );

      const nome = document.getElementById(
        "admin-reserved-name"
      );

      if (titulo) {
        titulo.textContent = "Número " + spot.spot_number;
      }

      if (nome) nome.value = "";
      if (editor) editor.hidden = false;
    });

    grade.appendChild(botao);
  });
}

// INICIAR SITE
carregarBreaks();

// ATIVAR SELETOR
document.getElementById("admin-break-select")
  ?.addEventListener("change", carregarNumerosAdmin);

// SAIR DO PAINEL
document.getElementById("admin-logout")
  ?.addEventListener("click", async () => {
    await cliente.auth.signOut();
    adminPanel.hidden = true;
    authPanel.hidden = true;
  });

// FORMULÁRIO DE CADASTRO DE CARDS
const botaoNovoCard = document.getElementById("admin-new-card");
const formularioCard = document.getElementById("admin-card-form");
const botaoCancelarCard = document.getElementById("admin-cancel-card");

if (botaoNovoCard && formularioCard && botaoCancelarCard) {
  botaoNovoCard.addEventListener("click", () => {
    formularioCard.removeAttribute("hidden");
    formularioCard.style.setProperty("display", "block", "important");
    botaoNovoCard.hidden = true;
  });

  botaoCancelarCard.addEventListener("click", () => {
    formularioCard.setAttribute("hidden", "");
    formularioCard.style.removeProperty("display");
    botaoNovoCard.hidden = false;
  });
}
// SALVAR CARD NO SUPABASE
document.getElementById("admin-save-card")
  ?.addEventListener("click", async () => {
    const titulo = document.getElementById("card-title").value.trim();
    const descricao = document.getElementById("card-description").value.trim();
    const preco = document.getElementById("card-price").value;
    const imagem = document.getElementById("card-image").value.trim();
    const status = document.getElementById("card-status").value;
    const mensagem = document.getElementById("admin-card-message");

    if (!titulo || preco === "") {
      mensagem.textContent = "Preencha o nome e o preço do card.";
      return;
    }

    mensagem.textContent = "Salvando card...";

    const { error } = await cliente.from("cards").insert({
      title: titulo,
      description: descricao,
      price: Number(preco),
      image_url: imagem || null,
      status: status
    });

    if (error) {
      mensagem.textContent = "Erro ao salvar: " + error.message;
      return;
    }

    mensagem.textContent = "Card salvo com sucesso!";

    document.getElementById("card-title").value = "";
    document.getElementById("card-description").value = "";
    document.getElementById("card-price").value = "";
    document.getElementById("card-image").value = "";
  });
// MOSTRAR CARDS NA LOJA
async function carregarCardsLoja() {
  const secao = document.getElementById("cards");
  if (!secao) return;

  const area = secao.querySelector(".empty-state");
  if (!area) return;

  const { data, error } = await cliente
    .from("cards")
    .select("id,title,description,price,image_url")
    .eq("status", "published")
    .order("created_at", { ascending: false });

  if (error) {
    area.textContent = "Não foi possível carregar os cards.";
    console.error(error);
    return;
  }

  if (!data || data.length === 0) {
    area.innerHTML = "<p>Em breve teremos cards disponíveis.</p>";
    return;
  }

  area.innerHTML = `
    <div class="cards-store-grid">
      ${data.map(card => `
        <article class="store-card">
          ${card.image_url
            ? `<img src="${escapar(card.image_url)}"
                alt="${escapar(card.title)}"
                loading="lazy">`
            : `<div class="store-card-placeholder">SC CARDS</div>`}

          <div class="store-card-info">
            <h3>${escapar(card.title)}</h3>
            <p>${escapar(card.description || "")}</p>
            <strong>R$ ${formatarPreco(card.price)}</strong>
          </div>
        </article>
      `).join("")}
    </div>
  `;
}

carregarCardsLoja();
// LISTAR CARDS NO PAINEL ADMINISTRATIVO
async function carregarCardsAdmin() {
  const area = document.getElementById("admin-cards-list");
  if (!area) return;

  const { data, error } = await cliente
    .from("cards")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    area.textContent = "Erro ao carregar cards: " + error.message;
    return;
  }

  area.innerHTML = (data || []).map(card => `
    <div class="admin-break-item">
      <strong>${escapar(card.title)}</strong>
      <p>R$ ${formatarPreco(card.price)}</p>
      <span>${card.status === "sold" ? "Vendido" : "Disponível"}</span>
      <div>
        <button type="button" onclick="editarCard('${card.id}')">EDITAR</button>
        <button type="button" onclick="marcarVendido('${card.id}')">VENDIDO</button>
        <button type="button" onclick="excluirCard('${card.id}')">EXCLUIR</button>
      </div>
    </div>
  `).join("");
}

// MARCAR CARD COMO VENDIDO
async function marcarVendido(id) {
  if (!confirm("Marcar este card como vendido?")) return;

  const { error } = await cliente
    .from("cards")
    .update({ status: "sold" })
    .eq("id", id);

  if (error) {
    alert("Erro: " + error.message);
    return;
  }

  await carregarCardsAdmin();
  await carregarCardsLoja();
}

// EXCLUIR CARD
async function excluirCard(id) {
  if (!confirm("Deseja excluir este card definitivamente?")) return;

  const { error } = await cliente
    .from("cards")
    .delete()
    .eq("id", id);

  if (error) {
    alert("Erro: " + error.message);
    return;
  }

  await carregarCardsAdmin();
  await carregarCardsLoja();
}

// EDITAR CARD
async function editarCard(id) {
  const { data: card, error } = await cliente
    .from("cards")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    alert("Erro: " + error.message);
    return;
  }

  document.getElementById("card-title").value = card.title || "";
  document.getElementById("card-description").value = card.description || "";
  document.getElementById("card-price").value = card.price;
  document.getElementById("card-image").value = card.image_url || "";
  document.getElementById("card-status").value = card.status;

  document.getElementById("admin-card-form").hidden = false;
  document.getElementById("admin-card-form").style.display = "block";

}

carregarCardsAdmin();
// CONTROLE DE EDIÇÃO DOS CARDS
let cardEmEdicao = null;

const editarCardOriginal = editarCard;

editarCard = async function(id) {
  cardEmEdicao = id;
  await editarCardOriginal(id);
};

// SUBSTITUI O COMPORTAMENTO DO BOTÃO SALVAR
const botaoSalvarEdicao = document.getElementById("admin-save-card");

if (botaoSalvarEdicao) {
  const novoBotao = botaoSalvarEdicao.cloneNode(true);
  botaoSalvarEdicao.replaceWith(novoBotao);

  novoBotao.addEventListener("click", async () => {
    const titulo = document.getElementById("card-title").value.trim();
    const descricao = document.getElementById("card-description").value.trim();
    const preco = document.getElementById("card-price").value;
    const imagem = document.getElementById("card-image").value.trim();
    const status = document.getElementById("card-status").value;
    const mensagem = document.getElementById("admin-card-message");

    if (!titulo || preco === "") {
      mensagem.textContent = "Preencha o nome e o preço.";
      return;
    }

    const dados = {
      title: titulo,
      description: descricao,
      price: Number(preco),
      image_url: imagem || null,
      status
    };

    mensagem.textContent = "Salvando...";

    const consulta = cardEmEdicao
      ? cliente.from("cards").update(dados).eq("id", cardEmEdicao)
      : cliente.from("cards").insert(dados);

    const { error } = await consulta;

    if (error) {
      mensagem.textContent = "Erro: " + error.message;
      return;
    }

    mensagem.textContent = cardEmEdicao
      ? "Card atualizado com sucesso!"
      : "Card cadastrado com sucesso!";

    cardEmEdicao = null;

    document.getElementById("card-title").value = "";
    document.getElementById("card-description").value = "";
    document.getElementById("card-price").value = "";
    document.getElementById("card-image").value = "";

    await carregarCardsAdmin();
    await carregarCardsLoja();
  });
}
