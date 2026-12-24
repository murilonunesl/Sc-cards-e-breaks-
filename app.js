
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
    lista.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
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

        <button class="open-break"
          data-id="${escapar(item.id)}"
          type="button">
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
  const item = breaks.find(
    b => String(b.id) === String(id)
  );

  if (!item) return;

  lista.hidden = true;
  detalhe.hidden = false;
  document.body.classList.add("break-open");

  detalhe.scrollTop = 0;

  const imagem = item.image_url
    ? `<img src="${escapar(item.image_url)}"
        alt="Caixas do break"
        class="break-product-image">`
    : `<div class="image-placeholder">
        Imagem das caixas em breve
       </div>`;

  conteudo.innerHTML = `
    <div class="break-top">
      <div class="break-navigation">
        <button id="go-home" type="button">
          ← INÍCIO
        </button>

        <button id="back-to-breaks" type="button">
          ← VOLTAR AOS BREAKS
        </button>
      </div>
    </div>

    <div class="break-product-section">
      ${imagem}

      <div class="break-info">
        <span class="eyebrow">
          SC CARDS & BREAKS
        </span>

        <h2>${escapar(item.title)}</h2>

        <p>${escapar(item.description)}</p>

        <div class="break-price">
          R$ ${formatarPreco(item.price)}
        </div>

        <p>${item.total_spots} números disponíveis</p>

        <a class="outline-button"
           href="${escapar(item.checklist_url || "#")}"
           target="_blank"
           rel="noopener">
          VER CHECKLIST
        </a>
      </div>
    </div>

    <section class="break-how">
      <span class="eyebrow">
        ENTENDA O PROCESSO
      </span>

      <h3>Como funciona o break?</h3>

      <p>
        Cada número recebe dois times sorteados:
        um do Pote A e outro do Pote B.
        Assim, você participa com duas equipes!
      </p>
    </section>

    <div class="pots-container">
      <section class="pot-card">
        <span class="eyebrow">
          PRIMEIRO SORTEIO
        </span>

        <h3>POTE A</h3>

        <ul>
          ${poteA.map(t =>
            `<li>${escapar(t)}</li>`
          ).join("")}
        </ul>
      </section>

      <section class="pot-card">
        <span class="eyebrow">
          SEGUNDO SORTEIO
        </span>

        <h3>POTE B</h3>

        <ul>
          ${poteB.map(t =>
            `<li>${escapar(t)}</li>`
          ).join("")}
        </ul>
      </section>
    </div>

    <section class="spots-section">
      <span class="eyebrow">
        GARANTA SUA PARTICIPAÇÃO
      </span>

      <h3>Escolha seu número</h3>

      <div class="spots-legend">
        <span>🟢 Livre</span>
        <span>🟡 Reservado</span>
        <span>⚫ Pago</span>
      </div>

      <div id="spots-grid">
        Carregando números...
      </div>
    </section>

    <section class="related-section">
      <span class="eyebrow">
        CONTINUE EXPLORANDO
      </span>

      <h3>Você também pode gostar</h3>

      <div id="related-products">
        Carregando produtos...
      </div>
    </section>
  `;

  document.getElementById("go-home")
    .addEventListener("click", () => {
      fecharBreak("inicio");
    });

  document.getElementById("back-to-breaks")
    .addEventListener("click", () => {
      fecharBreak("breaks");
    });

  const { data: spots, error } = await cliente
    .from("break_spots")
    .select("id,break_id,spot_number,status")
    .eq("break_id", id)
    .order("spot_number");

  const grade = document.getElementById("spots-grid");

  if (error) {
    grade.textContent =
      "Não foi possível carregar os números.";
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
  const area = document.getElementById(
    "related-products"
  );

  try {
    const {
      data: breaks,
      error: erroBreaks
    } = await cliente
      .from("breaks")
      .select("id,title,price")
      .eq("status", "open")
      .neq("id", idAtual);

    if (erroBreaks) throw erroBreaks;

    const {
      data: cards,
      error: erroCards
    } = await cliente
      .from("cards")
      .select("title,price")
      .eq("status", "published");

    if (erroCards) throw erroCards;

    const produtos = [
      ...(breaks || []).map(p => ({
        ...p,
        tipo: "Break"
      })),
      ...(cards || []).map(p => ({
        ...p,
        tipo: "Card"
      }))
    ];

    area.innerHTML = produtos.length
      ? produtos.map(p => `
          <div class="related-item">
            <strong>${escapar(p.title)}</strong>
            <p>
              ${p.tipo} • R$ ${formatarPreco(p.price)}
            </p>
          </div>
        `).join("")
      : "<p>Em breve teremos novos cards e breaks!</p>";

  } catch (erro) {
    area.textContent =
      "Não foi possível carregar os produtos.";

    console.error("Erro nos produtos:", erro);
  }
}

// LOGIN E ADMINISTRAÇÃO
const authPanel = document.getElementById("auth-panel");
const signupPanel = document.getElementById("signup-panel");
const adminPanel = document.getElementById("admin-panel");
const loginButton = document.getElementById("loginButton");
const authMessage = document.getElementById("auth-message");
const accountPanel = document.getElementById("account-panel");

let adminSelectedSpot = null;
let recoveryMode = false;

function mostrarTela(painel) {
  [
    authPanel,
    signupPanel,
    document.getElementById("reset-password-panel")
  ].forEach(el => {
    el.hidden = el !== painel;
  });
}

loginButton.addEventListener("click", () => {
  mostrarTela(authPanel);
});

document.getElementById("auth-close")
  .addEventListener("click", () => {
    authPanel.hidden = true;
  });

document.getElementById("register-submit")
  .addEventListener("click", () => {
    mostrarTela(signupPanel);
  });

document.getElementById("signup-back")
  .addEventListener("click", () => {
    mostrarTela(authPanel);
  });

// CADASTRO
document.getElementById("signup-submit")
  .addEventListener("click", async () => {
    const email = document.getElementById(
      "signup-email"
    ).value.trim();

    const password = document.getElementById(
      "signup-password"
    ).value;

    const confirm = document.getElementById(
      "signup-confirm"
    ).value;

    const msg = document.getElementById(
      "signup-message"
    );

    if (!email || !email.includes("@")) {
      msg.textContent = "Informe um e-mail válido.";
      return;
    }

    if (password.length < 6) {
      msg.textContent =
        "A senha precisa ter pelo menos 6 caracteres.";
      return;
    }

    if (password !== confirm) {
      msg.textContent = "As senhas não coincidem.";
      return;
    }

    msg.textContent = "Criando conta...";

    const { error } = await cliente.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo:
          window.location.origin + window.location.pathname
      }
    });

    msg.textContent = error
      ? "Erro: " + error.message
      : "Cadastro enviado! Confira seu e-mail para confirmar a conta.";
  });

// IDENTIFICAR SESSÃO
async function atualizarSessao() {
  const { data: { session } } =
    await cliente.auth.getSession();

  if (!session) {
    accountPanel.hidden = true;
    adminPanel.hidden = true;
    loginButton.textContent = "Entrar";
    return;
  }

  loginButton.textContent = "Minha conta";

  document.getElementById(
    "account-email"
  ).textContent = session.user.email || "";

  const { data: admin, error } =
    await cliente.rpc("is_admin");

  if (!error && admin === true) {
    accountPanel.hidden = true;
    adminPanel.hidden = false;
    await carregarPainelAdmin();
  } else {
    accountPanel.hidden = false;
    adminPanel.hidden = true;
  }
}

// ENTRAR NA CONTA
async function entrarNaConta() {
  const email = document.getElementById(
    "auth-email"
  ).value.trim();

  const password = document.getElementById(
    "auth-password"
  ).value;

  authMessage.textContent = "Verificando acesso...";

  const { error } =
    await cliente.auth.signInWithPassword({
      email,
      password
    });

  if (error) {
    authMessage.textContent =
      "Erro: " + error.message;
    return;
  }

  authPanel.hidden = true;
  await atualizarSessao();
}

document.getElementById("login-submit")
  .addEventListener("click", entrarNaConta);

// SAIR DA CONTA
async function sairDaConta() {
  await cliente.auth.signOut();
  await atualizarSessao();
}

document.getElementById("account-logout")
  .addEventListener("click", sairDaConta);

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

  const listaAdmin = document.getElementById(
    "admin-breaks-list"
  );

  const seletor = document.getElementById(
    "admin-break-select"
  );

  if (error) {
    listaAdmin.textContent =
      "Erro: " + error.message;
    return;
  }

  seletor.innerHTML =
    '<option value="">Selecione um break</option>';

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

// CARREGAR NÚMEROS DO ADMIN
async function carregarNumerosAdmin() {
  const seletor = document.getElementById(
    "admin-break-select"
  );

  const grade = document.getElementById(
    "admin-spots-grid"
  );

  if (!seletor || !grade) return;

  const breakId = seletor.value;

  if (!breakId) {
    grade.textContent = "Selecione um break.";
    return;
  }

  grade.textContent = "Carregando números...";

  const { data, error } = await cliente
    .from("break_spots")
    .select("id,spot_number,status,reserved_name")
    .eq("break_id", breakId)
    .order("spot_number");

  if (error) {
    grade.textContent =
      "Erro: " + error.message;
    return;
  }

  grade.innerHTML = "";

  (data || []).forEach(spot => {
    const botao = document.createElement("button");

    botao.type = "button";

    botao.className =
      "admin-spot " +
      (spot.status === "free"
        ? "available"
        : spot.status);

    const status = spot.status === "paid"
      ? "PAGO"
      : spot.status === "reserved"
        ? "RESERVADO"
        : "LIVRE";

    botao.innerHTML = `
      <strong>${escapar(spot.spot_number)}</strong>
      <small>${status}</small>
      <small>${escapar(spot.reserved_name || "")}</small>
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
        titulo.textContent =
          "Número " + spot.spot_number;
      }

      if (nome) {
        nome.value = spot.reserved_name || "";
      }

      grade.querySelectorAll(".admin-spot")
        .forEach(b => {
          b.classList.remove("selected");
        });

      botao.classList.add("selected");

      if (editor) {
        editor.hidden = false;
      }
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
  ?.addEventListener("click", sairDaConta);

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
            <button
              type="button"
              class="add-to-cart"
              data-id="${escapar(card.id)}">
              🛒 ADICIONAR AO CARRINHO
            </button>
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

async function carregarCategoriasCard(id) {
  const { data: card, error } = await cliente
    .from("cards")
    .select("sport,card_types,serial_number")
    .eq("id", id)
    .single();

  if (error) {
    console.error("Erro ao carregar categorias:", error);
    return;
  }

  document.getElementById("card-sport").value =
    card.sport || "outros";

  document.getElementById("card-serial-number").value =
    card.serial_number || "";

  const tipos = card.card_types || [];

  document.querySelectorAll(
    'input[name="card-type"]'
  ).forEach(opcao => {
    opcao.checked = tipos.includes(opcao.value);
  });
}

editarCard = async function(id) {
  cardEmEdicao = id;
  await editarCardOriginal(id);
  await carregarCategoriasCard(id);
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
      status,

      sport: document.getElementById("card-sport").value,

      card_types: Array.from(
        document.querySelectorAll(
          'input[name="card-type"]:checked'
        )
      ).map(opcao => opcao.value),

      serial_number: document
        .getElementById("card-serial-number")
        .value.trim() || null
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

/* ===== BUSCA DE CARDS ===== */

const buscaCards = document.getElementById("cards-search");

if (buscaCards) {
  buscaCards.addEventListener("input", () => {
    const termo = buscaCards.value
      .toLocaleLowerCase("pt-BR")
      .trim();

    const cards = document.querySelectorAll(
      "#cards .store-card"
    );

    cards.forEach(card => {
      const texto = card.textContent.toLocaleLowerCase("pt-BR");

      card.hidden = !texto.includes(termo);
    });
  });
}

/* FILTROS DA LOJA DE CARDS */

let esporteSelecionado = "todos";
let cardsDaLoja = [];

function aplicarFiltrosCards() {
  const termo = document.getElementById("cards-search")
    ?.value.toLocaleLowerCase("pt-BR").trim() || "";

  document.querySelectorAll("#cards .store-card")
    .forEach((elemento, indice) => {
      const card = cardsDaLoja[indice];
      if (!card) return;

      const esporte = card.sport || "outros";
      const correspondeEsporte =
        esporteSelecionado === "todos" ||
        esporte === esporteSelecionado;

      const correspondeBusca =
        `${card.title} ${card.description || ""}`
          .toLocaleLowerCase("pt-BR")
          .includes(termo);

      elemento.style.display =
        correspondeEsporte && correspondeBusca ? "" : "none";
    });
}

document.querySelectorAll(".cards-filters button")
  .forEach(botao => {
    botao.addEventListener("click", () => {
      esporteSelecionado = botao.dataset.filter;

      document.querySelectorAll(".cards-filters button")
        .forEach(b => b.classList.remove("active"));

      botao.classList.add("active");
      aplicarFiltrosCards();
    });
  });

document.getElementById("cards-search")
  ?.addEventListener("input", aplicarFiltrosCards);

const carregarCardsLojaOriginal = carregarCardsLoja;

carregarCardsLoja = async function() {
  await carregarCardsLojaOriginal();

  const { data, error } = await cliente
    .from("cards")
    .select("id,title,description,sport")
    .eq("status", "published")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Erro nos filtros:", error);
    return;
  }

  cardsDaLoja = data || [];
  aplicarFiltrosCards();
};

carregarCardsLoja();

/* MENSAGEM DE CATEGORIA VAZIA */

(() => {
  const filtroOriginal = aplicarFiltrosCards;

  aplicarFiltrosCards = function() {
    filtroOriginal();

    const cards = [...document.querySelectorAll(
      "#cards .store-card"
    )];

    const temCard = cards.some(
      card => card.style.display !== "none"
    );

    let aviso = document.getElementById("cards-empty-message");

    if (!aviso) {
      aviso = document.createElement("div");
      aviso.id = "cards-empty-message";

      aviso.style.cssText = `
        width: 100%;
        text-align: center;
        padding: 45px 20px;
        color: #aaa49a;
        font-size: 16px;
        line-height: 1.8;
      `;

      aviso.innerHTML = `
        <div style="font-size:36px">🔎</div>
        <h3 style="color:#d6ad57">
          Nenhum card encontrado
        </h3>
        <p>
          Tente outra categoria ou veja todos
          os cards disponíveis.
        </p>
      `;

      const lista = document.querySelector(
        "#cards .store-card"
      )?.parentElement;

      if (lista) lista.appendChild(aviso);
    }

    if (aviso) {
      aviso.style.display = temCard ? "none" : "block";
    }
  };

  aplicarFiltrosCards();
})();

/* ABRIR E FECHAR CARRINHO */

(() => {
  const botao = document.getElementById("cartButton");
  const janela = document.getElementById("cart-overlay");
  const fechar = document.getElementById("cart-close");

  if (!botao || !janela || !fechar) {
    console.warn("Elementos do carrinho não encontrados.");
    return;
  }

  function abrirCarrinho() {
    janela.hidden = false;
    document.body.style.overflow = "hidden";
    fechar.focus();
  }

  function fecharCarrinho() {
    janela.hidden = true;
    document.body.style.overflow = "";
    botao.focus();
  }

  botao.addEventListener("click", abrirCarrinho);
  fechar.addEventListener("click", fecharCarrinho);

  janela.addEventListener("click", (evento) => {
    if (evento.target === janela) {
      fecharCarrinho();
    }
  });

  document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape" && !janela.hidden) {
      fecharCarrinho();
    }
  });
})();

/* ADICIONAR CARDS AO CARRINHO */

const carrinho = [];

document.addEventListener("click", async (evento) => {
  const botao = evento.target.closest(".add-to-cart");
  if (!botao) return;

  const id = botao.dataset.id;

  const { data: card, error } = await cliente
    .from("cards")
    .select("id,title,price,image_url,status")
    .eq("id", id)
    .eq("status", "published")
    .single();

  if (error || !card) {
    alert("Este card não está disponível.");
    return;
  }

  if (carrinho.some(item => item.id === card.id)) {
    alert("Este card já está no carrinho.");
    return;
  }

  carrinho.push(card);
  atualizarCarrinho();

  document.getElementById("cartButton").click();
});

function atualizarCarrinho() {
  const area = document.getElementById("cart-items");
  const totalElemento = document.getElementById("cart-total-value");
  const contador = document.getElementById("cartCount");

  contador.textContent = carrinho.length;

  const total = carrinho.reduce(
    (soma, card) => soma + Number(card.price || 0),
    0
  );

  totalElemento.textContent = "R$ " + formatarPreco(total);

  if (carrinho.length === 0) {
    area.innerHTML = `
      <div class="cart-empty">
        <span>🛒</span>
        <h3>Seu carrinho está vazio</h3>
        <p>Explore nossos cards disponíveis.</p>
      </div>
    `;
    return;
  }

  area.innerHTML = carrinho.map(card => `
    <div class="cart-item">
      <strong>${escapar(card.title)}</strong>
      <span>R$ ${formatarPreco(card.price)}</span>
      <button type="button"
        class="remove-from-cart"
        data-id="${escapar(card.id)}">
        REMOVER
      </button>
    </div>
  `).join("");
}

document.addEventListener("click", (evento) => {
  const botao = evento.target.closest(".remove-from-cart");
  if (!botao) return;

  const indice = carrinho.findIndex(
    item => String(item.id) === botao.dataset.id
  );

  if (indice !== -1) {
    carrinho.splice(indice, 1);
    atualizarCarrinho();
  }
});

/* GERENCIAMENTO DE RESERVAS */

const feedbackAdmin = document.getElementById("admin-feedback");

async function alterarSpot(status) {
  if (!adminSelectedSpot) {
    feedbackAdmin.textContent = "Selecione um número.";
    return;
  }

  const nome = document.getElementById(
    "admin-reserved-name"
  ).value.trim();

  if (status === "reserved" && !nome) {
    feedbackAdmin.textContent = "Digite o nome da pessoa.";
    return;
  }

  const dados = {
    status,
    reserved_name: status === "free"
      ? null
      : (nome || adminSelectedSpot.reserved_name || null)
  };

  feedbackAdmin.textContent = "Salvando alteração...";

  const { error } = await cliente
    .from("break_spots")
    .update(dados)
    .eq("id", adminSelectedSpot.id);

  if (error) {
    feedbackAdmin.textContent = "Erro: " + error.message;
    return;
  }

  feedbackAdmin.textContent = "Número atualizado com sucesso.";
  adminSelectedSpot = null;

  document.getElementById(
    "admin-reservation-editor"
  ).hidden = true;

  await carregarNumerosAdmin();
}

document.getElementById("admin-reserve-button")
  .addEventListener("click", () => alterarSpot("reserved"));

document.getElementById("admin-paid-button")
  .addEventListener("click", () => alterarSpot("paid"));

document.getElementById("admin-release-button")
  .addEventListener("click", () => alterarSpot("free"));

/* RECUPERAÇÃO DE SENHA */

const resetPanel = document.getElementById("reset-password-panel");
const resetMessage = document.getElementById("reset-password-message");

function abrirTelaNovaSenha() {
  recoveryMode = true;
  mostrarTela(resetPanel);
}

const query = new URLSearchParams(window.location.search);
const hash = new URLSearchParams(
  window.location.hash.replace(/^#/, "")
);

if (
  query.get("type") === "recovery" ||
  hash.get("type") === "recovery"
) {
  abrirTelaNovaSenha();
}

cliente.auth.onAuthStateChange((event) => {
  if (event === "PASSWORD_RECOVERY") {
    abrirTelaNovaSenha();
  }
});

document.getElementById("forgot-password")
  ?.addEventListener("click", async () => {
    const email = document.getElementById(
      "auth-email"
    ).value.trim();

    if (!email) {
      authMessage.textContent = "Digite seu e-mail primeiro.";
      return;
    }

    authMessage.textContent = "Enviando e-mail de recuperação...";

    const redirectTo =
      window.location.origin +
      window.location.pathname +
      "?type=recovery";

    const { error } = await cliente.auth.resetPasswordForEmail(
      email,
      { redirectTo }
    );

    authMessage.textContent = error
      ? "Erro: " + error.message
      : "Se o e-mail estiver cadastrado, você receberá um link para redefinir sua senha.";
  });

document.getElementById("save-new-password")
  ?.addEventListener("click", async () => {
    const senha = document.getElementById(
      "new-password"
    ).value;

    const confirmacao = document.getElementById(
      "confirm-new-password"
    ).value;

    if (senha.length < 6) {
      resetMessage.textContent = "Use pelo menos 6 caracteres.";
      return;
    }

    if (senha !== confirmacao) {
      resetMessage.textContent = "As senhas não coincidem.";
      return;
    }

    resetMessage.textContent = "Salvando nova senha...";

    const { error } = await cliente.auth.updateUser({
      password: senha
    });

    if (error) {
      resetMessage.textContent = "Erro: " + error.message;
      return;
    }

    resetMessage.textContent =
      "Senha alterada! Faça login novamente.";

    await cliente.auth.signOut();

    history.replaceState(null, "", window.location.pathname);

    setTimeout(() => {
      recoveryMode = false;
      mostrarTela(authPanel);
    }, 1200);
  });

document.getElementById("reset-back")
  .addEventListener("click", () => {
    history.replaceState(null, "", window.location.pathname);
    recoveryMode = false;
    resetPanel.hidden = true;
  });

// CARRINHO PERSISTENTE
const CART_KEY = "sc_cards_cart_v1";

try {
  const saved = JSON.parse(
    localStorage.getItem(CART_KEY) || "[]"
  );

  if (Array.isArray(saved)) {
    carrinho.push(
      ...saved.filter(c => c && c.id && c.title)
    );
  }
} catch (erro) {
  console.warn("Carrinho anterior indisponível", erro);
}

const atualizarCarrinhoOriginal = atualizarCarrinho;

atualizarCarrinho = function() {
  atualizarCarrinhoOriginal();

  try {
    localStorage.setItem(
      CART_KEY,
      JSON.stringify(carrinho)
    );
  } catch (erro) {
    console.warn("Não foi possível salvar o carrinho", erro);
  }
};

atualizarCarrinho();

// FINALIZAÇÃO DE COMPRA
document.getElementById("cart-checkout")
  .addEventListener("click", () => {
    if (!carrinho.length) {
      alert("Seu carrinho está vazio.");
      return;
    }

    alert(
      "O carrinho está pronto. " +
      "A finalização segura pelo Mercado Pago " +
      "será ativada após configurar o pagamento no Supabase."
    );
  });

// GERENCIAMENTO DE BREAKS
const formBreak = document.getElementById("admin-break-form");

document.getElementById("admin-new-break")
  .addEventListener("click", () => {
    formBreak.reset();

    document.getElementById(
      "break-edit-id"
    ).value = "";

    formBreak.hidden = false;
  });

document.getElementById("admin-cancel-break")
  .addEventListener("click", () => {
    formBreak.hidden = true;
  });

// SALVAR OU ATUALIZAR BREAK
formBreak.addEventListener("submit", async evento => {
  evento.preventDefault();

  const mensagem = document.getElementById(
    "admin-break-message"
  );

  const id = document.getElementById(
    "break-edit-id"
  ).value;

  const dados = {
    title: document.getElementById(
      "break-title"
    ).value.trim(),

    description: document.getElementById(
      "break-description"
    ).value.trim(),

    price: Number(
      document.getElementById("break-price").value
    ),

    image_url: document.getElementById(
      "break-image"
    ).value.trim() || null,

    checklist_url: document.getElementById(
      "break-checklist"
    ).value.trim() || null,

    total_spots: Number(
      document.getElementById("break-total").value
    ) || 15,

    status: document.getElementById(
      "break-status"
    ).value
  };

  if (
    !dados.title ||
    !Number.isFinite(dados.price) ||
    dados.price < 0
  ) {
    mensagem.textContent =
      "Confira o título e o preço.";
    return;
  }

  mensagem.textContent = "Salvando break...";

  const resultado = id
    ? await cliente
        .from("breaks")
        .update(dados)
        .eq("id", id)
    : await cliente
        .from("breaks")
        .insert(dados)
        .select("id")
        .single();

  if (resultado.error) {
    mensagem.textContent =
      "Erro: " + resultado.error.message;
    return;
  }

  mensagem.textContent =
    "Break salvo. Confira se os números foram criados " +
    "no banco antes de abrir as vendas.";

  formBreak.hidden = true;

  await carregarPainelAdmin();
  await carregarBreaks();
});

// EDIÇÃO DOS BREAKS NO PAINEL
const carregarPainelAdminOriginal = carregarPainelAdmin;

carregarPainelAdmin = async function() {
  await carregarPainelAdminOriginal();

  const { data, error } = await cliente
    .from("breaks")
    .select(
      "id,title,description,price,image_url," +
      "checklist_url,total_spots,status"
    )
    .order("created_at", {
      ascending: false
    });

  if (error) {
    console.error("Erro ao carregar breaks:", error);
    return;
  }

  const area = document.getElementById(
    "admin-breaks-list"
  );

  if (!area || !data) return;

  area.innerHTML = "";

  for (const item of data) {
    const div = document.createElement("div");
    div.className = "admin-break-item";

    const titulo = document.createElement("strong");
    titulo.textContent = item.title;

    const status = document.createElement("span");
    status.textContent = item.status;

    const editar = document.createElement("button");
    editar.type = "button";
    editar.textContent = "EDITAR";

    editar.addEventListener("click", () => {
      document.getElementById(
        "break-edit-id"
      ).value = item.id;

      const campos = {
        "break-title": item.title,
        "break-description": item.description,
        "break-price": item.price,
        "break-image": item.image_url,
        "break-checklist": item.checklist_url,
        "break-total": item.total_spots,
        "break-status": item.status
      };

      for (const [campo, valor] of Object.entries(campos)) {
        document.getElementById(campo).value =
          valor ?? "";
      }

      formBreak.hidden = false;

      formBreak.scrollIntoView({
        behavior: "smooth"
      });
    });

    div.append(titulo, status, editar);
    area.appendChild(div);
  }
};

// INICIALIZAR SESSÃO
atualizarSessao().catch(console.error);

// LIMPAR FORMULÁRIO AO CADASTRAR NOVO CARD
botaoNovoCard?.addEventListener("click", () => {
  cardEmEdicao = null;

  [
    "card-title",
    "card-description",
    "card-price",
    "card-image",
    "card-serial-number"
  ].forEach(id => {
    document.getElementById(id).value = "";
  });

  document.getElementById(
    "card-status"
  ).value = "published";

  document.getElementById(
    "card-sport"
  ).value = "futebol";

  document.querySelectorAll(
    'input[name="card-type"]'
  ).forEach(opcao => {
    opcao.checked = false;
  });

  document.getElementById(
    "admin-card-message"
  ).textContent = "";
});

/* CORREÇÃO DOS BOTÕES DE RESERVA */

async function salvarReservaCorrigida(status) {
  const mensagem = document.getElementById("admin-feedback");
  const nome = document.getElementById("admin-reserved-name")?.value.trim();

  if (!adminSelectedSpot) {
    alert("Selecione um número primeiro.");
    return;
  }

  if (status === "reserved" && !nome) {
    alert("Digite o nome da pessoa.");
    return;
  }

  const dados = {
    status: status,
    reserved_name: status === "free"
      ? null
      : (nome || adminSelectedSpot.reserved_name || null)
  };

  if (mensagem) mensagem.textContent = "Salvando...";

  try {
    const { data, error } = await cliente
      .from("break_spots")
      .update(dados)
      .eq("id", adminSelectedSpot.id)
      .select("id,status");

    if (error) throw error;

    if (!data || data.length === 0) {
      throw new Error(
        "O Supabase não confirmou a alteração. Verifique as permissões da tabela."
      );
    }

    alert("Número atualizado com sucesso!");

    adminSelectedSpot = null;

    document.getElementById(
      "admin-reservation-editor"
    ).hidden = true;

    await carregarNumerosAdmin();

  } catch (erro) {
    alert("Erro ao atualizar número: " + erro.message);

    if (mensagem) {
      mensagem.textContent = erro.message;
    }
  }
}

[
  ["admin-reserve-button", "reserved"],
  ["admin-paid-button", "paid"],
  ["admin-release-button", "free"]
].forEach(([id, status]) => {
  const antigo = document.getElementById(id);
  if (!antigo) return;

  const novo = antigo.cloneNode(true);
  antigo.replaceWith(novo);

  novo.addEventListener("click", () => {
    salvarReservaCorrigida(status);
  });
});
