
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
    // Evita deixar a página presa em "Carregando breaks..."
    // quando a conexão com o Supabase não responde.
    const { data, error } = await Promise.race([
      cliente.from("breaks").select("*").eq("status", "open"),
      new Promise((_, reject) => setTimeout(
        () => reject(new Error("Tempo de conexão esgotado. Tente novamente.")),
        12000
      ))
    ]);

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
    lista.innerHTML = `
      <p>Não foi possível carregar os breaks: ${escapar(erro.message)}</p>
      <button type="button" class="gold-button" id="sc-retry-breaks">
        TENTAR NOVAMENTE
      </button>
    `;
    document.getElementById("sc-retry-breaks")
      ?.addEventListener("click", carregarBreaks);
    console.error("Erro nos breaks:", erro);
  }
}

// ABRIR DETALHES DO BREAK

// BOTÃO SUPERIOR DE VOLTAR

document.getElementById("back-to-breaks")
  ?.addEventListener("click", () => {
    fecharBreak("breaks");
  });

// ==========================================
// PRODUTOS SEMELHANTES
// ==========================================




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

// ==========================================
// MOSTRAR TELA ESPECÍFICA
// ==========================================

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

// ==========================================
// ABRIR LOGIN
// ==========================================

loginButton?.addEventListener("click", () => {
  if (usuarioAtual) {
    if (accountPanel) {
      accountPanel.hidden = false;
      document.body.classList.add("account-open");
      window.scrollTo(0, 0);
    }
    return;
  }

  mostrarTela(authPanel);
});

// ==========================================
// FECHAR LOGIN
// ==========================================

document.getElementById("auth-close")
  ?.addEventListener("click", () => {
    mostrarTela(null);
  });

// ==========================================
// ABRIR CADASTRO
// ==========================================

document.getElementById("register-submit")
  ?.addEventListener("click", () => {
    mostrarTela(signupPanel);
  });
// BOTÃO VOLTAR À LOJA

if (accountPanel) {
  const botaoVoltar = document.createElement("button");

  botaoVoltar.type = "button";
  botaoVoltar.textContent = "← VOLTAR À LOJA";
  botaoVoltar.className = "sc-account-back";

  accountPanel.prepend(botaoVoltar);

  botaoVoltar.addEventListener("click", () => {
    accountPanel.hidden = true;
    document.body.classList.remove("account-open");
    window.scrollTo(0, 0);
  });
}

// ==========================================
// VOLTAR AO LOGIN
// ==========================================

document.getElementById("signup-back")
  ?.addEventListener("click", () => {
    mostrarTela(authPanel);
  });

// ==========================================
// ENTRAR NA CONTA
// ==========================================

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

// ==========================================
// CRIAR CONTA
// ==========================================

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

document.body.classList.remove("account-open");
window.scrollTo(0, 0);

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

    if (breaks.some(item => String(item.id) === selecionado)) {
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

// ==========================================
// CARREGAR NÚMEROS DO BREAK
// ==========================================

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
      "id, spot_number, slot_label, slot_price, status, reserved_name, reserved_until"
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

        const reservaTemporaria =
          status === "reserved" &&
          vaga.reserved_until !== null;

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

            ${reservaTemporaria
              ? `<small>Reserva temporária</small>`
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
      : nome || vagaAdminSelecionada.reserved_name || null,

    // Reservas manuais não expiram.
    reserved_until: null,

    // Remove o vínculo de uma reserva temporária anterior.
    buyer_id: null,

    // Ao liberar, limpa a data anterior.
    reserved_at: novoStatus === "free"
      ? null
      : new Date().toISOString()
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
        ? "Vaga reservada sem prazo de expiração!"
        : "Vaga liberada!";

  await carregarNumerosAdmin();
}

// ==========================================
// BOTÕES DO PAINEL ADMINISTRATIVO
// ==========================================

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

// ==========================================
// ABRIR CARRINHO
// ==========================================

function abrirCarrinho() {
  if (cartOverlay) {
    cartOverlay.hidden = false;
  }
}

// ==========================================
// FECHAR CARRINHO
// ==========================================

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
    return false;
  }

  const jaExiste = carrinho.some(
    item => item.tipo === "break" &&
      String(item.id) === String(vaga.id)
  );

  if (jaExiste) {
    alert("Essa vaga já está no seu carrinho.");
    abrirCarrinho();
    return false;
  }

  try {
    const { data, error } = await cliente.rpc(
      "sc_reservar_numero",
      { p_spot_id: vaga.id }
    );

    if (error) throw error;

    if (data?.success === false) {
      throw new Error(
        data.message || "A vaga não está disponível."
      );
    }

    carrinho.push({
      tipo: "break",
      id: vaga.id,
      break_id: vaga.break_id,
      titulo: vaga.titulo,
      nome: vaga.nome,
      preco: Number(vaga.preco),
      quantidade: 1,
      reserved_until: data?.reserved_until || null
    });

    atualizarCarrinho();

    // Atualiza imediatamente o número na tela do break.
    // O Supabase continua sendo a fonte oficial do status.
    const botaoVaga = [...document.querySelectorAll("#spots-grid .spot-item")]
      .find(botao => String(botao.dataset.spotId) === String(vaga.id));
    if (botaoVaga) {
      botaoVaga.classList.remove("free");
      botaoVaga.classList.add("reserved");
      botaoVaga.disabled = true;
      const statusVaga = botaoVaga.querySelector("small");
      if (statusVaga) statusVaga.textContent = "RESERVADO";
      const disponibilidade = document.getElementById("sc-break-availability");
      if (disponibilidade) {
        const total = document.querySelectorAll("#spots-grid .spot-item").length;
        const livres = document.querySelectorAll("#spots-grid .spot-item.free").length;
        disponibilidade.textContent = `${livres} de ${total} vagas disponíveis`;
      }
    }

    abrirCarrinho();
    return true;
  } catch (erro) {
    alert(
      "Não foi possível reservar essa vaga: " +
      erro.message
    );
    return false;
  }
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
    (item, indice) => {
      const vencimento =
        item.tipo === "break" && item.reserved_until
          ? new Date(item.reserved_until)
          : null;

      const vencimentoValido =
        vencimento &&
        !Number.isNaN(vencimento.getTime());

      return `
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

            ${vencimentoValido
              ? `
                <small class="cart-reservation-time">
                  Reserva até ${vencimento.toLocaleTimeString(
                    "pt-BR",
                    {
                      hour: "2-digit",
                      minute: "2-digit"
                    }
                  )}
                </small>
              `
              : ""}
          </div>

          <button
            type="button"
            class="remove-from-cart"
            data-index="${indice}"
          >
            REMOVER
          </button>
        </div>
      `;
    }
  ).join("");

  // ========================================
  // REMOVER ITEM E LIBERAR RESERVA
  // ========================================

  cartItems.querySelectorAll(".remove-from-cart")
    .forEach(botao => {
      botao.addEventListener("click", async () => {
        const indice = Number(botao.dataset.index);
        const item = carrinho[indice];

        if (!item) return;

        botao.disabled = true;
        botao.textContent = "REMOVENDO...";

        try {
          if (item.tipo === "break") {
            const { data, error } = await cliente.rpc(
              "sc_liberar_numero",
              { p_spot_id: item.id }
            );

            if (error) throw error;

            if (data?.success === false) {
              throw new Error(
                data.message ||
                "Não foi possível liberar a reserva."
              );
            }
          }

          const indiceAtual = carrinho.indexOf(item);

          if (indiceAtual !== -1) {
            carrinho.splice(indiceAtual, 1);
          }

          atualizarCarrinho();

          if (
            item.tipo === "break" &&
            typeof carregarBreaks === "function"
          ) {
            await carregarBreaks();
          }

        } catch (erro) {
          alert(
            "Não foi possível remover o item: " +
            erro.message
          );

          botao.disabled = false;
          botao.textContent = "REMOVER";
        }
      });
    });
}

// ==========================================
// FINALIZAÇÃO DO CARRINHO
// ==========================================
// FINALIZAÇÃO DO CARRINHO PELO WHATSAPP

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

    const itens = carrinho.map(item => {
      const nome = item.tipo === "break"
        ? `${item.titulo} - ${item.nome}`
        : item.titulo;

      const subtotal = item.preco * item.quantidade;

      return `• ${nome} (${item.quantidade}x) - R$ ${formatarPreco(subtotal)}`;
    }).join("\n");

    const total = carrinho.reduce(
      (soma, item) => soma + item.preco * item.quantidade,
      0
    );

    const mensagem =
      `Olá! Quero finalizar um pedido na SC Cards & Breaks.\n\n` +
      `${itens}\n\n` +
      `Total: R$ ${formatarPreco(total)}\n\n` +
      `Meu e-mail: ${usuarioAtual.email || ""}\n\n` +
      `Gostaria de confirmar a disponibilidade e combinar o pagamento.`;

    const link =
      "https://wa.me/5547991178204?text=" +
      encodeURIComponent(mensagem);

    window.open(link, "_blank");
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
const botaoExcluirCard = document.getElementById("admin-delete-card");

botaoExcluirCard?.addEventListener("click", async () => {
  if (!usuarioAdministrador || !cardEmEdicao) return;

  const nomeCard = document.getElementById("card-title").value.trim();

  const confirmar = confirm(
    `Deseja excluir definitivamente o card "${nomeCard}"? Essa ação não pode ser desfeita.`
  );

  if (!confirmar) return;

  botaoExcluirCard.disabled = true;
  adminCardMessage.textContent = "Excluindo card...";

  const { data, error } = await cliente
    .from("cards")
    .delete()
    .eq("id", cardEmEdicao)
    .select("id");

  botaoExcluirCard.disabled = false;

  if (error || !data?.length) {
    adminCardMessage.textContent =
      "Não foi possível excluir o card: " +
      (error?.message || "Verifique as permissões.");
    return;
  }

  cardEmEdicao = null;
  botaoExcluirCard.hidden = true;
  limparFormularioCard();
  adminCardForm.hidden = true;

  await carregarCardsAdmin();
  await carregarCardsLoja();

  alert("Card excluído com sucesso!");
});

// ==========================================
// ABRIR FORMULÁRIO DE NOVO CARD
// ==========================================

document.getElementById("admin-new-card")
  ?.addEventListener("click", () => {
    if (!usuarioAdministrador) return;

    cardEmEdicao = null;
    if (botaoExcluirCard) {
  botaoExcluirCard.hidden = true;
}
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
        if (botaoExcluirCard) {
  botaoExcluirCard.hidden = false;
}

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

// ==========================================
// SOLICITAR E-MAIL DE RECUPERAÇÃO
// ==========================================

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
      if (resetPasswordPanel) {
        resetPasswordPanel.hidden = true;
      }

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
// SC CARDS & BREAKS
// FIM DO BLOCO PRINCIPAL
// ==========================================

// ==========================================
// SC CARDS & BREAKS
// JANELA DE CONFIRMAÇÃO DE VAGA
// ==========================================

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

    <div
      class="sc-selection-price"
      id="sc-selection-price"
    ></div>

    <p
      class="sc-selection-message"
      id="sc-selection-message"
    >
      Confira sua escolha antes de continuar.
    </p>

    <div class="sc-selection-actions">

      <button
        type="button"
        id="sc-selection-confirm"
        class="sc-selection-confirm"
      >
        ADICIONAR AO CARRINHO
      </button>

      <button
        type="button"
        id="sc-selection-cancel"
        class="sc-selection-cancel"
      >
        CANCELAR
      </button>

    </div>
  </div>
`;

// ==========================================
// INSERIR JANELA NA PÁGINA
// ==========================================

document.body.appendChild(scSelectionOverlay);

// ==========================================
// VAGA SELECIONADA
// ==========================================

let scVagaSelecionada = null;

// ==========================================
// ABRIR JANELA DE CONFIRMAÇÃO
// ==========================================

function scAbrirSelecao(vaga) {
  if (!vaga || !vaga.id) return;

  scVagaSelecionada = vaga;

  document.getElementById(
    "sc-selection-break"
  ).textContent = vaga.titulo || "";

  document.getElementById(
    "sc-selection-name"
  ).textContent = vaga.nome || "";

  document.getElementById(
    "sc-selection-price"
  ).textContent =
    `R$ ${formatarPreco(vaga.preco)}`;

  document.getElementById(
    "sc-selection-message"
  ).textContent =
    "Ao adicionar ao carrinho, a vaga será reservada por 15 minutos.";

  scSelectionOverlay.hidden = false;
}

// ==========================================
// FECHAR JANELA
// ==========================================

function scFecharSelecao() {
  scSelectionOverlay.hidden = true;
  scVagaSelecionada = null;
}

// ==========================================
// BOTÃO CANCELAR
// ==========================================

document.getElementById("sc-selection-cancel")
  ?.addEventListener("click", scFecharSelecao);

// ==========================================
// FECHAR AO CLICAR FORA
// ==========================================

scSelectionOverlay.addEventListener(
  "click",
  evento => {
    if (evento.target === scSelectionOverlay) {
      scFecharSelecao();
    }
  }
);

// ==========================================
// CONFIRMAR VAGA
// ==========================================

document.getElementById("sc-selection-confirm")
  ?.addEventListener("click", async () => {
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

    if (botao.disabled) return;

    botao.disabled = true;
    botao.textContent = "RESERVANDO...";

    try {
      // A função da Parte 8 faz a reserva
      // no Supabase e adiciona ao carrinho.
      const sucesso = await adicionarVagaAoCarrinho(vaga);

      if (sucesso === true) {
  scFecharSelecao();
}

    } finally {
      botao.disabled = false;
      botao.textContent = "ADICIONAR AO CARRINHO";
    }
  });

// ==========================================
// ESTILO DA JANELA
// ==========================================

const scSelectionStyle = document.createElement("style");

scSelectionStyle.textContent = `
  .sc-selection-overlay {
    position: fixed;
    inset: 0;
    z-index: 9999;
    background: rgba(0, 0, 0, .84);
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 20px;
  }

  .sc-selection-overlay[hidden] {
    display: none !important;
  }

  .sc-selection-box {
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

  .sc-selection-confirm:disabled {
    opacity: .6;
    cursor: wait;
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
`;

document.head.appendChild(scSelectionStyle);

// ==========================================
// SC CARDS & BREAKS
// TELA DE DETALHES DO BREAK
// ==========================================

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

  // ========================================
  // IMAGEM DO BREAK
  // ========================================

  const imagem = item.image_url
    ? `
      <img
        src="${escapar(item.image_url)}"
        alt="${escapar(item.title)}"
        class="break-product-image"
      >
    `
    : `
      <div class="image-placeholder">
        Imagem em breve
      </div>
    `;

  // ========================================
  // CHECKLIST
  // ========================================

  const checklist = item.checklist_url
    ? `
      <a
        class="outline-button"
        href="${escapar(item.checklist_url)}"
        target="_blank"
        rel="noopener noreferrer"
      >
        VER CHECKLIST
      </a>
    `
    : "";

  const descricao = escapar(
    item.description || ""
  ).replace(/\n/g, "<br>");

  // ========================================
  // POTES DO BREAK MERLIN UEFA
  // ========================================

  const temPotes =
    formato === "numbers" &&
    /merlin/i.test(item.title || "") &&
    /uefa/i.test(item.title || "");

  const secaoPotes = temPotes ? `
    <section class="break-how">
      <span class="eyebrow">
        ENTENDA O PROCESSO
      </span>

      <h3>Como funciona o break?</h3>

      <p>
        Cada número recebe dois times sorteados:
        um do Pote A e outro do Pote B.
      </p>
    </section>

    <div class="pots-container">

      <section class="pot-card">
        <span class="eyebrow">
          PRIMEIRO SORTEIO
        </span>

        <h3>POTE A</h3>

        <ul>
          ${poteA.map(time =>
            `<li>${escapar(time)}</li>`
          ).join("")}
        </ul>
      </section>

      <section class="pot-card">
        <span class="eyebrow">
          SEGUNDO SORTEIO
        </span>

        <h3>POTE B</h3>

        <ul>
          ${poteB.map(time =>
            `<li>${escapar(time)}</li>`
          ).join("")}
        </ul>
      </section>

    </div>
  ` : "";

  // ========================================
  // MONTAR TELA DO BREAK
  // ========================================

  conteudo.innerHTML = `
    <div class="break-top">

      <div class="break-navigation">

        <button
          type="button"
          id="sc-go-home"
        >
          ← VOLTAR AO INÍCIO
        </button>

        <button
          type="button"
          id="sc-back-breaks"
        >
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

        <p>${descricao}</p>

        <div class="break-price">
          R$ ${formatarPreco(item.price)}
        </div>

        <p>
          Formato:
          ${escapar(
            nomesFormatos[formato] || "Números"
          )}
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

      <button
        type="button"
        id="sc-bottom-home"
      >
        VOLTAR AO INÍCIO
      </button>

      <button
        type="button"
        id="sc-bottom-breaks"
      >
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

  // ========================================
  // BOTÕES DE VOLTAR
  // ========================================

  document.getElementById("sc-go-home")
    ?.addEventListener(
      "click",
      () => fecharBreak("inicio")
    );

  document.getElementById("sc-back-breaks")
    ?.addEventListener(
      "click",
      () => fecharBreak("breaks")
    );

  document.getElementById("sc-bottom-home")
    ?.addEventListener(
      "click",
      () => fecharBreak("inicio")
    );

  document.getElementById("sc-bottom-breaks")
    ?.addEventListener(
      "click",
      () => fecharBreak("breaks")
    );

  // ========================================
  // CARREGAR VAGAS DO SUPABASE
  // ========================================

  try {
    const { data, error } = await cliente
      .from("break_spots")
      .select(
        "id, break_id, spot_number, slot_label, slot_price, status, reserved_until"
      )
      .eq("break_id", id)
      .order("spot_number", {
        ascending: true
      });

    if (error) throw error;

    const vagas = data || [];

    // ======================================
    // CONTAR VAGAS DISPONÍVEIS
    // ======================================

    const livres = vagas.filter(
      vaga => vaga.status === "free"
    ).length;

    const disponibilidade = document.getElementById(
      "sc-break-availability"
    );

    if (disponibilidade) {
      disponibilidade.textContent =
        `${livres} de ${vagas.length} vagas disponíveis`;
    }

    const grade = document.getElementById(
      "spots-grid"
    );

    if (!grade) return;

    // ======================================
    // EXIBIR OS NÚMEROS
    // ======================================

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

              <span>
                R$ ${formatarPreco(preco)}
              </span>

              <small>${status}</small>
            </button>
          `;
        }).join("")
      : `
        <p>
          Nenhuma vaga cadastrada.
        </p>
      `;

    // ======================================
    // CLICAR EM UM NÚMERO LIVRE
    // ======================================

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

          // A janela da Parte 11 recebe
          // as informações da vaga escolhida.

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
    console.error(
      "Erro ao carregar vagas:",
      erro
    );

    const grade = document.getElementById(
      "spots-grid"
    );

    if (grade) {
      grade.textContent =
        "Não foi possível carregar as vagas: " +
        erro.message;
    }
  }

  // ========================================
  // PRODUTOS SEMELHANTES
  // ========================================

  if (
    typeof carregarProdutosSemelhantes === "function"
  ) {
    carregarProdutosSemelhantes(id);
  }
}

// ==========================================
// FIM DA TELA DE DETALHES DO BREAK
// ==========================================

// ==========================================
// SC CARDS & BREAKS
// MELHORIAS VISUAIS DA TELA DO BREAK
// ==========================================

(function () {
  const scVisualBreak = document.createElement("style");

  scVisualBreak.textContent = `

    /* =====================================
       NAVEGAÇÃO NO TOPO
       ===================================== */

    body.break-open .break-top {
      position: sticky;
      top: 0;
      z-index: 950;
      background: rgba(9, 9, 9, .98);
      padding: 12px 8px;
      margin: 0 0 24px;
      border-bottom: 1px solid #443720;
      backdrop-filter: blur(12px);
    }

    body.break-open .break-navigation {
      display: flex;
      gap: 10px;
      margin: 0;
    }

    body.break-open .break-navigation button {
      flex: 1;
      min-width: 0;
      padding: 13px 8px;
      border-radius: 10px;
      font-size: 12px;
      font-weight: 800;
      cursor: pointer;
      transition: background .2s, color .2s;
    }

    body.break-open #sc-go-home {
      background: #151515;
      border: 1px solid #d6ad57;
      color: #d6ad57;
    }

    body.break-open #sc-go-home:hover {
      background: #292216;
    }

    body.break-open #sc-back-breaks {
      background: #d6ad57;
      border: 1px solid #d6ad57;
      color: #111;
    }

    body.break-open #sc-back-breaks:hover {
      background: #e8c578;
    }

    /* =====================================
       IMAGEM E INFORMAÇÕES DO BREAK
       ===================================== */

    body.break-open .break-product-section {
      display: grid;
      grid-template-columns:
        minmax(0, 1fr) minmax(0, 1fr);
      gap: 26px;
      align-items: start;
      margin: 24px 0 35px;
    }

    body.break-open .break-product-image {
      display: block;
      width: 100%;
      max-width: 100%;
      max-height: 430px;
      height: auto;
      object-fit: contain;
      border-radius: 16px;
      background: #151515;
    }

    body.break-open .break-info {
      min-width: 0;
    }

    body.break-open .break-info h2 {
      overflow-wrap: anywhere;
    }

    body.break-open .break-price {
      color: #e8be66;
      font-weight: 800;
    }

    /* =====================================
       EXPLICAÇÃO DO BREAK
       ===================================== */

    body.break-open .break-how {
      margin: 34px 0 22px;
    }

    body.break-open .break-how h3 {
      font-size: 25px;
      margin: 10px 0;
    }

    body.break-open .break-how p {
      color: #bdb6a9;
      line-height: 1.8;
    }

    /* =====================================
       POTES A E B
       ===================================== */

    body.break-open .pots-container {
      display: grid;
      grid-template-columns:
        repeat(2, minmax(0, 1fr));
      gap: 18px;
      margin: 25px 0 35px;
    }

    body.break-open .pot-card {
      padding: 24px;
      border-radius: 16px;
      border: 1px solid #493b22;
      background: #141414;
    }

    body.break-open .pot-card h3 {
      color: #d6ad57;
      font-size: 23px;
      margin: 10px 0 18px;
    }

    body.break-open .pot-card ul {
      list-style: none;
      padding: 0;
      margin: 0;
    }

    body.break-open .pot-card li {
      padding: 11px 0;
      border-bottom: 1px solid #30291d;
      color: #eee9df;
      font-size: 14px;
    }

    body.break-open .pot-card li:last-child {
      border-bottom: 0;
    }

    /* =====================================
       ÁREA DOS NÚMEROS
       ===================================== */

    body.break-open .spots-section {
      margin: 35px 0;
    }

    body.break-open .spots-section h3 {
      font-size: 25px;
      margin: 10px 0 20px;
    }

    body.break-open .spots-legend {
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
      margin-bottom: 18px;
      color: #d9d2c5;
      font-size: 13px;
    }

    body.break-open #spots-grid {
      display: grid;
      grid-template-columns:
        repeat(auto-fill, minmax(115px, 1fr));
      gap: 12px;
      margin-top: 20px;
    }

    body.break-open #spots-grid .spot-item {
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

    body.break-open #spots-grid .spot-item.free {
      cursor: pointer;
      border-color: #a68b53;
      transition: background .2s;
    }

    body.break-open #spots-grid .spot-item.free:hover {
      background: #292216;
    }

    body.break-open #spots-grid .spot-item.reserved,
    body.break-open #spots-grid .spot-item.paid {
      opacity: .55;
      cursor: not-allowed;
    }

    body.break-open #spots-grid .spot-item strong {
      font-size: 14px;
    }

    body.break-open #spots-grid .spot-item small {
      color: #d6ad57;
    }

    /* =====================================
       BOTÕES INFERIORES
       ===================================== */

    body.break-open .break-bottom-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      margin: 25px 0 35px;
    }

    body.break-open .break-bottom-actions button {
      flex: 1;
      min-width: 140px;
      padding: 13px;
      border-radius: 10px;
      border: 1px solid #d6ad57;
      background: #151515;
      color: #d6ad57;
      font-weight: 800;
      cursor: pointer;
    }

    /* =====================================
       PRODUTOS SEMELHANTES
       ===================================== */

    body.break-open .related-section {
      margin: 42px 0;
    }

    body.break-open .related-section h3 {
      font-size: 25px;
      margin: 8px 0 20px;
    }

    body.break-open #similar-products .similar-grid {
      display: grid;
      grid-template-columns:
        repeat(auto-fit, minmax(190px, 1fr));
      gap: 18px;
    }

    body.break-open #similar-products .similar-card {
      background: #141414;
      border: 1px solid #40351f;
      border-radius: 15px;
      padding: 14px;
      overflow: hidden;
    }

    body.break-open #similar-products .similar-card img {
      width: 100%;
      height: 180px;
      object-fit: contain;
      border-radius: 10px;
    }

    body.break-open #similar-products .similar-card button {
      width: 100%;
      background: #d6ad57;
      border: none;
      border-radius: 9px;
      padding: 12px;
      color: #111;
      font-weight: 800;
      cursor: pointer;
    }

    /* =====================================
       CELULARES
       ===================================== */

    @media (max-width: 700px) {

      body.break-open .break-product-section,
      body.break-open .pots-container {
        grid-template-columns: 1fr;
      }

      body.break-open .break-product-image {
        max-height: 300px;
      }

      body.break-open .pot-card {
        padding: 19px;
      }

      body.break-open .break-navigation button {
        font-size: 11px;
        padding: 12px 5px;
      }

      body.break-open #spots-grid {
        grid-template-columns:
          repeat(3, minmax(0, 1fr));
        gap: 8px;
      }

      body.break-open #similar-products .similar-grid {
        grid-template-columns:
          repeat(2, minmax(0, 1fr));
        gap: 10px;
      }

      body.break-open #similar-products .similar-card img {
        height: 115px;
      }

      body.break-open .break-bottom-actions button {
        font-size: 12px;
        min-width: 0;
      }
    }
  `;

  document.head.appendChild(scVisualBreak);
})();

// ==========================================
// FIM DAS MELHORIAS VISUAIS
// ==========================================

// ==========================================
// SC CARDS & BREAKS
// PRODUTOS RELACIONADOS
// ==========================================

// Esta versão substitui a função anterior
// de produtos semelhantes.

carregarProdutosSemelhantes = async function(
  breakAtualId
) {
  const area = document.getElementById(
    "similar-products"
  );

  if (!area) return;

  area.innerHTML = `
    <p>Carregando produtos relacionados...</p>
  `;

  // ========================================
  // BUSCAR BREAKS E CARDS
  // ========================================

  const [resultadoBreaks, resultadoCards] =
    await Promise.all([
      cliente
        .from("breaks")
        .select("id,title,image_url,price")
        .eq("status", "open")
        .neq("id", breakAtualId)
        .limit(4),

      cliente
        .from("cards")
        .select("id,title,image_url,price")
        .eq("status", "published")
        .limit(4)
    ]);

  if (resultadoBreaks.error) {
    console.error(
      "Erro ao carregar breaks relacionados:",
      resultadoBreaks.error
    );
  }

  if (resultadoCards.error) {
    console.error(
      "Erro ao carregar cards relacionados:",
      resultadoCards.error
    );
  }

  const breaks = resultadoBreaks.data || [];
  const cards = resultadoCards.data || [];

  // ========================================
  // IMAGEM DO PRODUTO
  // ========================================

  function imagemProduto(item) {
    if (item.image_url) {
      return `
        <img
          src="${escapar(item.image_url)}"
          alt="${escapar(item.title)}"
          loading="lazy"
        >
      `;
    }

    return `
      <div class="image-placeholder">
        Imagem em breve
      </div>
    `;
  }

  // ========================================
  // MONTAR CARD DE PRODUTO
  // ========================================

  function montarProduto(item, tipo) {
    const textoBotao = tipo === "break"
      ? "VER BREAK"
      : "VER CARD";

    return `
      <article class="break-card similar-card">

        ${imagemProduto(item)}

        <h4>
          ${escapar(item.title)}
        </h4>

        <strong>
          R$ ${formatarPreco(item.price)}
        </strong>

        <button
          type="button"
          class="sc-related-open"
          data-type="${tipo}"
          data-id="${escapar(item.id)}"
        >
          ${textoBotao}
        </button>

      </article>
    `;
  }

  // ========================================
  // NENHUM PRODUTO ENCONTRADO
  // ========================================

  if (!breaks.length && !cards.length) {
    area.innerHTML = "";
    return;
  }

  // ========================================
  // EXIBIR PRODUTOS RELACIONADOS
  // ========================================

  area.innerHTML = `
    <section class="similar-section">

      <p class="eyebrow">
        CONTINUE EXPLORANDO
      </p>

      <h3>
        PRODUTOS <em>RELACIONADOS</em>
      </h3>

      ${
        breaks.length
          ? `
            <h4>OUTROS BREAKS</h4>

            <div class="similar-grid">
              ${breaks.map(item =>
                montarProduto(item, "break")
              ).join("")}
            </div>
          `
          : ""
      }

      ${
        cards.length
          ? `
            <h4 style="margin-top:28px">
              CARDS DISPONÍVEIS
            </h4>

            <div class="similar-grid">
              ${cards.map(item =>
                montarProduto(item, "card")
              ).join("")}
            </div>
          `
          : ""
      }

    </section>
  `;

  // ========================================
  // BOTÕES DOS PRODUTOS
  // ========================================

  area.querySelectorAll(".sc-related-open")
    .forEach(botao => {
      botao.addEventListener(
        "click",
        async () => {
          const id = botao.dataset.id;
          const tipo = botao.dataset.type;

          // =================================
          // ABRIR SEÇÃO DE CARDS
          // =================================

          if (tipo === "card") {
            fecharBreak("inicio");

            const secaoCards =
              document.getElementById("cards");

            if (secaoCards) {
              secaoCards.scrollIntoView({
                behavior: "smooth"
              });
            }

            return;
          }

          // =================================
          // ABRIR OUTRO BREAK
          // =================================

          const { data, error } = await cliente
            .from("breaks")
            .select("*")
            .eq("id", id)
            .eq("status", "open")
            .single();

          if (error || !data) {
            alert(
              "Não foi possível abrir este break."
            );
            return;
          }

          await abrirBreak(id, [data]);

          // Reinicia a rolagem da tela
          // de detalhes, sem voltar à
          // página inicial.

          if (detalhe) {
            detalhe.scrollTop = 0;
          }
        }
      );
    });
};

// ==========================================
// FIM DOS PRODUTOS RELACIONADOS
// ==========================================
