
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

        <p>${item.total_spots || 0} vagas • ${item.break_format === "teams" ? "Times" : item.break_format === "players" ? "Jogadores" : "Números"}</p>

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

async function abrirBreak(id, breaks = []) {
  const breakSelecionado = breaks.find(
    item => String(item.id) === String(id)
  );

  if (!breakSelecionado) {
    alert("Não foi possível encontrar esse break.");
    return;
  }

  const formato = breakSelecionado.break_format || "numbers";

  const nomesFormatos = {
    numbers: "Por números",
    teams: "Por times",
    players: "Por jogadores"
  };

  lista.hidden = true;
  detalhe.hidden = false;
  document.body.classList.add("break-open");

  conteudo.innerHTML = `
    <div class="break-loading">
      Carregando informações do break...
    </div>
  `;

  try {
    const { data: vagas, error } = await cliente
      .from("break_spots")
      .select(
        "id, break_id, spot_number, slot_label, slot_price, status"
      )
      .eq("break_id", id)
      .order("spot_number", { ascending: true });

    if (error) throw error;

    const listaVagas = vagas || [];

    const totalVagas = listaVagas.length;
    const disponiveis = listaVagas.filter(
      vaga => vaga.status === "free"
    ).length;

    const imagem = breakSelecionado.image_url
      ? `
        <img
          src="${escapar(breakSelecionado.image_url)}"
          alt="Imagem do break"
          class="break-detail-image"
        >
      `
      : `
        <div class="image-placeholder">
          Imagem em breve
        </div>
      `;

    const descricao = escapar(
      breakSelecionado.description || ""
    ).replace(/\n/g, "<br>");

    const linkChecklist = breakSelecionado.checklist_url
      ? `
        <a
          href="${escapar(breakSelecionado.checklist_url)}"
          target="_blank"
          rel="noopener noreferrer"
          class="outline-button"
        >
          VER CHECKLIST
        </a>
      `
      : "";

    const cardsVagas = listaVagas.map(vaga => {
      const nome = vaga.slot_label ||
        `Número ${vaga.spot_number}`;

      const preco = vaga.slot_price != null
        ? Number(vaga.slot_price)
        : Number(breakSelecionado.price || 0);

      const livre = vaga.status === "free";

      const statusTexto = vaga.status === "paid"
        ? "PAGO"
        : vaga.status === "reserved"
          ? "RESERVADO"
          : "DISPONÍVEL";

      return `
        <button
          type="button"
          class="spot-item ${escapar(vaga.status)} ${livre ? "selectable" : ""}"
          data-spot-id="${escapar(vaga.id)}"
          ${livre ? "" : "disabled"}
        >
          <span class="spot-label">
            ${escapar(nome)}
          </span>

          <span class="spot-price">
            R$ ${formatarPreco(preco)}
          </span>

          <small>${statusTexto}</small>
        </button>
      `;
    }).join("");

    conteudo.innerHTML = `
      <div class="break-detail-layout">

        <div class="break-detail-visual">
          ${imagem}
        </div>

        <div class="break-detail-info">
          <p class="eyebrow">
            SC CARDS & BREAKS
          </p>

          <h2>${escapar(breakSelecionado.title)}</h2>

          <p class="break-format-name">
            ${nomesFormatos[formato] || "Por números"}
          </p>

          <div class="break-description">
            ${descricao}
          </div>

          <p class="break-availability">
            <strong>${disponiveis}</strong>
            de ${totalVagas} vagas disponíveis
          </p>

          ${linkChecklist}
        </div>
      </div>

      <section class="break-spots-section">
        <h3>ESCOLHA SUA VAGA</h3>

        <p>
          Selecione uma vaga disponível para
          adicionar ao carrinho.
        </p>

        <div class="spots-legend">
          <span>⬛ Disponível</span>
          <span>🟨 Reservado</span>
          <span>🟩 Pago</span>
        </div>

        <div id="spots-grid" class="spots-grid">
          ${cardsVagas || `
            <p>
              Nenhuma vaga cadastrada neste break.
            </p>
          `}
        </div>

        <p id="break-spot-feedback" role="status"></p>
      </section>

      <div class="break-bottom-actions">
        <button
          id="break-back-home"
          type="button"
          class="outline-button"
        >
          VOLTAR AO INÍCIO
        </button>

        <button
          id="break-back-list"
          type="button"
          class="gold-button"
        >
          VOLTAR AOS BREAKS
        </button>
      </div>

      <div id="similar-products"></div>
    `;

    // BOTÕES DE VOLTAR

    document.getElementById("break-back-home")
      ?.addEventListener("click", () => {
        fecharBreak("inicio");
      });

    document.getElementById("break-back-list")
      ?.addEventListener("click", () => {
        fecharBreak("breaks");
      });

    // SELEÇÃO DE VAGAS

    conteudo.querySelectorAll(
      ".spot-item.free"
    ).forEach(botao => {
      botao.addEventListener("click", () => {
        const vaga = listaVagas.find(
          item => String(item.id) ===
            String(botao.dataset.spotId)
        );

        if (!vaga) return;

        const nome = vaga.slot_label ||
          `Número ${vaga.spot_number}`;

        const preco = vaga.slot_price != null
          ? Number(vaga.slot_price)
          : Number(breakSelecionado.price || 0);

        adicionarVagaAoCarrinho({
          id: vaga.id,
          break_id: id,
          titulo: breakSelecionado.title,
          nome: nome,
          preco: preco
        });
      });
    });

    // PRODUTOS SEMELHANTES

    if (typeof carregarProdutosSemelhantes === "function") {
      carregarProdutosSemelhantes(id);
    }

  } catch (erro) {
    console.error("Erro ao abrir break:", erro);

    conteudo.innerHTML = `
      <p>
        Não foi possível carregar as vagas.
      </p>
      <p>${escapar(erro.message)}</p>
    `;
  }
}

// BOTÃO SUPERIOR DE VOLTAR

document.getElementById("back-to-breaks")
  ?.addEventListener("click", () => {
    fecharBreak("breaks");
  });

// ==========================================
// PRODUTOS SEMELHANTES
// ==========================================

async function carregarProdutosSemelhantes(breakAtualId) {
  const area = document.getElementById("similar-products");

  if (!area) return;

  try {
    const { data, error } = await cliente
      .from("breaks")
      .select("id, title, image_url, price, break_format")
      .eq("status", "open")
      .neq("id", breakAtualId)
      .limit(4);

    if (error) throw error;

    if (!data || data.length === 0) {
      area.innerHTML = "";
      return;
    }

    area.innerHTML = `
      <section class="similar-section">
        <p class="eyebrow">CONTINUE EXPLORANDO</p>
        <h3>OUTROS <em>BREAKS</em></h3>

        <div class="similar-grid">
          ${data.map(item => `
            <article class="break-card similar-card">
              ${
                item.image_url
                  ? `
                    <img
                      src="${escapar(item.image_url)}"
                      alt="${escapar(item.title)}"
                      loading="lazy"
                    >
                  `
                  : `
                    <div class="image-placeholder">
                      Imagem em breve
                    </div>
                  `
              }

              <h4>${escapar(item.title)}</h4>

              <strong>
                R$ ${formatarPreco(item.price)}
              </strong>

              <button
                type="button"
                class="similar-open-break"
                data-id="${escapar(item.id)}"
              >
                VER BREAK
              </button>
            </article>
          `).join("")}
        </div>
      </section>
    `;

    area.querySelectorAll(".similar-open-break")
      .forEach(botao => {
        botao.addEventListener("click", async () => {
          const id = botao.dataset.id;

          const { data: novoBreak, error: erro } =
            await cliente
              .from("breaks")
              .select("*")
              .eq("id", id)
              .eq("status", "open")
              .single();

          if (erro || !novoBreak) {
            alert("Não foi possível abrir esse break.");
            return;
          }

          await abrirBreak(id, [novoBreak]);

          detalhe.scrollIntoView({
            behavior: "smooth",
            block: "start"
          });
        });
      });

  } catch (erro) {
    console.error(
      "Erro ao carregar produtos semelhantes:",
      erro
    );
  }
}

// ==========================================
// SISTEMA DE LOGIN E CADASTRO
// ==========================================

const authPanel = document.getElementById("auth-panel");
const signupPanel = document.getElementById("signup-panel");
const adminPanel = document.getElementById("admin-panel");
const accountPanel = document.getElementById("account-panel");

const loginButton = document.getElementById("loginButton");
const authMessage = document.getElementById("auth-message");
const signupMessage = document.getElementById("signup-message");

let usuarioAtual = null;
let usuarioAdministrador = false;

// MOSTRAR TELA ESPECÍFICA

function mostrarTela(tela) {
  const telas = [
    authPanel,
    signupPanel
  ];

  telas.forEach(item => {
    if (item) item.hidden = true;
  });

  if (tela) {
    tela.hidden = false;

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }
}

// ABRIR LOGIN

loginButton?.addEventListener("click", () => {
  if (usuarioAtual) {
    if (accountPanel) {
      accountPanel.hidden = !accountPanel.hidden;
    }
    return;
  }

  mostrarTela(authPanel);
});

// FECHAR LOGIN

document.getElementById("auth-close")
  ?.addEventListener("click", () => {
    mostrarTela(null);
  });

// ABRIR CADASTRO

document.getElementById("register-submit")
  ?.addEventListener("click", () => {
    mostrarTela(signupPanel);
  });

// VOLTAR AO LOGIN

document.getElementById("signup-back")
  ?.addEventListener("click", () => {
    mostrarTela(authPanel);
  });

// ENTRAR NA CONTA

document.getElementById("login-submit")
  ?.addEventListener("click", async () => {
    const email = document
      .getElementById("auth-email")
      ?.value.trim();

    const senha = document
      .getElementById("auth-password")
      ?.value;

    if (!email || !senha) {
      authMessage.textContent =
        "Preencha seu e-mail e sua senha.";
      return;
    }

    authMessage.textContent = "Entrando...";

    const { error } = await cliente.auth
      .signInWithPassword({
        email,
        password: senha
      });

    if (error) {
      authMessage.textContent =
        "Não foi possível entrar: " + error.message;
      return;
    }

    authMessage.textContent = "";
    mostrarTela(null);

    await atualizarSessao();
  });

// CRIAR CONTA

document.getElementById("signup-submit")
  ?.addEventListener("click", async () => {
    const email = document
      .getElementById("signup-email")
      ?.value.trim();

    const senha = document
      .getElementById("signup-password")
      ?.value;

    const confirmar = document
      .getElementById("signup-confirm")
      ?.value;

    if (!email || !senha || !confirmar) {
      signupMessage.textContent =
        "Preencha todos os campos.";
      return;
    }

    if (senha.length < 6) {
      signupMessage.textContent =
        "A senha deve ter pelo menos 6 caracteres.";
      return;
    }

    if (senha !== confirmar) {
      signupMessage.textContent =
        "As senhas não são iguais.";
      return;
    }

    signupMessage.textContent =
      "Criando sua conta...";

    const { error } = await cliente.auth.signUp({
      email,
      password: senha
    });

    if (error) {
      signupMessage.textContent =
        "Erro no cadastro: " + error.message;
      return;
    }

    signupMessage.textContent =
      "Conta criada! Confira seu e-mail para confirmar o cadastro.";
  });

// ==========================================
// SESSÃO DO USUÁRIO
// ==========================================

async function atualizarSessao() {
  try {
    const { data, error } =
      await cliente.auth.getSession();

    if (error) throw error;

    const sessao = data.session;

    usuarioAtual = sessao?.user || null;
    usuarioAdministrador = false;

    if (!usuarioAtual) {
      if (loginButton) {
        loginButton.textContent = "Entrar";
      }

      if (accountPanel) {
        accountPanel.hidden = true;
      }

      if (adminPanel) {
        adminPanel.hidden = true;
      }

      return;
    }

    if (loginButton) {
      loginButton.textContent = "Minha conta";
    }

    const emailConta =
      document.getElementById("account-email");

    if (emailConta) {
      emailConta.textContent =
        usuarioAtual.email || "";
    }

    // VERIFICAR PERMISSÃO DE ADMINISTRADOR

    const { data: admin, error: erroAdmin } =
      await cliente.rpc("is_admin");

    if (erroAdmin) {
      console.error(
        "Erro ao verificar administrador:",
        erroAdmin
      );
    } else {
      usuarioAdministrador = admin === true;
    }

    if (adminPanel) {
      adminPanel.hidden = !usuarioAdministrador;
    }

    if (usuarioAdministrador) {
      if (typeof carregarPainelAdmin === "function") {
        await carregarPainelAdmin();
      }
    }

  } catch (erro) {
    console.error(
      "Erro ao atualizar sessão:",
      erro
    );
  }
}

// ==========================================
// SAIR DA CONTA
// ==========================================

async function sairDaConta() {
  const { error } = await cliente.auth.signOut();

  if (error) {
    alert("Não foi possível sair da conta.");
    console.error(error);
    return;
  }

  usuarioAtual = null;
  usuarioAdministrador = false;

  if (accountPanel) {
    accountPanel.hidden = true;
  }

  if (adminPanel) {
    adminPanel.hidden = true;
  }

  mostrarTela(null);
  await atualizarSessao();
}

document.getElementById("account-logout")
  ?.addEventListener("click", sairDaConta);

document.getElementById("admin-logout")
  ?.addEventListener("click", sairDaConta);

// ==========================================
// ATUALIZAÇÃO AUTOMÁTICA DO LOGIN
// ==========================================

cliente.auth.onAuthStateChange(() => {
  setTimeout(() => {
    atualizarSessao();
  }, 0);
});

// ==========================================
// ABAS DO PAINEL ADMINISTRATIVO
// ==========================================

document.querySelectorAll(".admin-tab")
  .forEach(botao => {
    botao.addEventListener("click", () => {
      if (!usuarioAdministrador) return;

      const aba = botao.dataset.view;

      document.querySelectorAll(".admin-tab")
        .forEach(item => {
          item.classList.remove("active");
        });

      botao.classList.add("active");

      document.querySelectorAll(".admin-view")
        .forEach(item => {
          item.hidden = true;
        });

      const painel = document.getElementById(
        `admin-${aba}-view`
      );

      if (painel) {
        painel.hidden = false;
      }

      if (aba === "breaks") {
        carregarPainelAdmin();
      }

      if (aba === "reservations") {
        carregarNumerosAdmin();
      }

      if (
        aba === "cards" &&
        typeof carregarCardsAdmin === "function"
      ) {
        carregarCardsAdmin();
      }
    });
  });

// ==========================================
// INICIAR A LOJA
// ==========================================

carregarBreaks();
atualizarSessao();

// ==========================================
// ADMINISTRAÇÃO DOS BREAKS
// ==========================================

const formBreak = document.getElementById("admin-break-form");
const adminBreaksList = document.getElementById("admin-breaks-list");
const adminBreakMessage = document.getElementById("admin-break-message");
const breakSlotsEditor = document.getElementById("break-slots-editor");
const breakSlotsMessage = document.getElementById("break-slots-message");

let vagasPersonalizadas = [];

// ==========================================
// GERAR VAGAS PERSONALIZADAS
// ==========================================

function gerarVagasPersonalizadas() {
  const quantidade = Number(
    document.getElementById("break-total").value
  );

  const formato =
    document.getElementById("break-format").value;

  const precoPadrao = Number(
    document.getElementById("break-price").value
  );

  if (
    !Number.isInteger(quantidade) ||
    quantidade < 1 ||
    quantidade > 200
  ) {
    breakSlotsMessage.textContent =
      "Informe uma quantidade entre 1 e 200 vagas.";
    return;
  }

  if (
    !Number.isFinite(precoPadrao) ||
    precoPadrao < 0
  ) {
    breakSlotsMessage.textContent =
      "Informe um preço válido.";
    return;
  }

  vagasPersonalizadas = Array.from(
    { length: quantidade },
    (_, indice) => ({
      label: formato === "numbers"
        ? `Número ${indice + 1}`
        : "",
      price: precoPadrao
    })
  );

  breakSlotsEditor.innerHTML =
    vagasPersonalizadas.map((vaga, indice) => `
      <div class="break-slot-row">
        <span class="break-slot-number">
          VAGA ${indice + 1}
        </span>

        <div>
          <label for="slot-label-${indice}">
            ${formato === "teams"
              ? "Time"
              : formato === "players"
                ? "Jogador"
                : "Número"}
          </label>

          <input
            id="slot-label-${indice}"
            class="custom-slot-label"
            data-index="${indice}"
            type="text"
            value="${escapar(vaga.label)}"
            placeholder="${formato === "teams"
              ? "Ex.: Real Madrid"
              : formato === "players"
                ? "Ex.: Lionel Messi"
                : `Número ${indice + 1}`}"
          >
        </div>

        <div>
          <label for="slot-price-${indice}">
            Preço (R$)
          </label>

          <input
            id="slot-price-${indice}"
            class="custom-slot-price"
            data-index="${indice}"
            type="number"
            min="0"
            step="0.01"
            value="${vaga.price.toFixed(2)}"
          >
        </div>
      </div>
    `).join("");

  breakSlotsMessage.textContent =
    `${quantidade} vagas geradas. Confira os nomes e preços.`;
}

document.getElementById("break-generate-slots")
  ?.addEventListener("click", gerarVagasPersonalizadas);

// ==========================================
// LER VAGAS DO FORMULÁRIO
// ==========================================

function lerVagasPersonalizadas() {
  const linhas = [
    ...breakSlotsEditor.querySelectorAll(
      ".break-slot-row"
    )
  ];

  return linhas.map((linha, indice) => {
    const label = linha.querySelector(
      ".custom-slot-label"
    )?.value.trim();

    const precoTexto = linha.querySelector(
      ".custom-slot-price"
    )?.value;

    const preco = Number(precoTexto);

    if (!label) {
      throw new Error(
        `Preencha o nome da vaga ${indice + 1}.`
      );
    }

    if (
      precoTexto === "" ||
      !Number.isFinite(preco) ||
      preco < 0
    ) {
      throw new Error(
        `Informe um preço válido para a vaga ${indice + 1}.`
      );
    }

    return {
      label,
      price: preco
    };
  });
}

// ==========================================
// NOVO BREAK
// ==========================================

document.getElementById("admin-new-break")
  ?.addEventListener("click", () => {
    formBreak.reset();

    document.getElementById("break-edit-id").value = "";
    document.getElementById("break-total").value = "15";
    document.getElementById("break-format").value = "numbers";

    vagasPersonalizadas = [];
    breakSlotsEditor.innerHTML = "";
    breakSlotsMessage.textContent = "";

    formBreak.hidden = false;

    formBreak.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  });

// ==========================================
// CANCELAR EDIÇÃO
// ==========================================

document.getElementById("admin-cancel-break")
  ?.addEventListener("click", () => {
    formBreak.hidden = true;
    formBreak.reset();

    vagasPersonalizadas = [];
    breakSlotsEditor.innerHTML = "";
    breakSlotsMessage.textContent = "";
  });

// ==========================================
// SALVAR BREAK NO SUPABASE
// ==========================================

formBreak?.addEventListener("submit", async evento => {
  evento.preventDefault();

  if (!usuarioAdministrador) {
    adminBreakMessage.textContent =
      "Você não tem permissão para salvar breaks.";
    return;
  }

  const idEdicao = document
    .getElementById("break-edit-id").value;

  const titulo = document
    .getElementById("break-title").value.trim();

  const descricao = document
    .getElementById("break-description").value.trim();

  const preco = Number(
    document.getElementById("break-price").value
  );

  const formato = document
    .getElementById("break-format").value;

  const quantidade = Number(
    document.getElementById("break-total").value
  );

  const imagem = document
    .getElementById("break-image").value.trim();

  const checklist = document
    .getElementById("break-checklist").value.trim();

  const status = document
    .getElementById("break-status").value;

  if (!titulo) {
    adminBreakMessage.textContent =
      "Informe o título do break.";
    return;
  }

  if (
    !Number.isFinite(preco) ||
    preco < 0 ||
    !Number.isInteger(quantidade) ||
    quantidade < 1 ||
    quantidade > 200
  ) {
    adminBreakMessage.textContent =
      "Confira o preço e a quantidade de vagas.";
    return;
  }

  if (!["numbers", "teams", "players"].includes(formato)) {
    adminBreakMessage.textContent =
      "Selecione um formato válido.";
    return;
  }

  const botaoSalvar = formBreak.querySelector(
    'button[type="submit"]'
  );

  botaoSalvar.disabled = true;
  adminBreakMessage.textContent = "Salvando break...";

  try {
    const dadosBreak = {
      title: titulo,
      description: descricao,
      price: preco,
      image_url: imagem || null,
      checklist_url: checklist || null,
      break_format: formato,
      status
    };

    if (idEdicao) {
      // Na edição, preservamos as vagas já cadastradas.
      const { error } = await cliente
        .from("breaks")
        .update(dadosBreak)
        .eq("id", idEdicao);

      if (error) throw error;

      adminBreakMessage.textContent =
        "Break atualizado! As vagas existentes foram preservadas.";

    } else {
      const vagas = lerVagasPersonalizadas();

      if (vagas.length !== quantidade) {
        throw new Error(
          "Clique em GERAR VAGAS e confira todas as vagas antes de salvar."
        );
      }

      // Criamos fechado até todas as vagas existirem.
      const { data: novoBreak, error: erroCriacao } =
        await cliente
          .from("breaks")
          .insert({
            ...dadosBreak,
            total_spots: quantidade,
            status: "closed"
          })
          .select("id")
          .single();

      if (erroCriacao) throw erroCriacao;

      // Função administrativa do Supabase.
      const { error: erroVagas } = await cliente.rpc(
        "sc_admin_create_spots",
        {
          p_break_id: novoBreak.id,
          p_slots: vagas
        }
      );

      if (erroVagas) {
        throw new Error(
          "O break foi criado fechado, mas não foi possível gerar as vagas: " +
          erroVagas.message
        );
      }

      if (status === "open") {
        const { error: erroAbertura } = await cliente
          .from("breaks")
          .update({ status: "open" })
          .eq("id", novoBreak.id);

        if (erroAbertura) throw erroAbertura;
      }

      adminBreakMessage.textContent =
        "Break criado com todas as vagas!";
    }

    formBreak.hidden = true;
    formBreak.reset();

    breakSlotsEditor.innerHTML = "";
    breakSlotsMessage.textContent = "";
    vagasPersonalizadas = [];

    await carregarPainelAdmin();
    await carregarBreaks();

  } catch (erro) {
    console.error("Erro ao salvar break:", erro);
    adminBreakMessage.textContent = erro.message;

  } finally {
    botaoSalvar.disabled = false;
  }
});

// ==========================================
// LISTAR BREAKS NO PAINEL ADMINISTRATIVO
// ==========================================

async function carregarPainelAdmin() {
  if (!usuarioAdministrador) return;

  const listaAdmin = document.getElementById(
    "admin-breaks-list"
  );

  const seletor = document.getElementById(
    "admin-break-select"
  );

  if (listaAdmin) {
    listaAdmin.textContent = "Carregando breaks...";
  }

  const { data, error } = await cliente
    .from("breaks")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error(error);

    if (listaAdmin) {
      listaAdmin.textContent =
        "Erro ao carregar breaks: " + error.message;
    }

    return;
  }

  const breaks = data || [];

  if (listaAdmin) {
    listaAdmin.innerHTML = breaks.length
      ? breaks.map(item => `
          <div class="admin-break-item">
            <div>
              <strong>${escapar(item.title)}</strong>

              <p>
                ${item.total_spots || 0} vagas
                • R$ ${formatarPreco(item.price)}
              </p>

              <small>
                ${item.status === "open"
                  ? "ABERTO"
                  : "FECHADO"}
              </small>
            </div>

            <button
              type="button"
              class="admin-edit-break"
              data-id="${escapar(item.id)}"
            >
              EDITAR
            </button>
          </div>
        `).join("")
      : "<p>Nenhum break cadastrado.</p>";

    listaAdmin.querySelectorAll(".admin-edit-break")
      .forEach(botao => {
        botao.addEventListener("click", () => {
          const item = breaks.find(
            breakItem => String(breakItem.id) ===
              String(botao.dataset.id)
          );

          if (!item) return;

          document.getElementById("break-edit-id").value =
            item.id;

          document.getElementById("break-title").value =
            item.title || "";

          document.getElementById("break-description").value =
            item.description || "";

          document.getElementById("break-price").value =
            item.price ?? 0;

          document.getElementById("break-format").value =
            item.break_format || "numbers";

          document.getElementById("break-total").value =
            item.total_spots || 1;

          document.getElementById("break-image").value =
            item.image_url || "";

          document.getElementById("break-checklist").value =
            item.checklist_url || "";

          document.getElementById("break-status").value =
            item.status || "closed";

          breakSlotsEditor.innerHTML = "";
          breakSlotsMessage.textContent =
            "As vagas existentes são preservadas ao editar este break.";

          formBreak.hidden = false;

          formBreak.scrollIntoView({
            behavior: "smooth",
            block: "start"
          });
        });
      });
  }

  if (seletor) {
    const selecionado = seletor.value;

    seletor.innerHTML = `
      <option value="">
        Selecione um break
      </option>
      ${breaks.map(item => `
        <option value="${escapar(item.id)}">
          ${escapar(item.title)}
        </option>
      `).join("")}
    `;

    if (breaks.some(item => item.id === selecionado)) {
      seletor.value = selecionado;
    }
  }
}

// ==========================================
// GERENCIAMENTO DE RESERVAS
// ==========================================

const adminBreakSelect = document.getElementById(
  "admin-break-select"
);

const adminSpotsGrid = document.getElementById(
  "admin-spots-grid"
);

const adminReservationEditor = document.getElementById(
  "admin-reservation-editor"
);

const adminFeedback = document.getElementById(
  "admin-feedback"
);

let vagaAdminSelecionada = null;

async function carregarNumerosAdmin() {
  if (!usuarioAdministrador) return;

  const breakId = adminBreakSelect?.value;

  vagaAdminSelecionada = null;

  if (adminReservationEditor) {
    adminReservationEditor.hidden = true;
  }

  if (!breakId) {
    adminSpotsGrid.textContent =
      "Selecione um break para visualizar as vagas.";
    return;
  }

  adminSpotsGrid.textContent = "Carregando vagas...";

  const { data, error } = await cliente
    .from("break_spots")
    .select(
      "id, spot_number, slot_label, slot_price, status, reserved_name"
    )
    .eq("break_id", breakId)
    .order("spot_number", { ascending: true });

  if (error) {
    adminSpotsGrid.textContent =
      "Erro ao carregar vagas: " + error.message;
    return;
  }

  const vagas = data || [];

  adminSpotsGrid.innerHTML = vagas.length
    ? vagas.map(vaga => {
        const nome = vaga.slot_label ||
          `Número ${vaga.spot_number}`;

        const status = vaga.status === "paid"
          ? "paid"
          : vaga.status === "reserved"
            ? "reserved"
            : "free";

        return `
          <button
            type="button"
            class="admin-spot ${status}"
            data-id="${escapar(vaga.id)}"
          >
            <span class="spot-label">
              ${escapar(nome)}
            </span>

            <small>
              ${status === "paid"
                ? "PAGO"
                : status === "reserved"
                  ? "RESERVADO"
                  : "LIVRE"}
            </small>

            ${vaga.reserved_name
              ? `<small>${escapar(vaga.reserved_name)}</small>`
              : ""}
          </button>
        `;
      }).join("")
    : "<p>Este break ainda não tem vagas cadastradas.</p>";

  adminSpotsGrid.querySelectorAll(".admin-spot")
    .forEach(botao => {
      botao.addEventListener("click", () => {
        const vaga = vagas.find(
          item => String(item.id) ===
            String(botao.dataset.id)
        );

        if (!vaga) return;

        vagaAdminSelecionada = vaga;

        const nome = vaga.slot_label ||
          `Número ${vaga.spot_number}`;

        document.getElementById(
          "admin-selected-spot"
        ).textContent = nome;

        document.getElementById(
          "admin-reserved-name"
        ).value = vaga.reserved_name || "";

        adminReservationEditor.hidden = false;

        adminReservationEditor.scrollIntoView({
          behavior: "smooth",
          block: "nearest"
        });
      });
    });
}

adminBreakSelect?.addEventListener(
  "change",
  carregarNumerosAdmin
);

// ==========================================
// SALVAR RESERVA OU ALTERAR STATUS
// ==========================================

async function alterarStatusVaga(novoStatus) {
  if (!usuarioAdministrador || !vagaAdminSelecionada) {
    return;
  }

  const nome = document.getElementById(
    "admin-reserved-name"
  ).value.trim();

  if (
    novoStatus === "reserved" &&
    !nome
  ) {
    adminFeedback.textContent =
      "Digite o nome da pessoa para reservar.";
    return;
  }

  const dados = {
    status: novoStatus,
    reserved_name: novoStatus === "free"
      ? null
      : nome || vagaAdminSelecionada.reserved_name || null
  };

  adminFeedback.textContent = "Salvando alteração...";

  const { error } = await cliente
    .from("break_spots")
    .update(dados)
    .eq("id", vagaAdminSelecionada.id);

  if (error) {
    adminFeedback.textContent =
      "Erro: " + error.message;
    return;
  }

  adminFeedback.textContent =
    novoStatus === "paid"
      ? "Vaga marcada como paga!"
      : novoStatus === "reserved"
        ? "Vaga reservada com sucesso!"
        : "Vaga liberada!";

  await carregarNumerosAdmin();
}

document.getElementById("admin-reserve-button")
  ?.addEventListener("click", () => {
    alterarStatusVaga("reserved");
  });

document.getElementById("admin-paid-button")
  ?.addEventListener("click", () => {
    alterarStatusVaga("paid");
  });

document.getElementById("admin-release-button")
  ?.addEventListener("click", () => {
    alterarStatusVaga("free");
  });

// ==========================================
// CARRINHO DE COMPRAS
// ==========================================

const carrinho = [];

const cartOverlay = document.getElementById("cart-overlay");
const cartItems = document.getElementById("cart-items");
const cartCount = document.getElementById("cartCount");
const cartTotalValue = document.getElementById(
  "cart-total-value"
);

// ABRIR CARRINHO

function abrirCarrinho() {
  if (cartOverlay) {
    cartOverlay.hidden = false;
  }
}

// FECHAR CARRINHO

function fecharCarrinho() {
  if (cartOverlay) {
    cartOverlay.hidden = true;
  }
}

document.getElementById("cartButton")
  ?.addEventListener("click", abrirCarrinho);

document.getElementById("cart-close")
  ?.addEventListener("click", fecharCarrinho);

// ==========================================
// ADICIONAR VAGA DE BREAK AO CARRINHO
// ==========================================


async function adicionarVagaAoCarrinho(vaga) {
  if (!usuarioAtual) {
    mostrarTela(authPanel);
    return;
  }

  const jaExiste = carrinho.some(
    item => item.tipo === "break" &&
      String(item.id) === String(vaga.id)
  );

  if (jaExiste) {
    alert("Essa vaga já está no seu carrinho.");
    abrirCarrinho();
    return;
  }

  try {
    const { data, error } = await cliente.rpc(
      "sc_reservar_numero",
      { p_spot_id: vaga.id }
    );

    if (error) throw error;

    carrinho.push({
      tipo: "break",
      id: vaga.id,
      break_id: vaga.break_id,
      titulo: vaga.titulo,
      nome: vaga.nome,
      preco: Number(vaga.preco),
      quantidade: 1,
      reserved_until: data.reserved_until
    });

    atualizarCarrinho();
    abrirCarrinho();

  } catch (erro) {
    alert(
      "Não foi possível reservar essa vaga: " +
      erro.message
    );
  }
}

  if (!usuarioAtual) {
    alert(
      "Entre na sua conta para adicionar uma vaga ao carrinho."
    );

    mostrarTela(authPanel);
    return;
  }

  const jaExiste = carrinho.some(
    item => item.tipo === "break" &&
      String(item.id) === String(vaga.id)
  );

  if (jaExiste) {
    alert("Essa vaga já está no seu carrinho.");
    abrirCarrinho();
    return;
  }

  carrinho.push({
    tipo: "break",
    id: vaga.id,
    break_id: vaga.break_id,
    titulo: vaga.titulo,
    nome: vaga.nome,
    preco: Number(vaga.preco),
    quantidade: 1
  });

  atualizarCarrinho();
  abrirCarrinho();
}

// ==========================================
// ATUALIZAR CARRINHO
// ==========================================

function atualizarCarrinho() {
  if (!cartItems) return;

  const quantidadeTotal = carrinho.reduce(
    (total, item) => total + item.quantidade,
    0
  );

  const valorTotal = carrinho.reduce(
    (total, item) =>
      total + item.preco * item.quantidade,
    0
  );

  if (cartCount) {
    cartCount.textContent = quantidadeTotal;
  }

  if (cartTotalValue) {
    cartTotalValue.textContent =
      `R$ ${formatarPreco(valorTotal)}`;
  }

  if (!carrinho.length) {
    cartItems.innerHTML = `
      <div class="cart-empty">
        <span>🛒</span>
        <h3>Seu carrinho está vazio</h3>
        <p>
          Explore nossos cards e breaks disponíveis.
        </p>
      </div>
    `;
    return;
  }

  cartItems.innerHTML = carrinho.map(
    (item, indice) => `
      <div class="cart-item">
        <div class="cart-item-info">
          <strong>${escapar(item.titulo)}</strong>

          <p>
            ${item.tipo === "break"
              ? escapar(item.nome)
              : "Card colecionável"}
          </p>

          <span>
            R$ ${formatarPreco(
              item.preco * item.quantidade
            )}
          </span>
        </div>

        <button
          type="button"
          class="remove-from-cart"
          data-index="${indice}"
        >
          REMOVER
        </button>
      </div>
    `
  ).join("");

  cartItems.querySelectorAll(".remove-from-cart")
    .forEach(botao => {
      botao.addEventListener("click", () => {
        const indice = Number(botao.dataset.index);

        carrinho.splice(indice, 1);
        atualizarCarrinho();
      });
    });
}

// ==========================================
// FINALIZAÇÃO DO CARRINHO
// ==========================================

document.getElementById("cart-checkout")
  ?.addEventListener("click", () => {
    if (!carrinho.length) {
      alert("Seu carrinho está vazio.");
      return;
    }

    if (!usuarioAtual) {
      fecharCarrinho();
      mostrarTela(authPanel);
      return;
    }

    alert(
      "O pagamento pelo Mercado Pago ainda está sendo configurado. Nenhuma reserva ou cobrança foi realizada."
    );
  });

// ==========================================
// CATÁLOGO DE CARDS
// ==========================================

let cardsDisponiveis = [];
let filtroCardsAtual = "todos";

async function carregarCardsLoja() {
  const secao = document.getElementById("cards");

  if (!secao) return;

  const { data, error } = await cliente
    .from("cards")
    .select("*")
    .eq("status", "published");

  if (error) {
    console.error("Erro ao carregar cards:", error);
    return;
  }

  cardsDisponiveis = data || [];
  renderizarCardsLoja();
}

function renderizarCardsLoja() {
  const secao = document.getElementById("cards");

  if (!secao) return;

  let grade = document.getElementById("cards-shop-grid");

  if (!grade) {
    grade = document.createElement("div");
    grade.id = "cards-shop-grid";
    grade.className = "cards-grid";
    secao.appendChild(grade);
  }

  const busca = document.getElementById(
    "cards-search"
  )?.value.trim().toLowerCase() || "";

  const filtrados = cardsDisponiveis.filter(card => {
    const correspondeFiltro =
      filtroCardsAtual === "todos" ||
      card.sport === filtroCardsAtual;

    const correspondeBusca =
      String(card.title || "")
        .toLowerCase()
        .includes(busca);

    return correspondeFiltro && correspondeBusca;
  });

  const aviso = secao.querySelector(".empty-state");

  if (aviso) {
    aviso.hidden = filtrados.length > 0;
  }

  grade.innerHTML = filtrados.map(card => `
    <article class="shop-card">
      ${
        card.image_url
          ? `
            <img
              src="${escapar(card.image_url)}"
              alt="${escapar(card.title)}"
              loading="lazy"
            >
          `
          : `
            <div class="image-placeholder">
              Sem imagem
            </div>
          `
      }

      <div class="shop-card-info">
        <h3>${escapar(card.title)}</h3>

        <p>${escapar(card.description || "")}</p>

        <strong>
          R$ ${formatarPreco(card.price)}
        </strong>

        <button
          type="button"
          class="add-to-cart"
          data-id="${escapar(card.id)}"
        >
          ADICIONAR AO CARRINHO
        </button>
      </div>
    </article>
  `).join("");

  grade.querySelectorAll(".add-to-cart")
    .forEach(botao => {
      botao.addEventListener("click", () => {
        const card = cardsDisponiveis.find(
          item => String(item.id) ===
            String(botao.dataset.id)
        );

        if (!card) return;

        if (!usuarioAtual) {
          alert(
            "Entre na sua conta para adicionar cards ao carrinho."
          );
          mostrarTela(authPanel);
          return;
        }

        const existente = carrinho.find(
          item => item.tipo === "card" &&
            String(item.id) === String(card.id)
        );

        if (existente) {
          existente.quantidade += 1;
        } else {
          carrinho.push({
            tipo: "card",
            id: card.id,
            titulo: card.title,
            preco: Number(card.price),
            quantidade: 1
          });
        }

        atualizarCarrinho();
        abrirCarrinho();
      });
    });
}

// ==========================================
// BUSCA E FILTROS DOS CARDS
// ==========================================

document.getElementById("cards-search")
  ?.addEventListener("input", renderizarCardsLoja);

document.querySelectorAll(".cards-filters button")
  .forEach(botao => {
    botao.addEventListener("click", () => {
      filtroCardsAtual = botao.dataset.filter;

      document.querySelectorAll(
        ".cards-filters button"
      ).forEach(item => {
        item.classList.remove("active");
      });

      botao.classList.add("active");
      renderizarCardsLoja();
    });
  });

// CARREGAR CARDS DA LOJA

carregarCardsLoja();
atualizarCarrinho();

// ==========================================
// PAINEL ADMINISTRATIVO — CARDS
// ==========================================

const adminCardForm = document.getElementById(
  "admin-card-form"
);

const adminCardsList = document.getElementById(
  "admin-cards-list"
);

const adminCardMessage = document.getElementById(
  "admin-card-message"
);

let cardEmEdicao = null;

// ==========================================
// ABRIR FORMULÁRIO DE NOVO CARD
// ==========================================

document.getElementById("admin-new-card")
  ?.addEventListener("click", () => {
    if (!usuarioAdministrador) return;

    cardEmEdicao = null;

    limparFormularioCard();

    if (adminCardForm) {
      adminCardForm.hidden = false;

      adminCardForm.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }
  });

// ==========================================
// LIMPAR FORMULÁRIO
// ==========================================

function limparFormularioCard() {
  const campos = [
    "card-title",
    "card-description",
    "card-price",
    "card-image",
    "card-serial-number"
  ];

  campos.forEach(id => {
    const campo = document.getElementById(id);

    if (campo) campo.value = "";
  });

  document.getElementById("card-sport").value =
    "futebol";

  document.getElementById("card-status").value =
    "published";

  document.querySelectorAll(
    'input[name="card-type"]'
  ).forEach(campo => {
    campo.checked = false;
  });

  if (adminCardMessage) {
    adminCardMessage.textContent = "";
  }
}

// ==========================================
// CANCELAR CADASTRO
// ==========================================

document.getElementById("admin-cancel-card")
  ?.addEventListener("click", () => {
    cardEmEdicao = null;

    limparFormularioCard();

    if (adminCardForm) {
      adminCardForm.hidden = true;
    }
  });

// ==========================================
// SALVAR CARD
// ==========================================

document.getElementById("admin-save-card")
  ?.addEventListener("click", async () => {
    if (!usuarioAdministrador) {
      adminCardMessage.textContent =
        "Acesso não autorizado.";
      return;
    }

    const titulo = document.getElementById(
      "card-title"
    ).value.trim();

    const descricao = document.getElementById(
      "card-description"
    ).value.trim();

    const precoTexto = document.getElementById(
      "card-price"
    ).value;

    const preco = Number(precoTexto);

    const imagem = document.getElementById(
      "card-image"
    ).value.trim();

    const esporte = document.getElementById(
      "card-sport"
    ).value;

    const status = document.getElementById(
      "card-status"
    ).value;

    const numeracao = document.getElementById(
      "card-serial-number"
    ).value.trim();

    const tipos = [
      ...document.querySelectorAll(
        'input[name="card-type"]:checked'
      )
    ].map(campo => campo.value);

    if (!titulo) {
      adminCardMessage.textContent =
        "Digite o nome do card.";
      return;
    }

    if (
      precoTexto === "" ||
      !Number.isFinite(preco) ||
      preco < 0
    ) {
      adminCardMessage.textContent =
        "Informe um preço válido.";
      return;
    }

    const dadosCard = {
      title: titulo,
      description: descricao,
      price: preco,
      image_url: imagem || null,
      sport: esporte,
      status: status,
      serial_number: numeracao || null,
      card_types: tipos
    };

    const botaoSalvar = document.getElementById(
      "admin-save-card"
    );

    botaoSalvar.disabled = true;
    adminCardMessage.textContent = "Salvando card...";

    try {
      let resultado;

      if (cardEmEdicao) {
        resultado = await cliente
          .from("cards")
          .update(dadosCard)
          .eq("id", cardEmEdicao);
      } else {
        resultado = await cliente
          .from("cards")
          .insert(dadosCard);
      }

      if (resultado.error) {
        throw resultado.error;
      }

      adminCardMessage.textContent =
        "Card salvo com sucesso!";

      cardEmEdicao = null;

      limparFormularioCard();
      adminCardForm.hidden = true;

      await carregarCardsAdmin();
      await carregarCardsLoja();

    } catch (erro) {
      console.error("Erro ao salvar card:", erro);

      adminCardMessage.textContent =
        "Erro ao salvar: " + erro.message;

    } finally {
      botaoSalvar.disabled = false;
    }
  });

// ==========================================
// LISTAR CARDS NO PAINEL
// ==========================================

async function carregarCardsAdmin() {
  if (!usuarioAdministrador || !adminCardsList) {
    return;
  }

  adminCardsList.textContent = "Carregando cards...";

  const { data, error } = await cliente
    .from("cards")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    adminCardsList.textContent =
      "Erro ao carregar cards: " + error.message;
    return;
  }

  const cards = data || [];

  if (!cards.length) {
    adminCardsList.innerHTML = `
      <p>Nenhum card cadastrado ainda.</p>
    `;
    return;
  }

  adminCardsList.innerHTML = cards.map(card => `
    <div class="admin-card-item">
      ${
        card.image_url
          ? `
            <img
              src="${escapar(card.image_url)}"
              alt="${escapar(card.title)}"
              loading="lazy"
            >
          `
          : ""
      }

      <div>
        <strong>${escapar(card.title)}</strong>

        <p>
          R$ ${formatarPreco(card.price)}
        </p>

        <small>
          ${card.status === "published"
            ? "DISPONÍVEL"
            : "RASCUNHO"}
        </small>
      </div>

      <button
        type="button"
        class="admin-edit-card"
        data-id="${escapar(card.id)}"
      >
        EDITAR
      </button>
    </div>
  `).join("");

  // EDITAR CARD EXISTENTE

  adminCardsList.querySelectorAll(".admin-edit-card")
    .forEach(botao => {
      botao.addEventListener("click", () => {
        const card = cards.find(
          item => String(item.id) ===
            String(botao.dataset.id)
        );

        if (!card) return;

        cardEmEdicao = card.id;

        document.getElementById("card-title").value =
          card.title || "";

        document.getElementById("card-description").value =
          card.description || "";

        document.getElementById("card-price").value =
          card.price ?? 0;

        document.getElementById("card-image").value =
          card.image_url || "";

        document.getElementById("card-sport").value =
          card.sport || "futebol";

        document.getElementById("card-status").value =
          card.status || "draft";

        document.getElementById(
          "card-serial-number"
        ).value = card.serial_number || "";

        const tiposSalvos = Array.isArray(
          card.card_types
        ) ? card.card_types : [];

        document.querySelectorAll(
          'input[name="card-type"]'
        ).forEach(campo => {
          campo.checked = tiposSalvos.includes(
            campo.value
          );
        });

        adminCardForm.hidden = false;

        adminCardForm.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      });
    });
}

// ==========================================
// RECUPERAÇÃO DE SENHA
// ==========================================

const resetPasswordPanel = document.getElementById(
  "reset-password-panel"
);

const resetPasswordMessage = document.getElementById(
  "reset-password-message"
);

// SOLICITAR E-MAIL DE RECUPERAÇÃO

document.getElementById("forgot-password")
  ?.addEventListener("click", async () => {
    const email = document.getElementById(
      "auth-email"
    )?.value.trim();

    if (!email) {
      authMessage.textContent =
        "Digite seu e-mail antes de recuperar a senha.";
      return;
    }

    authMessage.textContent =
      "Enviando link de recuperação...";

    const { error } = await cliente.auth
      .resetPasswordForEmail(email, {
        redirectTo:
          window.location.origin +
          window.location.pathname
      });

    if (error) {
      authMessage.textContent =
        "Erro: " + error.message;
      return;
    }

    authMessage.textContent =
      "Se o e-mail estiver cadastrado, você receberá um link de recuperação.";
  });

// ==========================================
// ABRIR TELA DE NOVA SENHA
// ==========================================

let recuperandoSenha = false;

cliente.auth.onAuthStateChange((evento) => {
  if (evento === "PASSWORD_RECOVERY") {
    recuperandoSenha = true;

    mostrarTela(null);

    if (resetPasswordPanel) {
      resetPasswordPanel.hidden = false;
    }

    if (adminPanel) {
      adminPanel.hidden = true;
    }

    if (accountPanel) {
      accountPanel.hidden = true;
    }
  }
});

// ==========================================
// SALVAR NOVA SENHA
// ==========================================

document.getElementById("save-new-password")
  ?.addEventListener("click", async () => {
    const senha = document.getElementById(
      "new-password"
    )?.value;

    const confirmar = document.getElementById(
      "confirm-new-password"
    )?.value;

    if (!senha || !confirmar) {
      resetPasswordMessage.textContent =
        "Preencha os dois campos.";
      return;
    }

    if (senha.length < 6) {
      resetPasswordMessage.textContent =
        "A senha precisa ter pelo menos 6 caracteres.";
      return;
    }

    if (senha !== confirmar) {
      resetPasswordMessage.textContent =
        "As senhas não coincidem.";
      return;
    }

    resetPasswordMessage.textContent =
      "Salvando nova senha...";

    const { error } = await cliente.auth.updateUser({
      password: senha
    });

    if (error) {
      resetPasswordMessage.textContent =
        "Erro: " + error.message;
      return;
    }

    recuperandoSenha = false;

    resetPasswordMessage.textContent =
      "Senha atualizada com sucesso!";

    setTimeout(() => {
      resetPasswordPanel.hidden = true;
      atualizarSessao();
    }, 1500);
  });

// ==========================================
// VOLTAR DA TELA DE RECUPERAÇÃO
// ==========================================

document.getElementById("reset-back")
  ?.addEventListener("click", () => {
    if (resetPasswordPanel) {
      resetPasswordPanel.hidden = true;
    }

    recuperandoSenha = false;
    mostrarTela(null);
  });

// ==========================================
// FECHAR CARRINHO AO CLICAR FORA
// ==========================================

cartOverlay?.addEventListener("click", evento => {
  if (evento.target === cartOverlay) {
    fecharCarrinho();
  }
});

// ==========================================
// ATUALIZAÇÃO INICIAL DO SITE
// ==========================================

document.addEventListener("DOMContentLoaded", () => {
  atualizarCarrinho();
});

// ==========================================
// FIM DO APP.JS
// SC CARDS & BREAKS
// ==========================================

/* ==========================================
   SC CARDS & BREAKS
   CORREÇÃO DA TELA DO BREAK
   E SELEÇÃO DE VAGAS
   ========================================== */

const scEstilo = document.createElement("style");
scEstilo.textContent = `
  .break-product-section {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 30px;
    align-items: start;
    margin: 24px 0 35px;
  }

  .break-product-image {
    display: block;
    width: 100%;
    max-width: 100%;
    height: auto;
    max-height: 430px;
    object-fit: contain;
    border-radius: 16px;
    background: #151515;
  }

  .break-info {
    min-width: 0;
  }

  .break-info h2 {
    overflow-wrap: anywhere;
  }

  .break-top {
    margin-bottom: 20px;
  }

  .break-navigation,
  .break-bottom-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin: 18px 0;
  }

  .break-navigation button,
  .break-bottom-actions button {
    border: 1px solid #d6ad57;
    border-radius: 10px;
    background: #151515;
    color: #eac878;
    padding: 12px 18px;
    font-weight: 700;
    cursor: pointer;
  }

  .break-how,
  .pots-container,
  .spots-section,
  .related-section {
    margin: 30px 0;
  }

  .pots-container {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 18px;
  }

  .pot-card {
    background: #141414;
    border: 1px solid #30291d;
    border-radius: 16px;
    padding: 22px;
  }

  .pot-card ul {
    padding-left: 20px;
    line-height: 1.9;
  }

  #spots-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(115px, 1fr));
    gap: 12px;
    margin-top: 20px;
  }

  #spots-grid .spot-item {
    min-height: 95px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 6px;
    padding: 12px 8px;
    border-radius: 12px;
    border: 1px solid #51452c;
    background: #171717;
    color: #f5f1e9;
    font: inherit;
    text-align: center;
    overflow-wrap: anywhere;
  }

  #spots-grid .spot-item.free {
    cursor: pointer;
    border-color: #a68b53;
  }

  #spots-grid .spot-item.free:hover {
    background: #292216;
  }

  #spots-grid .spot-item.reserved,
  #spots-grid .spot-item.paid {
    opacity: .55;
    cursor: not-allowed;
  }

  #spots-grid .spot-item strong {
    font-size: 14px;
  }

  #spots-grid .spot-item small {
    color: #d6ad57;
  }

  .sc-selection-overlay {
    position: fixed;
    inset: 0;
    z-index: 9999;
    background: rgba(0,0,0,.84);
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 20px;
  }

  .sc-selection-overlay[hidden] {
    display: none !important;
  }

  .sc-selection-box {
    position: relative;
    width: 100%;
    max-width: 410px;
    padding: 28px;
    border-radius: 20px;
    border: 1px solid #66512b;
    background: #151515;
    color: #fff;
    box-shadow: 0 20px 70px #0009;
    text-align: center;
  }

  .sc-selection-box h3 {
    margin: 12px 0;
    font-size: 23px;
  }

  .sc-selection-price {
    color: #e8be66;
    font-size: 28px;
    font-weight: 800;
    margin: 20px 0;
  }

  .sc-selection-actions {
    display: grid;
    gap: 10px;
    margin-top: 18px;
  }

  .sc-selection-actions button {
    width: 100%;
    padding: 14px;
    border-radius: 10px;
    font: inherit;
    font-weight: 800;
    cursor: pointer;
  }

  .sc-selection-confirm {
    background: #d6ad57;
    color: #111;
    border: none;
  }

  .sc-selection-cancel {
    background: transparent;
    color: #eee;
    border: 1px solid #555;
  }

  .sc-selection-message {
    color: #d9d2c5;
    font-size: 13px;
  }

  @media (max-width: 700px) {
    .break-product-section,
    .pots-container {
      grid-template-columns: 1fr;
    }

    .break-product-image {
      max-height: 290px;
    }

    #spots-grid {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 8px;
    }

    .break-navigation button,
    .break-bottom-actions button {
      flex: 1;
      font-size: 12px;
    }
  }
`;
document.head.appendChild(scEstilo);


/* JANELA DE SELEÇÃO */

const scSelectionOverlay = document.createElement("div");
scSelectionOverlay.className = "sc-selection-overlay";
scSelectionOverlay.hidden = true;

scSelectionOverlay.innerHTML = `
  <div class="sc-selection-box"
       role="dialog"
       aria-modal="true"
       aria-labelledby="sc-selection-title">

    <p class="eyebrow">SC CARDS & BREAKS</p>

    <h3 id="sc-selection-title">
      CONFIRMAR SELEÇÃO
    </h3>

    <p id="sc-selection-break"></p>

    <h3 id="sc-selection-name"></h3>

    <div class="sc-selection-price"
         id="sc-selection-price"></div>

    <p class="sc-selection-message"
       id="sc-selection-message">
      Confira sua escolha antes de continuar.
    </p>

    <div class="sc-selection-actions">
      <button type="button"
              id="sc-selection-confirm"
              class="sc-selection-confirm">
        ADICIONAR AO CARRINHO
      </button>

      <button type="button"
              id="sc-selection-cancel"
              class="sc-selection-cancel">
        CANCELAR
      </button>
    </div>
  </div>
`;

document.body.appendChild(scSelectionOverlay);

let scVagaSelecionada = null;

function scFecharSelecao() {
  scSelectionOverlay.hidden = true;
  scVagaSelecionada = null;
}

document.getElementById("sc-selection-cancel")
  .addEventListener("click", scFecharSelecao);

scSelectionOverlay.addEventListener("click", evento => {
  if (evento.target === scSelectionOverlay) {
    scFecharSelecao();
  }
});

function scAbrirSelecao(vaga) {
  scVagaSelecionada = vaga;

  document.getElementById("sc-selection-break")
    .textContent = vaga.titulo;

  document.getElementById("sc-selection-name")
    .textContent = vaga.nome;

  document.getElementById("sc-selection-price")
    .textContent = "R$ " + formatarPreco(vaga.preco);

  const botao = document.getElementById(
    "sc-selection-confirm"
  );

  botao.textContent = usuarioAtual
    ? "ADICIONAR AO CARRINHO"
    : "ENTRAR PARA CONTINUAR";

  document.getElementById("sc-selection-message")
    .textContent = usuarioAtual
      ? "Confira sua vaga antes de adicionar."
      : "É necessário entrar ou criar uma conta para continuar.";

  scSelectionOverlay.hidden = false;
  botao.focus();
}

document.getElementById("sc-selection-confirm")
  .addEventListener("click", async () => {
    const vaga = scVagaSelecionada;
    if (!vaga) return;

    if (!usuarioAtual) {
      scFecharSelecao();
      mostrarTela(authPanel);
      return;
    }

    const botao = document.getElementById(
      "sc-selection-confirm"
    );

    botao.disabled = true;

    try {
      // Confere se a vaga ainda aparece disponível.
      const { data, error } = await cliente
        .from("break_spots")
        .select("status")
        .eq("id", vaga.id)
        .single();

      if (error) throw error;

      if (!data || data.status !== "free") {
        alert("Essa vaga não está mais disponível.");
        scFecharSelecao();
        return;
      }

      const jaExiste = carrinho.some(item =>
        item.tipo === "break" &&
        String(item.id) === String(vaga.id)
      );

      if (jaExiste) {
        alert("Essa vaga já está no seu carrinho.");
        scFecharSelecao();
        return;
      }

      carrinho.push({
        tipo: "break",
        id: vaga.id,
        break_id: vaga.break_id,
        titulo: vaga.titulo,
        nome: vaga.nome,
        preco: Number(vaga.preco),
        quantidade: 1
      });

      atualizarCarrinho();
      scFecharSelecao();

      // O carrinho não abre automaticamente.
      // O comprador pode continuar escolhendo vagas.

    } catch (erro) {
      alert("Não foi possível verificar a vaga. Tente novamente.");
      console.error(erro);
    } finally {
      botao.disabled = false;
    }
  });


/* TELA DO BREAK NO VISUAL ANTERIOR */

async function abrirBreak(id, breaks = []) {
  const item = breaks.find(
    b => String(b.id) === String(id)
  );

  if (!item) {
    alert("Break não encontrado.");
    return;
  }

  scFecharSelecao();

  lista.hidden = true;
  detalhe.hidden = false;
  document.body.classList.add("break-open");
  detalhe.scrollTop = 0;

  const formato = item.break_format || "numbers";

  const nomesFormatos = {
    numbers: "Números",
    teams: "Times",
    players: "Jogadores"
  };

  const imagem = item.image_url
    ? `<img src="${escapar(item.image_url)}"
            alt="${escapar(item.title)}"
            class="break-product-image">`
    : `<div class="image-placeholder">
         Imagem em breve
       </div>`;

  const checklist = item.checklist_url
    ? `<a class="outline-button"
          href="${escapar(item.checklist_url)}"
          target="_blank"
          rel="noopener noreferrer">
         VER CHECKLIST
       </a>`
    : "";

  const descricao = escapar(
    item.description || ""
  ).replace(/\n/g, "<br>");

  const temPotes =
    formato === "numbers" &&
    /merlin/i.test(item.title || "") &&
    /uefa/i.test(item.title || "");

  const secaoPotes = temPotes ? `
    <section class="break-how">
      <span class="eyebrow">ENTENDA O PROCESSO</span>
      <h3>Como funciona o break?</h3>
      <p>
        Cada número recebe dois times sorteados:
        um do Pote A e outro do Pote B.
      </p>
    </section>

    <div class="pots-container">
      <section class="pot-card">
        <span class="eyebrow">PRIMEIRO SORTEIO</span>
        <h3>POTE A</h3>
        <ul>
          ${poteA.map(time =>
            `<li>${escapar(time)}</li>`
          ).join("")}
        </ul>
      </section>

      <section class="pot-card">
        <span class="eyebrow">SEGUNDO SORTEIO</span>
        <h3>POTE B</h3>
        <ul>
          ${poteB.map(time =>
            `<li>${escapar(time)}</li>`
          ).join("")}
        </ul>
      </section>
    </div>
  ` : "";

  conteudo.innerHTML = `
    <div class="break-top">
      <div class="break-navigation">
        <button type="button" id="sc-go-home">
          ← VOLTAR AO INÍCIO
        </button>

        <button type="button" id="sc-back-breaks">
          ← VOLTAR AOS BREAKS
        </button>
      </div>
    </div>

    <div class="break-product-section">
      ${imagem}

      <div class="break-info">
        <span class="eyebrow">SC CARDS & BREAKS</span>

        <h2>${escapar(item.title)}</h2>

        <p>${descricao}</p>

        <div class="break-price">
          R$ ${formatarPreco(item.price)}
        </div>

        <p>
          Formato: ${escapar(nomesFormatos[formato] || "Números")}
        </p>

        <p id="sc-break-availability">
          Carregando disponibilidade...
        </p>

        ${checklist}
      </div>
    </div>

    ${secaoPotes}

    <section class="spots-section">
      <span class="eyebrow">
        GARANTA SUA PARTICIPAÇÃO
      </span>

      <h3>Escolha sua vaga</h3>

      <div class="spots-legend">
        <span>🟢 Livre</span>
        <span>🟡 Reservado</span>
        <span>⚫ Pago</span>
      </div>

      <div id="spots-grid">
        Carregando vagas...
      </div>
    </section>

    <div class="break-bottom-actions">
      <button type="button" id="sc-bottom-home">
        VOLTAR AO INÍCIO
      </button>

      <button type="button" id="sc-bottom-breaks">
        VOLTAR AOS BREAKS
      </button>
    </div>

    <section class="related-section">
      <span class="eyebrow">
        CONTINUE EXPLORANDO
      </span>

      <h3>Você também pode gostar</h3>

      <div id="similar-products"></div>
    </section>
  `;

  document.getElementById("sc-go-home")
    .addEventListener("click", () => fecharBreak("inicio"));

  document.getElementById("sc-back-breaks")
    .addEventListener("click", () => fecharBreak("breaks"));

  document.getElementById("sc-bottom-home")
    .addEventListener("click", () => fecharBreak("inicio"));

  document.getElementById("sc-bottom-breaks")
    .addEventListener("click", () => fecharBreak("breaks"));

  try {
    const { data, error } = await cliente
      .from("break_spots")
      .select(
        "id, break_id, spot_number, slot_label, slot_price, status"
      )
      .eq("break_id", id)
      .order("spot_number", { ascending: true });

    if (error) throw error;

    const vagas = data || [];
    const livres = vagas.filter(
      vaga => vaga.status === "free"
    ).length;

    document.getElementById("sc-break-availability")
      .textContent =
        `${livres} de ${vagas.length} vagas disponíveis`;

    const grade = document.getElementById("spots-grid");

    grade.innerHTML = vagas.length
      ? vagas.map(vaga => {
          const nome = vaga.slot_label ||
            `Número ${vaga.spot_number}`;

          const preco = vaga.slot_price != null
            ? Number(vaga.slot_price)
            : Number(item.price || 0);

          const status = vaga.status === "paid"
            ? "PAGO"
            : vaga.status === "reserved"
              ? "RESERVADO"
              : "LIVRE";

          const livre = vaga.status === "free";

          return `
            <button
              type="button"
              class="spot-item ${escapar(vaga.status)}"
              data-spot-id="${escapar(vaga.id)}"
              ${livre ? "" : "disabled"}
            >
              <strong>${escapar(nome)}</strong>
              <span>R$ ${formatarPreco(preco)}</span>
              <small>${status}</small>
            </button>
          `;
        }).join("")
      : "<p>Nenhuma vaga cadastrada.</p>";

    grade.querySelectorAll(".spot-item.free")
      .forEach(botao => {
        botao.addEventListener("click", () => {
          const vaga = vagas.find(
            v => String(v.id) ===
              String(botao.dataset.spotId)
          );

          if (!vaga) return;

          const nome = vaga.slot_label ||
            `Número ${vaga.spot_number}`;

          const preco = vaga.slot_price != null
            ? Number(vaga.slot_price)
            : Number(item.price || 0);

          scAbrirSelecao({
            id: vaga.id,
            break_id: id,
            titulo: item.title,
            nome,
            preco
          });
        });
      });

  } catch (erro) {
    console.error("Erro nas vagas:", erro);

    const grade = document.getElementById("spots-grid");

    if (grade) {
      grade.textContent =
        "Não foi possível carregar as vagas: " +
        erro.message;
    }
  }

  carregarProdutosSemelhantes(id);
}

/* FIM DA CORREÇÃO */

/* ==========================================
   SC CARDS & BREAKS
   MELHORIAS COMPLETAS DA TELA DO BREAK
   ========================================== */

(function () {
  const css = document.createElement("style");

  css.textContent = `
    /* NAVEGAÇÃO NO TOPO */

    body.break-open .break-top {
      position: sticky !important;
      top: 0 !important;
      z-index: 950 !important;
      background: rgba(9,9,9,.98) !important;
      padding: 12px 8px !important;
      margin: 0 0 24px !important;
      border-bottom: 1px solid #443720;
      backdrop-filter: blur(12px);
    }

    body.break-open .break-navigation {
      display: flex !important;
      gap: 10px !important;
      margin: 0 !important;
    }

    body.break-open .break-navigation button {
      flex: 1;
      min-width: 0;
      padding: 13px 8px !important;
      border-radius: 10px !important;
      font-size: 12px !important;
      font-weight: 800 !important;
      cursor: pointer;
    }

    body.break-open #sc-go-home {
      background: #151515 !important;
      border: 1px solid #d6ad57 !important;
      color: #d6ad57 !important;
    }

    body.break-open #sc-back-breaks {
      background: #d6ad57 !important;
      border: 1px solid #d6ad57 !important;
      color: #111 !important;
    }

    body.break-open .break-bottom-actions {
      display: none !important;
    }

    /* IMAGEM DO BREAK */

    body.break-open .break-product-section {
      display: grid;
      grid-template-columns: minmax(0,1fr) minmax(0,1fr);
      gap: 26px;
      align-items: start;
    }

    body.break-open .break-product-image {
      width: 100%;
      max-width: 100%;
      max-height: 430px;
      height: auto;
      object-fit: contain;
      border-radius: 16px;
    }

    /* POTES */

    .sc-potes-section {
      margin: 34px 0;
    }

    .sc-potes-section h3 {
      font-size: 25px;
      margin: 10px 0;
    }

    .sc-potes-description {
      color: #bdb6a9;
      line-height: 1.8;
      margin-bottom: 22px;
    }

    .sc-potes-grid {
      display: grid;
      grid-template-columns: repeat(2,minmax(0,1fr));
      gap: 18px;
    }

    .sc-pote {
      padding: 24px;
      border-radius: 16px;
      border: 1px solid #493b22;
      background: #141414;
    }

    .sc-pote h4 {
      color: #d6ad57;
      font-size: 23px;
      margin: 10px 0 18px;
    }

    .sc-pote ul {
      list-style: none;
      padding: 0;
      margin: 0;
    }

    .sc-pote li {
      padding: 11px 0;
      border-bottom: 1px solid #30291d;
      color: #eee9df;
      font-size: 14px;
    }

    .sc-pote li:last-child {
      border-bottom: 0;
    }

    /* PRODUTOS RELACIONADOS */

    .sc-related-heading {
      margin: 42px 0 20px;
    }

    .sc-related-heading h3 {
      font-size: 25px;
      margin: 8px 0;
    }

    .sc-related-heading em {
      color: #d6ad57;
      font-style: normal;
    }

    #similar-products .similar-grid {
      display: grid;
      grid-template-columns: repeat(
        auto-fit,minmax(190px,1fr)
      );
      gap: 18px;
    }

    #similar-products .similar-card {
      background: #141414;
      border: 1px solid #40351f;
      border-radius: 15px;
      padding: 14px;
      overflow: hidden;
    }

    #similar-products .similar-card img {
      width: 100%;
      height: 180px;
      object-fit: contain;
      border-radius: 10px;
    }

    #similar-products .similar-card button {
      width: 100%;
      background: #d6ad57;
      border: none;
      border-radius: 9px;
      padding: 12px;
      color: #111;
      font-weight: 800;
      cursor: pointer;
    }

    /* LOGIN PERSONALIZADO */

    .sc-premium-login {
      position: fixed;
      inset: 0;
      z-index: 11000;
      background: rgba(0,0,0,.87);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }

    .sc-premium-login[hidden] {
      display: none !important;
    }

    .sc-premium-login-box {
      width: 100%;
      max-width: 410px;
      padding: 28px 22px;
      background: #151515;
      border: 1px solid #786038;
      border-radius: 20px;
      color: white;
      text-align: center;
      box-shadow: 0 25px 75px #000b;
    }

    .sc-premium-login-box h3 {
      font-size: 24px;
      color: #e5bd6c;
      margin: 12px 0;
    }

    .sc-premium-login-box p {
      color: #bdb7ab;
      line-height: 1.6;
    }

    .sc-premium-login-actions {
      display: grid;
      gap: 11px;
      margin-top: 24px;
    }

    .sc-premium-login-actions button {
      width: 100%;
      padding: 15px;
      border-radius: 10px;
      font-size: 13px;
      font-weight: 800;
      cursor: pointer;
    }

    #sc-premium-enter {
      background: #d6ad57;
      border: none;
      color: #111;
    }

    #sc-premium-register {
      background: transparent;
      border: 1px solid #d6ad57;
      color: #d6ad57;
    }

    #sc-premium-cancel {
      background: transparent;
      border: none;
      color: #aaa;
    }

    @media(max-width:700px) {
      body.break-open .break-product-section,
      .sc-potes-grid {
        grid-template-columns: 1fr;
      }

      body.break-open .break-product-image {
        max-height: 300px;
      }

      .sc-pote {
        padding: 19px;
      }

      body.break-open .break-navigation button {
        font-size: 11px !important;
        padding: 12px 5px !important;
      }

      #similar-products .similar-grid {
        grid-template-columns: repeat(2,minmax(0,1fr));
        gap: 10px;
      }

      #similar-products .similar-card img {
        height: 115px;
      }
    }
  `;

  document.head.appendChild(css);

  /* JANELA DE LOGIN */

  const loginModal = document.createElement("div");
  loginModal.className = "sc-premium-login";
  loginModal.hidden = true;

  loginModal.innerHTML = `
    <div class="sc-premium-login-box"
         role="dialog"
         aria-modal="true"
         aria-labelledby="sc-premium-title">

      <span class="eyebrow">
        SC CARDS & BREAKS
      </span>

      <h3 id="sc-premium-title">
        SUA PRÓXIMA CARTA COMEÇA AQUI
      </h3>

      <p>
        Entre na sua conta ou faça seu cadastro
        para continuar com a vaga escolhida.
      </p>

      <div class="sc-premium-login-actions">
        <button type="button" id="sc-premium-enter">
          ENTRAR NA MINHA CONTA
        </button>

        <button type="button" id="sc-premium-register">
          CRIAR MINHA CONTA
        </button>

        <button type="button" id="sc-premium-cancel">
          VOLTAR AO BREAK
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(loginModal);

  function fecharLoginPremium() {
    loginModal.hidden = true;
  }

  document.getElementById("sc-premium-enter")
    .addEventListener("click", () => {
      fecharLoginPremium();
      mostrarTela(authPanel);
    });

  document.getElementById("sc-premium-register")
    .addEventListener("click", () => {
      fecharLoginPremium();
      mostrarTela(signupPanel);
    });

  document.getElementById("sc-premium-cancel")
    .addEventListener("click", fecharLoginPremium);

  loginModal.addEventListener("click", evento => {
    if (evento.target === loginModal) {
      fecharLoginPremium();
    }
  });

  /* INTERCEPTAR CONFIRMAÇÃO SEM LOGIN */

  const confirmar = document.getElementById(
    "sc-selection-confirm"
  );

  if (confirmar) {
    confirmar.addEventListener(
      "click",
      evento => {
        if (usuarioAtual) return;

        evento.preventDefault();
        evento.stopImmediatePropagation();

        if (typeof scFecharSelecao === "function") {
          scFecharSelecao();
        }

        loginModal.hidden = false;
      },
      true
    );
  }

  /* IDENTIFICAR O BREAK MERLIN UEFA */

  function ehMerlinUEFA(area) {
    const titulo = area.querySelector(
      ".break-info h2, .break-detail-info h2"
    )?.textContent || "";

    return /merlin/i.test(titulo) &&
           /uefa/i.test(titulo);
  }

  /* GARANTIR NAVEGAÇÃO NO TOPO */

  function corrigirTopo(area) {
    let topo = area.querySelector(".break-top");

    if (!topo) {
      topo = document.createElement("div");
      topo.className = "break-top";

      topo.innerHTML = `
        <div class="break-navigation">
          <button type="button" id="sc-go-home">
            ← VOLTAR AO INÍCIO
          </button>

          <button type="button" id="sc-back-breaks">
            ← VOLTAR AOS BREAKS
          </button>
        </div>
      `;

      area.prepend(topo);
    }

    topo.style.display = "";

    const botaoInicio = topo.querySelector(
      "#sc-go-home"
    );

    const botaoBreaks = topo.querySelector(
      "#sc-back-breaks"
    );

    if (botaoInicio && !botaoInicio.dataset.scBound) {
      botaoInicio.dataset.scBound = "1";
      botaoInicio.addEventListener("click", () => {
        fecharBreak("inicio");
      });
    }

    if (botaoBreaks && !botaoBreaks.dataset.scBound) {
      botaoBreaks.dataset.scBound = "1";
      botaoBreaks.addEventListener("click", () => {
        fecharBreak("breaks");
      });
    }
  }

  /* INSERIR POTES ACIMA DOS NÚMEROS */

  function corrigirPotes(area) {
    if (!ehMerlinUEFA(area)) return;

    const vagas = area.querySelector(
      ".spots-section, .break-spots-section"
    );

    if (!vagas) return;

    // Evita duplicar os potes já existentes.
    const potesExistentes = area.querySelector(
      ".pots-container, .sc-restored-pots, .sc-potes-section"
    );

    if (potesExistentes) {
      if (potesExistentes.nextElementSibling !== vagas) {
        vagas.before(potesExistentes);
      }
      return;
    }

    const secao = document.createElement("section");
    secao.className = "sc-potes-section";

    secao.innerHTML = `
      <span class="eyebrow">ENTENDA O PROCESSO</span>

      <h3>COMO FUNCIONA O BREAK?</h3>

      <p class="sc-potes-description">
        Cada número recebe dois times sorteados:
        um do Pote A e outro do Pote B.
        Os cards encontrados desses times
        pertencem ao participante correspondente.
      </p>

      <div class="sc-potes-grid">
        <div class="sc-pote">
          <span class="eyebrow">PRIMEIRO SORTEIO</span>
          <h4>POTE A</h4>

          <ul>
            ${poteA.map(time =>
              `<li>${escapar(time)}</li>`
            ).join("")}
          </ul>
        </div>

        <div class="sc-pote">
          <span class="eyebrow">SEGUNDO SORTEIO</span>
          <h4>POTE B</h4>

          <ul>
            ${poteB.map(time =>
              `<li>${escapar(time)}</li>`
            ).join("")}
          </ul>
        </div>
      </div>
    `;

    vagas.before(secao);
  }

  /* PRODUTOS RELACIONADOS */

  function corrigirRelacionados(area) {
    const relacionados = area.querySelector(
      "#similar-products"
    );

    if (!relacionados) return;

    // Mantém relacionados como última seção.
    if (relacionados.nextElementSibling) {
      area.appendChild(relacionados);
    }

    // A função existente consulta os outros
    // breaks abertos diretamente no Supabase.
    if (
      typeof carregarProdutosSemelhantes === "function" &&
      !relacionados.dataset.scCarregado
    ) {
      relacionados.dataset.scCarregado = "1";

      const titulo = area.querySelector(
        ".break-info h2, .break-detail-info h2"
      )?.textContent || "";

      cliente.from("breaks")
        .select("id")
        .eq("status", "open")
        .eq("title", titulo)
        .limit(1)
        .then(({data}) => {
          if (
            data &&
            data[0] &&
            relacionados.isConnected
          ) {
            carregarProdutosSemelhantes(data[0].id);
          }
        });
    }
  }

  /* APLICAR TUDO NA TELA DO BREAK */

  function atualizarTelaBreak() {
    if (
      !document.body.classList.contains("break-open")
    ) return;

    const area = document.getElementById(
      "break-detail-content"
    );

    if (!area || !area.querySelector(".break-info h2")) {
      return;
    }

    corrigirTopo(area);
    corrigirPotes(area);
    corrigirRelacionados(area);
  }

  const areaBreak = document.getElementById(
    "break-detail-content"
  );

  if (areaBreak) {
    let atualizacaoPendente = false;

    const observador = new MutationObserver(() => {
      if (atualizacaoPendente) return;

      atualizacaoPendente = true;

      requestAnimationFrame(() => {
        atualizacaoPendente = false;
        atualizarTelaBreak();
      });
    });

    observador.observe(areaBreak, {
      childList: true,
      subtree: false
    });
  }

  atualizarTelaBreak();
})();

/* SC CARDS — BREAKS E CARDS RELACIONADOS */

carregarProdutosSemelhantes = async function(breakAtualId) {
  const area = document.getElementById("similar-products");
  if (!area) return;

  area.innerHTML = "<p>Carregando produtos relacionados...</p>";

  const [resultadoBreaks, resultadoCards] = await Promise.all([
    cliente.from("breaks")
      .select("id,title,image_url,price")
      .eq("status", "open")
      .neq("id", breakAtualId)
      .limit(4),

    cliente.from("cards")
      .select("id,title,image_url,price")
      .eq("status", "published")
      .limit(4)
  ]);

  const breaks = resultadoBreaks.data || [];
  const cards = resultadoCards.data || [];

  function imagem(item) {
    return item.image_url
      ? `<img src="${escapar(item.image_url)}"
             alt="${escapar(item.title)}"
             loading="lazy">`
      : `<div class="image-placeholder">Imagem em breve</div>`;
  }

  function produto(item, tipo) {
    return `
      <article class="break-card similar-card">
        ${imagem(item)}
        <h4>${escapar(item.title)}</h4>
        <strong>R$ ${formatarPreco(item.price)}</strong>
        <button type="button"
          class="sc-related-open"
          data-type="${tipo}"
          data-id="${escapar(item.id)}">
          ${tipo === "break" ? "VER BREAK" : "VER CARD"}
        </button>
      </article>
    `;
  }

  if (!breaks.length && !cards.length) {
    area.innerHTML = "";
    return;
  }

  area.innerHTML = `
    <section class="similar-section">
      <p class="eyebrow">CONTINUE EXPLORANDO</p>
      <h3>PRODUTOS <em>RELACIONADOS</em></h3>

      ${breaks.length ? `
        <h4>OUTROS BREAKS</h4>
        <div class="similar-grid">
          ${breaks.map(item => produto(item, "break")).join("")}
        </div>
      ` : ""}

      ${cards.length ? `
        <h4 style="margin-top:28px">CARDS DISPONÍVEIS</h4>
        <div class="similar-grid">
          ${cards.map(item => produto(item, "card")).join("")}
        </div>
      ` : ""}
    </section>
  `;

  area.querySelectorAll(".sc-related-open")
    .forEach(botao => {
      botao.addEventListener("click", async () => {
        const id = botao.dataset.id;

        if (botao.dataset.type === "card") {
          fecharBreak("inicio");
          const secaoCards = document.getElementById("cards");
          if (secaoCards) {
            secaoCards.scrollIntoView({behavior:"smooth"});
          }
          return;
        }

        const {data, error} = await cliente
          .from("breaks")
          .select("*")
          .eq("id", id)
          .eq("status", "open")
          .single();

        if (error || !data) return;

        await abrirBreak(id, [data]);
        window.scrollTo({top:0,behavior:"smooth"});
      });
    });
};
