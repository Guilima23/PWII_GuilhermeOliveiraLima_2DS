document.addEventListener("DOMContentLoaded", () => {
  const STORAGE_KEY = "chemlab_pw2_solucoes_v1";

  const SOLUCOES_INICIAIS = [
    { id: "1", nome: "Ácido Clorídrico (HCl)", tipo: "Ácido", molaridade: 0.1, ph: 1.0 },
    { id: "2", nome: "Hidróxido de Sódio (NaOH)", tipo: "Base", molaridade: 0.01, ph: 12.0 },
    { id: "3", nome: "Água Destilada (H₂O)", tipo: "Neutra", molaridade: 0, ph: 7.0 },
    { id: "4", nome: "Ácido Fluorídrico (HF)", tipo: "Ácido", molaridade: 0.05, ph: 2.2 }
  ];

  // Estado em memória sincronizado com localStorage
  let solucoes = carregarSolucoes();
  let ultimoCalculoParaCrud = null;

  // Elementos da Calculadora
  const formCalc = document.getElementById("form-calc");
  const selectModo = document.getElementById("calc-modo");
  const grupoMols = document.getElementById("grupo-mols");
  const grupoVolume = document.getElementById("grupo-volume");
  const grupoConc = document.getElementById("grupo-concentracao");
  const inputMols = document.getElementById("calc-mols");
  const inputVolume = document.getElementById("calc-volume");
  const inputConc = document.getElementById("calc-conc");
  const btnLimparCalc = document.getElementById("btn-limpar-calc");
  const calcFeedback = document.getElementById("calc-feedback");
  const calcResultado = document.getElementById("calc-resultado");
  const calcDetalhe = document.getElementById("calc-detalhe");
  const btnEnviarCrud = document.getElementById("btn-enviar-crud");

  // Elementos do CRUD
  const formSolucao = document.getElementById("form-solucao");
  const tituloFormCrud = document.getElementById("titulo-form-crud");
  const inputId = document.getElementById("solucao-id");
  const inputNome = document.getElementById("sol-nome");
  const selectTipo = document.getElementById("sol-tipo");
  const inputMolaridade = document.getElementById("sol-molaridade");
  const inputPh = document.getElementById("sol-ph");
  const btnSalvarSolucao = document.getElementById("btn-salvar-solucao");
  const btnCancelarEdicao = document.getElementById("btn-cancelar-edicao");
  const btnResetarDados = document.getElementById("btn-resetar-dados");
  const crudFeedback = document.getElementById("crud-feedback");
  const filtroBusca = document.getElementById("filtro-busca");
  const filtroTipo = document.getElementById("filtro-tipo");
  const tbodySolucoes = document.getElementById("tabela-solucoes");

  // Converte vírgula para ponto e valida número finito
  function parseNumero(valorBruto) {
    const limpo = String(valorBruto ?? "").trim().replace(",", ".");
    if (limpo === "") return null;
    const numero = Number(limpo);
    return Number.isFinite(numero) ? numero : NaN;
  }

  function mostrarFeedback(el, mensagem, tipo) {
    el.textContent = mensagem;
    el.className = `feedback ${tipo}`;
  }

  function esconderFeedback(el) {
    el.className = "feedback oculto";
    el.textContent = "";
  }

  function classificarPh(ph) {
    if (ph < 7) return { classe: "Ácido", rotulo: "Ácida (pH < 7)" };
    if (ph > 7) return { classe: "Base", rotulo: "Básica / Alcalina (pH > 7)" };
    return { classe: "Neutra", rotulo: "Neutra (pH = 7)" };
  }

  // Alterna campos visíveis conforme o modo de cálculo
  function atualizarCamposModo() {
    const modo = selectModo.value;
    const isMolaridade = modo === "MOLARIDADE";
    grupoMols.classList.toggle("oculto", !isMolaridade);
    grupoVolume.classList.toggle("oculto", !isMolaridade);
    grupoConc.classList.toggle("oculto", isMolaridade);
    esconderFeedback(calcFeedback);
  }

  formCalc.addEventListener("submit", (e) => {
    e.preventDefault();
    esconderFeedback(calcFeedback);
    btnEnviarCrud.classList.add("oculto");
    ultimoCalculoParaCrud = null;

    const modo = selectModo.value;

    if (modo === "MOLARIDADE") {
      const n = parseNumero(inputMols.value);
      const v = parseNumero(inputVolume.value);

      if (n === null || v === null) {
        mostrarFeedback(calcFeedback, "Preencha a quantidade de mols e o volume.", "erro");
        return;
      }
      if (Number.isNaN(n) || Number.isNaN(v)) {
        mostrarFeedback(calcFeedback, "Digite apenas valores numéricos válidos.", "erro");
        return;
      }
      if (n < 0 || v <= 0) {
        mostrarFeedback(calcFeedback, "Mols deve ser ≥ 0 e o volume deve ser maior que 0 L.", "erro");
        return;
      }

      const m = n / v;
      calcResultado.textContent = `${m.toFixed(4)} mol/L`;
      calcDetalhe.textContent = `M = ${n} mol ÷ ${v} L = ${m.toFixed(4)} mol/L`;
      mostrarFeedback(calcFeedback, "Molaridade calculada com sucesso.", "sucesso");

      ultimoCalculoParaCrud = {
        molaridade: Number(m.toFixed(4)),
        tipo: "Neutra",
        ph: 7.0
      };
      btnEnviarCrud.classList.remove("oculto");
      return;
    }

    const conc = parseNumero(inputConc.value);
    if (conc === null) {
      mostrarFeedback(calcFeedback, "Informe a concentração molar (mol/L).", "erro");
      return;
    }
    if (Number.isNaN(conc) || conc <= 0) {
      mostrarFeedback(calcFeedback, "A concentração deve ser um número maior que zero.", "erro");
      return;
    }

    let ph = 7;
    if (modo === "PH_ACIDO") {
      ph = -Math.log10(conc);
      calcDetalhe.textContent = `pH = -log10(${conc}) = ${ph.toFixed(2)}`;
    } else {
      const poh = -Math.log10(conc);
      ph = 14 - poh;
      calcDetalhe.textContent = `pOH = ${poh.toFixed(2)} → pH = 14 - ${poh.toFixed(2)} = ${ph.toFixed(2)}`;
    }

    if (ph < 0 || ph > 14) {
      mostrarFeedback(calcFeedback, "Concentração fora da faixa padrão de pH (0 a 14).", "erro");
      calcResultado.textContent = "--";
      return;
    }

    const info = classificarPh(ph);
    calcResultado.textContent = `pH ${ph.toFixed(2)}`;
    calcDetalhe.textContent += ` • Solução ${info.rotulo}`;
    mostrarFeedback(calcFeedback, "Cálculo de pH concluído.", "sucesso");

    ultimoCalculoParaCrud = {
      molaridade: Number(conc.toFixed(4)),
      tipo: info.classe,
      ph: Number(ph.toFixed(2))
    };
    btnEnviarCrud.classList.remove("oculto");
  });

  btnLimparCalc.addEventListener("click", () => {
    formCalc.reset();
    atualizarCamposModo();
    calcResultado.textContent = "--";
    calcDetalhe.textContent = "Informe os valores e clique em Calcular.";
    btnEnviarCrud.classList.add("oculto");
    ultimoCalculoParaCrud = null;
    esconderFeedback(calcFeedback);
  });

  btnEnviarCrud.addEventListener("click", () => {
    if (!ultimoCalculoParaCrud) return;
    inputMolaridade.value = String(ultimoCalculoParaCrud.molaridade);
    selectTipo.value = ultimoCalculoParaCrud.tipo;
    inputPh.value = String(ultimoCalculoParaCrud.ph);
    inputNome.focus();
    document.getElementById("catalogo").scrollIntoView({ behavior: "smooth" });
  });

  selectModo.addEventListener("change", atualizarCamposModo);

  // Persistência em localStorage
  function carregarSolucoes() {
    try {
      const bruto = localStorage.getItem(STORAGE_KEY);
      if (!bruto) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(SOLUCOES_INICIAIS));
        return [...SOLUCOES_INICIAIS];
      }
      const parsed = JSON.parse(bruto);
      return Array.isArray(parsed) ? parsed : [...SOLUCOES_INICIAIS];
    } catch {
      return [...SOLUCOES_INICIAIS];
    }
  }

  function salvarSolucoes() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(solucoes));
  }

  function resetarFormularioCrud() {
    formSolucao.reset();
    inputId.value = "";
    tituloFormCrud.textContent = "Nova Solução";
    btnSalvarSolucao.textContent = "Salvar";
    btnCancelarEdicao.classList.add("oculto");
  }

  // Renderização com filtro e busca
  function renderizarTabela() {
    const termo = filtroBusca.value.trim().toLowerCase();
    const tipoSelecionado = filtroTipo.value;

    const filtradas = solucoes.filter((item) => {
      const bateNome = item.nome.toLowerCase().includes(termo);
      const bateTipo = tipoSelecionado === "TODAS" || item.tipo === tipoSelecionado;
      return bateNome && bateTipo;
    });

    tbodySolucoes.innerHTML = "";

    if (filtradas.length === 0) {
      const tr = document.createElement("tr");
      const td = document.createElement("td");
      td.colSpan = 5;
      td.textContent = "Nenhuma solução encontrada com os filtros atuais.";
      tr.appendChild(td);
      tbodySolucoes.appendChild(tr);
      return;
    }

    filtradas.forEach((item) => {
      const tr = document.createElement("tr");

      const tdNome = document.createElement("td");
      tdNome.textContent = item.nome;

      const tdTipo = document.createElement("td");
      tdTipo.textContent = item.tipo;

      const tdM = document.createElement("td");
      tdM.textContent = Number(item.molaridade).toFixed(4);

      const tdPh = document.createElement("td");
      tdPh.textContent = Number(item.ph).toFixed(2);

      const tdAcoes = document.createElement("td");
      tdAcoes.className = "acoes-td";

      const btnEditar = document.createElement("button");
      btnEditar.type = "button";
      btnEditar.className = "btn btn-ghost btn-sm";
      btnEditar.textContent = "Editar";
      btnEditar.addEventListener("click", () => iniciarEdicao(item.id));

      const btnExcluir = document.createElement("button");
      btnExcluir.type = "button";
      btnExcluir.className = "btn btn-danger btn-sm";
      btnExcluir.textContent = "Excluir";
      btnExcluir.addEventListener("click", () => excluirSolucao(item.id));

      tdAcoes.append(btnEditar, btnExcluir);
      tr.append(tdNome, tdTipo, tdM, tdPh, tdAcoes);
      tbodySolucoes.appendChild(tr);
    });
  }

  function iniciarEdicao(id) {
    const encontrada = solucoes.find((s) => s.id === id);
    if (!encontrada) return;

    inputId.value = encontrada.id;
    inputNome.value = encontrada.nome;
    selectTipo.value = encontrada.tipo;
    inputMolaridade.value = String(encontrada.molaridade);
    inputPh.value = String(encontrada.ph);

    tituloFormCrud.textContent = "Editar Solução";
    btnSalvarSolucao.textContent = "Atualizar";
    btnCancelarEdicao.classList.remove("oculto");
    esconderFeedback(crudFeedback);
    inputNome.focus();
  }

  function excluirSolucao(id) {
    solucoes = solucoes.filter((s) => s.id !== id);
    salvarSolucoes();
    renderizarTabela();
    mostrarFeedback(crudFeedback, "Registro excluído.", "sucesso");
  }

  formSolucao.addEventListener("submit", (e) => {
    e.preventDefault();
    esconderFeedback(crudFeedback);

    const nome = inputNome.value.trim();
    const tipo = selectTipo.value;
    const molaridade = parseNumero(inputMolaridade.value);
    const ph = parseNumero(inputPh.value);

    if (nome.length < 2) {
      mostrarFeedback(crudFeedback, "Informe um nome com pelo menos 2 caracteres.", "erro");
      return;
    }
    if (molaridade === null || Number.isNaN(molaridade) || molaridade < 0) {
      mostrarFeedback(crudFeedback, "Molaridade deve ser um número maior ou igual a zero.", "erro");
      return;
    }
    if (ph === null || Number.isNaN(ph) || ph < 0 || ph > 14) {
      mostrarFeedback(crudFeedback, "O pH deve estar entre 0 e 14.", "erro");
      return;
    }

    const idExistente = inputId.value;

    if (idExistente) {
      solucoes = solucoes.map((s) =>
        s.id === idExistente ? { id: idExistente, nome, tipo, molaridade, ph } : s
      );
      mostrarFeedback(crudFeedback, "Solução atualizada com sucesso.", "sucesso");
    } else {
      const novoRegistro = {
        id: String(Date.now()),
        nome,
        tipo,
        molaridade,
        ph
      };
      solucoes.unshift(novoRegistro);
      mostrarFeedback(crudFeedback, "Nova solução cadastrada.", "sucesso");
    }

    salvarSolucoes();
    renderizarTabela();
    resetarFormularioCrud();
  });

  btnCancelarEdicao.addEventListener("click", () => {
    resetarFormularioCrud();
    esconderFeedback(crudFeedback);
  });

  btnResetarDados.addEventListener("click", () => {
    solucoes = [...SOLUCOES_INICIAIS];
    salvarSolucoes();
    renderizarTabela();
    resetarFormularioCrud();
    mostrarFeedback(crudFeedback, "Dados iniciais restaurados.", "sucesso");
  });

  filtroBusca.addEventListener("input", renderizarTabela);
  filtroTipo.addEventListener("change", renderizarTabela);

  atualizarCamposModo();
  renderizarTabela();
});