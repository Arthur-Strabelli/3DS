(function () {
    const STORAGE_KEY = "sugestoes3ds_v1";

    const form = document.getElementById("formSugestao");
    const lista = document.getElementById("listaSugestoes");
    const feedVazio = document.getElementById("feedVazio");
    const feedback = document.getElementById("feedbackForm");
    const mensagem = document.getElementById("mensagem");
    const charCount = document.getElementById("charCount");
    const btnLimpar = document.getElementById("btnLimpar");
    const btnLimparMural = document.getElementById("btnLimparMural");

    function carregar() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            return raw ? JSON.parse(raw) : [];
        } catch (e) {
            return [];
        }
    }

    function salvar(itens) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(itens));
    }

    function formatarData(ts) {
        const d = new Date(ts);
        return d.toLocaleDateString("pt-BR") + " " +
            d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    }

    function escapar(str) {
        return String(str).replace(/[&<>"']/g, (c) => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[c]);
    }

    function render() {
        const itens = carregar().filter((i) => i.publicar);
        lista.innerHTML = "";

        if (itens.length === 0) {
            feedVazio.style.display = "block";
            return;
        }
        feedVazio.style.display = "none";

        itens
            .slice()
            .sort((a, b) => b.ts - a.ts)
            .forEach((item) => {
                const card = document.createElement("article");
                card.className = "sugestao-card";
                card.innerHTML =
                    '<div class="sugestao-topo">' +
                        '<span class="sugestao-nome">' + escapar(item.nome) + '</span>' +
                        '<span class="sugestao-tag tag-' + escapar(item.tipo.toLowerCase()) + '">' +
                            escapar(item.tipo) +
                        '</span>' +
                    '</div>' +
                    '<p class="sugestao-mensagem">' + escapar(item.mensagem) + '</p>' +
                    '<div class="sugestao-rodape">' +
                        '<span>Turma ' + escapar(item.turma) + '</span>' +
                        '<span>' + escapar(formatarData(item.ts)) + '</span>' +
                    '</div>';
                lista.appendChild(card);
            });
    }

    function setFeedback(texto, sucesso) {
        feedback.textContent = texto;
        feedback.classList.toggle("ok", !!sucesso);
        feedback.classList.toggle("erro", !sucesso && !!texto);
    }

    form.addEventListener("submit", function (ev) {
        ev.preventDefault();

        const nome = document.getElementById("nome").value.trim();
        const turma = document.getElementById("turma").value;
        const email = document.getElementById("email").value.trim();
        const texto = mensagem.value.trim();
        const publicar = document.getElementById("publicar").checked;
        const tipoEl = document.querySelector('input[name="tipo"]:checked');
        const tipo = tipoEl ? tipoEl.value : "Sugestão";

        if (!nome || !turma || !texto) {
            setFeedback("Preencha nome, turma e mensagem.", false);
            return;
        }

        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setFeedback("E-mail inválido.", false);
            return;
        }

        const itens = carregar();
        itens.push({
            id: Date.now() + "-" + Math.random().toString(36).slice(2, 8),
            ts: Date.now(),
            nome: nome,
            turma: turma,
            email: email,
            tipo: tipo,
            mensagem: texto,
            publicar: publicar
        });
        salvar(itens);

        setFeedback("Mensagem enviada! Obrigado.", true);
        form.reset();
        charCount.textContent = "0";
        document.getElementById("publicar").checked = true;
        render();
    });

    btnLimpar.addEventListener("click", function () {
        form.reset();
        charCount.textContent = "0";
        setFeedback("", true);
        document.getElementById("publicar").checked = true;
    });

    btnLimparMural.addEventListener("click", function () {
        if (confirm("Tem certeza que deseja apagar todas as mensagens do mural?")) {
            salvar([]);
            render();
        }
    });

    mensagem.addEventListener("input", function () {
        charCount.textContent = String(mensagem.value.length);
    });

    render();
})();
