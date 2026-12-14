// ==========================================================
  // 01. CONVERSOR DE TEMPERATURA (°C <-> °F <-> K) COM VALIDAÇÃO
  // ==========================================================
  const formTemp = document.getElementById("form-temp");
  const selectEscala = document.getElementById("temp-escala");
  const labelTempValor = document.getElementById("label-temp-valor");
  const inputTempValor = document.getElementById("temp-valor");
  const btnInverter = document.getElementById("btn-inverter");
  const btnLimpar = document.getElementById("btn-limpar");
  const tempFeedback = document.getElementById("temp-feedback");
  const tempResultado = document.getElementById("temp-resultado");
  const tempFormula = document.getElementById("temp-formula");
  const tempContexto = document.getElementById("temp-contexto");

  const CONFIG_ESCALAS = {
    C_PARA_F: {
      rotulo: "Temperatura em Celsius (°C)",
      placeholder: "Ex: 25 ou -10.5",
      formula: "Fórmula: °F = (°C × 1,8) + 32",
      inverso: "F_PARA_C"
    },
    F_PARA_C: {
      rotulo: "Temperatura em Fahrenheit (°F)",
      placeholder: "Ex: 77 ou 98.6",
      formula: "Fórmula: °C = (°F − 32) ÷ 1,8",
      inverso: "C_PARA_F"
    },
    C_PARA_K: {
      rotulo: "Temperatura em Celsius (°C)",
      placeholder: "Ex: 25 ou 100",
      formula: "Fórmula: K = °C + 273,15",
      inverso: "K_PARA_C"
    },
    K_PARA_C: {
      rotulo: "Temperatura em Kelvin (K)",
      placeholder: "Ex: 300 ou 0",
      formula: "Fórmula: °C = K − 273,15",
      inverso: "C_PARA_K"
    },
    F_PARA_K: {
      rotulo: "Temperatura em Fahrenheit (°F)",
      placeholder: "Ex: 77 ou 212",
      formula: "Fórmula: K = ((°F − 32) ÷ 1,8) + 273,15",
      inverso: "K_PARA_F"
    },
    K_PARA_F: {
      rotulo: "Temperatura em Kelvin (K)",
      placeholder: "Ex: 298.15 ou 373.15",
      formula: "Fórmula: °F = ((K − 273,15) × 1,8) + 32",
      inverso: "F_PARA_K"
    }
  };

  function parseTemperatura(valorBruto) {
    const limpo = String(valorBruto ?? "").trim().replace(",", ".");
    if (limpo === "") return null;
    const numero = Number(limpo);
    return Number.isFinite(numero) ? numero : NaN;
  }

  function mostrarFeedback(mensagem, tipo) {
    tempFeedback.textContent = mensagem;
    tempFeedback.className = `feedback ${tipo}`;
  }

  function esconderFeedback() {
    tempFeedback.className = "feedback oculto";
    tempFeedback.textContent = "";
  }

  function atualizarInterfaceEscala() {
    const config = CONFIG_ESCALAS[selectEscala.value];
    labelTempValor.textContent = config.rotulo;
    inputTempValor.placeholder = config.placeholder;
    tempFormula.textContent = config.formula;
    esconderFeedback();
  }

  function obterContextoTermico(celsius) {
    if (celsius <= -273.15) {
      return "Zero Absoluto (0 K / −273,15 °C): limite teórico onde cessa a agitação térmica das partículas.";
    }
    if (celsius <= 0) {
      return "Ponto de congelamento da água (0 °C / 32 °F / 273,15 K) ao nível do mar.";
    }
    if (celsius >= 18 && celsius <= 27) {
      return "Faixa ideal de operação climatizada recomendada para salas de servidores e Data Centers (291 K a 300 K).";
    }
    if (celsius >= 85 && celsius < 100) {
      return "Temperatura crítica típica de operação sob carga intensa em processadores (CPUs/GPUs).";
    }
    if (celsius >= 100) {
      return "Igual ou superior ao ponto de ebulição da água (100 °C / 212 °F / 373,15 K) ao nível do mar.";
    }
    return "Conversão realizada dentro da escala termométrica padrão.";
  }

  function executarConversao() {
    esconderFeedback();
    const valor = parseTemperatura(inputTempValor.value);

    if (valor === null) {
      mostrarFeedback("Por favor, digite um valor de temperatura antes de converter.", "erro");
      tempResultado.textContent = "--";
      return;
    }

    if (Number.isNaN(valor)) {
      mostrarFeedback("Entrada inválida. Digite apenas números (ex.: 36,5 ou 300).", "erro");
      tempResultado.textContent = "--";
      return;
    }

    const modo = selectEscala.value;
    let celsiusReferencia = 0;

    switch (modo) {
      case "C_PARA_F": {
        if (valor < -273.15) {
          mostrarFeedback("Atenção: valores abaixo de −273,15 °C estão abaixo do Zero Absoluto (0 K).", "erro");
          tempResultado.textContent = "--";
          return;
        }
        const f = valor * 1.8 + 32;
        celsiusReferencia = valor;
        tempResultado.textContent = `${f.toFixed(2)} °F`;
        tempFormula.textContent = `Cálculo: (${valor} °C × 1,8) + 32 = ${f.toFixed(2)} °F`;
        break;
      }

      case "F_PARA_C": {
        if (valor < -459.67) {
          mostrarFeedback("Atenção: valores abaixo de −459,67 °F estão abaixo do Zero Absoluto (0 K).", "erro");
          tempResultado.textContent = "--";
          return;
        }
        const c = (valor - 32) / 1.8;
        celsiusReferencia = c;
        tempResultado.textContent = `${c.toFixed(2)} °C`;
        tempFormula.textContent = `Cálculo: (${valor} °F − 32) ÷ 1,8 = ${c.toFixed(2)} °C`;
        break;
      }

      case "C_PARA_K": {
        if (valor < -273.15) {
          mostrarFeedback("Atenção: valores abaixo de −273,15 °C resultam em Kelvin negativo (abaixo de 0 K).", "erro");
          tempResultado.textContent = "--";
          return;
        }
        const k = valor + 273.15;
        celsiusReferencia = valor;
        tempResultado.textContent = `${k.toFixed(2)} K`;
        tempFormula.textContent = `Cálculo: ${valor} °C + 273,15 = ${k.toFixed(2)} K`;
        break;
      }

      case "K_PARA_C": {
        if (valor < 0) {
          mostrarFeedback("Atenção: a escala Kelvin é absoluta e não admite valores menores que 0 K.", "erro");
          tempResultado.textContent = "--";
          return;
        }
        const c = valor - 273.15;
        celsiusReferencia = c;
        tempResultado.textContent = `${c.toFixed(2)} °C`;
        tempFormula.textContent = `Cálculo: ${valor} K − 273,15 = ${c.toFixed(2)} °C`;
        break;
      }

      case "F_PARA_K": {
        if (valor < -459.67) {
          mostrarFeedback("Atenção: valores abaixo de −459,67 °F estão abaixo do Zero Absoluto (0 K).", "erro");
          tempResultado.textContent = "--";
          return;
        }
        const c = (valor - 32) / 1.8;
        const k = c + 273.15;
        celsiusReferencia = c;
        tempResultado.textContent = `${k.toFixed(2)} K`;
        tempFormula.textContent = `Cálculo: ((${valor} °F − 32) ÷ 1,8) + 273,15 = ${k.toFixed(2)} K`;
        break;
      }

      case "K_PARA_F": {
        if (valor < 0) {
          mostrarFeedback("Atenção: a escala Kelvin é absoluta e não admite valores menores que 0 K.", "erro");
          tempResultado.textContent = "--";
          return;
        }
        const c = valor - 273.15;
        const f = c * 1.8 + 32;
        celsiusReferencia = c;
        tempResultado.textContent = `${f.toFixed(2)} °F`;
        tempFormula.textContent = `Cálculo: ((${valor} K − 273,15) × 1,8) + 32 = ${f.toFixed(2)} °F`;
        break;
      }
    }

    tempContexto.textContent = obterContextoTermico(celsiusReferencia);
    mostrarFeedback("Conversão térmica realizada com sucesso.", "sucesso");
  }

  formTemp.addEventListener("submit", (event) => {
    event.preventDefault();
    executarConversao();
  });

  selectEscala.addEventListener("change", atualizarInterfaceEscala);

  btnInverter.addEventListener("click", () => {
    selectEscala.value = CONFIG_ESCALAS[selectEscala.value].inverso;
    atualizarInterfaceEscala();
    if (inputTempValor.value.trim() !== "") {
      executarConversao();
    }
  });

  btnLimpar.addEventListener("click", () => {
    formTemp.reset();
    atualizarInterfaceEscala();
    tempResultado.textContent = "--";
    tempContexto.textContent =
      "Digite uma temperatura válida (suporta vírgula ou ponto) para calcular e ver referências térmicas.";
    inputTempValor.focus();
  });

  // ==========================================================
  // 04. SEJA FELIZ E RESPEITE O PRÓXIMO (INTERATIVIDADE)
  // ==========================================================
  const MENSAGENS_RESPEITO = [
    '"A tecnologia conecta máquinas, mas é o respeito mútuo que conecta seres humanos."',
    '"Empatia é o algoritmo mais importante de qualquer equipe de desenvolvimento."',
    '"Cada pessoa tem seu próprio tempo de aprendizado: acolha, ensine e cresça junto."',
    '"Diversidade de ideias gera soluções mais criativas, acessíveis e humanas."',
    '"Seja feliz com suas conquistas e celebre o sucesso de quem caminha ao seu lado."'
  ];

  const STORAGE_APOIOS = "pw2_fisica_apoios_respeito_v1";
  const elMensagem = document.getElementById("mensagem-inspiradora");
  const btnNovaMensagem = document.getElementById("btn-nova-mensagem");
  const btnApoiar = document.getElementById("btn-apoiar-respeito");
  const elContadorApoios = document.getElementById("contador-apoios");

  let indiceMensagemAtual = 0;
  let totalApoios = Number(localStorage.getItem(STORAGE_APOIOS)) || 1;
  elContadorApoios.textContent = String(totalApoios);

  btnNovaMensagem.addEventListener("click", () => {
    indiceMensagemAtual = (indiceMensagemAtual + 1) % MENSAGENS_RESPEITO.length;
    elMensagem.textContent = MENSAGENS_RESPEITO[indiceMensagemAtual];
  });

  btnApoiar.addEventListener("click", () => {
    totalApoios += 1;
    elContadorApoios.textContent = String(totalApoios);
    localStorage.setItem(STORAGE_APOIOS, String(totalApoios));
  });

  atualizarInterfaceEscala();
