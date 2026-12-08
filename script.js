const CATEGORIAS = {
    "Álgebra": ["a / b", "x²", "√x", "log", "≠", "≈"],
    "Funções": ["f(x)", "sen θ", "cos θ", "tg θ", "π", "eˣ"],
    "Cálculo": ["lim", "∫ dx", "d/dx", "∞", "∑", "→"]
};

const QTD_BLOCOS = {
    "a4-1": 1,
    "a4-2": 2,
    "a4-4": 4,
    "a4-livre": 3,
    "imagem-1": 1
};

let modoAtual = "a4-2";
let categoriaAtiva = "Álgebra";
let indiceSelecionado = 0;
let blocos = [];
let tituloFolha = "";

function criarBlocoPadrao(i) {
    return { formula: `Fórmula ${i + 1}`, nota: "Clique para editar a fórmula e a anotação." };
}

function abrirModo(modo) {
    modoAtual = modo;
    indiceSelecionado = 0;
    const qtd = QTD_BLOCOS[modo] || 2;
    const chaveRascunho = "printmath_rascunho_" + modo;
    const salvoBruto = localStorage.getItem(chaveRascunho);

    blocos = Array.from({ length: qtd }, (_, i) => criarBlocoPadrao(i));
    tituloFolha = "";
    let carregouRascunho = false;

    if (salvoBruto) {
        try {
            const dadosSalvos = JSON.parse(salvoBruto);
            const listaBlocos = Array.isArray(dadosSalvos) ? dadosSalvos : dadosSalvos?.blocos;

            if (Array.isArray(listaBlocos) && listaBlocos.length > 0) {
                blocos = Array.from({ length: qtd }, (_, i) => {
                    const item = listaBlocos[i] || {};
                    return {
                        formula: typeof item.formula === "string" ? item.formula : `Fórmula ${i + 1}`,
                        nota: typeof item.nota === "string" ? item.nota : ""
                    };
                });
                if (!Array.isArray(dadosSalvos) && typeof dadosSalvos?.tituloFolha === "string") {
                    tituloFolha = dadosSalvos.tituloFolha;
                }
                carregouRascunho = true;
            }
        } catch (erro) {
            console.warn("Rascunho inválido ignorado:", erro);
        }
    }

    document.getElementById("tela-home").classList.add("oculto");
    document.getElementById("tela-edicao").classList.remove("oculto");
    document.getElementById("painel-finalizar").classList.add("oculto");
    document.getElementById("msg-status").textContent = carregouRascunho
    ? "Rascunho salvo carregado."
    : "";
    document.getElementById("titulo-modo").textContent = `Modo: ${modo.toUpperCase()}`;

    renderAbas();
    renderTeclado();
    carregarEditor();
    renderPrevia();
}

function voltarHome() {
    document.getElementById("tela-edicao").classList.add("oculto");
    document.getElementById("tela-home").classList.remove("oculto");
}

function abrirRascunhoRapido() {
    const modosComRascunho = Object.keys(QTD_BLOCOS).filter((m) =>
        localStorage.getItem("printmath_rascunho_" + m)
    );

    if (modosComRascunho.length === 0) {
        alert("Nenhum rascunho salvo ainda neste navegador.");
        return;
    }

    const modoEscolhido = modosComRascunho[0];
    const dadosSalvos = JSON.parse(
        localStorage.getItem("printmath_rascunho_" + modoEscolhido)
    );
    const listaBlocos = Array.isArray(dadosSalvos) ? dadosSalvos : dadosSalvos?.blocos;

    modoAtual = modoEscolhido;
    indiceSelecionado = 0;
    tituloFolha = !Array.isArray(dadosSalvos) && typeof dadosSalvos?.tituloFolha === "string"
        ? dadosSalvos.tituloFolha
        : "";
    blocos = Array.isArray(listaBlocos) && listaBlocos.length
        ? listaBlocos
        : Array.from({ length: QTD_BLOCOS[modoAtual] || 2 }, (_, i) => criarBlocoPadrao(i));

    document.getElementById("tela-home").classList.add("oculto");
    document.getElementById("tela-edicao").classList.remove("oculto");
    document.getElementById("painel-finalizar").classList.add("oculto");
    document.getElementById("titulo-modo").textContent = `Modo: ${modoAtual.toUpperCase()}`;
    document.getElementById("msg-status").textContent = "Rascunho carregado.";

    renderAbas();
    renderTeclado();
    carregarEditor();
    renderPrevia();
}

function resetarBlocos() {
    blocos = blocos.map((_, i) => criarBlocoPadrao(i));
    indiceSelecionado = 0;
    carregarEditor();
    renderPrevia();
    document.getElementById("msg-status").textContent = "Blocos resetados.";
}

function salvarRascunho() {
    localStorage.setItem(
        "printmath_rascunho_" + modoAtual,
        JSON.stringify({ tituloFolha, blocos })
    );
    document.getElementById("msg-status").textContent = "Rascunho salvo neste navegador.";
}

function finalizar() {
    const painel = document.getElementById("painel-finalizar");
    const acoesA4 = document.getElementById("acoes-a4");
    const acoesImg = document.getElementById("acoes-imagem");

    painel.classList.remove("oculto");
    if (modoAtual === "imagem-1") {
    acoesA4.classList.add("oculto");
    acoesImg.classList.remove("oculto");
    } else {
    acoesImg.classList.add("oculto");
    acoesA4.classList.remove("oculto");
    }
}

function baixarSvgSelecionado() {
    const b = blocos[indiceSelecionado] || { formula: "", nota: "" };
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="320">
    <rect width="600" height="320" rx="12" fill="#ffffff" stroke="#1e293b" stroke-width="2"/>
    <text x="300" y="90" font-size="28" font-family="Arial" font-weight="bold" text-anchor="middle" fill="#0f172a">${escaparXml(b.formula)}</text>
    <text x="300" y="160" font-size="18" font-family="Arial" text-anchor="middle" fill="#334155">${escaparXml(b.nota)}</text>
    </svg>`;

    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "bloco-print-math.svg";
    a.click();
    URL.revokeObjectURL(url);
    document.getElementById("msg-status").textContent = "SVG gerado para download.";
}

function escaparXml(str) {
    return String(str).replace(/[<>&'"]/g, c => ({
    "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;"
    }[c]));
}

function renderAbas() {
    const el = document.getElementById("abas-categorias");
    el.innerHTML = "";
    Object.keys(CATEGORIAS).forEach(cat => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = cat;
    btn.className = "aba" + (cat === categoriaAtiva ? " ativa" : "");
    btn.onclick = () => {
        categoriaAtiva = cat;
        renderAbas();
        renderTeclado();
    };
    el.appendChild(btn);
    });
}

function renderTeclado() {
    const el = document.getElementById("teclado-botoes");
    el.innerHTML = "";
    (CATEGORIAS[categoriaAtiva] || []).forEach(simbolo => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = simbolo;
    btn.onclick = () => {
        const input = document.getElementById("campo-formula");
        input.value = (input.value + " " + simbolo).trim();
        blocos[indiceSelecionado].formula = input.value;
        renderPrevia();
    };
    el.appendChild(btn);
    });
}

function carregarEditor() {
    document.getElementById("num-bloco").textContent = indiceSelecionado + 1;
    document.getElementById("campo-titulo").value = tituloFolha;
    document.getElementById("campo-formula").value = blocos[indiceSelecionado].formula;
    document.getElementById("campo-nota").value = blocos[indiceSelecionado].nota;
}

document.addEventListener("input", e => {
  if (e.target.id === "campo-titulo") {
    tituloFolha = e.target.value;
    renderPrevia();
  } else if (e.target.id === "campo-formula") {
    blocos[indiceSelecionado].formula = e.target.value;
    renderPrevia();
  } else if (e.target.id === "campo-nota") {
    blocos[indiceSelecionado].nota = e.target.value;
    renderPrevia();
  }
    
});

function renderPrevia() {
    const area = document.getElementById("area-previa");
    area.className = "folha-a4 " + (modoAtual === "imagem-1" ? "modo-a4-1" : "modo-" + modoAtual);
    area.innerHTML = "";

    // 1. Título no topo da folha A4
    if (modoAtual !== "imagem-1") {
        const cabecalhoFolha = document.createElement("div");
        cabecalhoFolha.className = "titulo-folha-a4";
        cabecalhoFolha.textContent = tituloFolha || "Título da Folha";
        area.appendChild(cabecalhoFolha);
    }

    // 2. Renderizar blocos
    blocos.forEach((b, idx) => {
    const div = document.createElement("div");
    div.className = "bloco" + (idx === indiceSelecionado ? " selecionado" : "");
    div.onclick = () => {
        indiceSelecionado = idx;
        carregarEditor();
        renderPrevia();
    };
    div.innerHTML = `
        <div class="formula-box">${escaparXml(b.formula || "(sem fórmula)")}</div>
        <div class="nota-box">${escaparXml(b.nota || "")}</div>
    `;
    area.appendChild(div);
    });
}
