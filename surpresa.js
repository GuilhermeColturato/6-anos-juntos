/* =========================================================
   Surpresa secreta — comportamento (senha.html e surpresa.html)
   1 Configuração · 2 Senha · 3 Brasas · 4 Música · 5 Roleta
   ========================================================= */
(function () {
    'use strict';

    /* ---------- 1. Configuração ---------- */

    // Chave usada para lembrar, nesta aba, que a senha foi acertada.
    const TOKEN = 'surpresaOk';

    // Senhas aceitas, guardadas como "impressão digital" (a resposta não aparece escrita no código).
    // Maiúsculas, acentos, espaços extras e pontuação são ignorados.
    // Há duas respostas aceitas hoje (o nome do filme, com e sem o artigo "o").
    // Para trocar a senha: abra senha.html, aperte F12, vá em "Console" e digite
    //     gerarSenha('nova resposta')
    // Copie o resultado e cole aqui na lista (pode manter várias).
    const SENHAS = ['20wn3tmvur3', '61nr44tuar'];
    const SALT = 'nossa-surpresa:';

    // Mensagens para senha errada (em ordem; depois de passar pela lista, volta ao começo).
    const ERROS = [
        'Hmm, não foi dessa vez… mas eu sei que você sabe. Tenta de novo, amor ♥',
        'Quase! (Tá, mentira.) Pensa naquele filme que você nunca enjoa de rever.',
        'Calma, detetive… essa fechadura é bem exigente. Mais uma chance? 😏',
        'Já estou até vendo você revirando os olhos pra mim. Vai, você consegue ♥'
    ];
    const DICA = 'Dica: é aquele filme que você já viu tantas vezes que sabe as falas de cor.';
    const DICA_APOS = 3; // tentativas erradas até aparecer a dica

    // Arquivo de música (mesma pasta do site) e volume final (0 a 1).
    const VOLUME = 0.8;

    // Playlist para a hora da brincadeira (Spotify, YouTube etc.): cole o link completo entre as aspas.
    // Vazio = o cartão da playlist não aparece na página.
    const PLAYLIST_URL = 'https://open.spotify.com/playlist/06PTJoM1hz9o3UqHDZUVzr?si=d3bbd7b4f2844e1b';

    // ===== ROLETA: edite aqui para adicionar, remover ou trocar ideias =====
    // cat    = categoria (aparece como etiqueta no resultado)
    // title  = nome curto (escrito na roleta; ideal até ~16 letras)
    // text   = descrição completa (aparece no resultado)
    // A lista pode ficar agrupada por categoria. Quem decide em que etapa cada opção aparece
    // é a configuração FASES, logo abaixo da lista.
    const OPCOES = [
        // POSIÇÕES
        {
            cat: 'Posição',
            title: 'Cavilha',
            text: 'O homem deita-se de lado. A mulher está aninhada ao lado dele, mas no sentido inverso: sua cabeça está para baixo, bem perto das coxas dele, que estão afastadas.'
        },
        {
            cat: 'Posição',
            title: 'De quatro',
            text: 'Experimentem essa posição, ajustando a postura e o ritmo para que ambos fiquem confortáveis.'
        },
        {
            cat: 'Posição',
            title: 'Cavalgada',
            text: 'Ela por cima, escolhendo o ritmo e comandando o momento. Hoje quem manda é ela.'
        },
        {
            cat: 'Posição',
            title: 'Conchinha',
            text: 'De lado, corpos colados e muito contato. Uma posição para começar devagar e deixar o clima esquentar.'
        },
        {
            cat: 'Posição',
            title: 'Sentados frente a frente',
            text: 'Um no colo do outro, pernas entrelaçadas e beijos demorados. Sem pressa para sair dessa posição.'
        },
        {
            cat: 'Posição',
            title: 'Pernas nos ombros',
            text: 'Experimentem uma posição diferente, conversando e ajustando os movimentos para encontrar o conforto dos dois.'
        },
        {
            cat: 'Posição',
            title: 'Por trás',
            text: 'O homem deita-se de costas. A mulher se senta sobre ele, de lado. E ela dá o ritmo.'
        },

        // TIRAR A ROUPA
        {
            cat: 'Tirar a roupa',
            title: 'Uma peça por vez',
            text: 'Cada um escolhe uma peça de roupa para tirar do outro, alternando os turnos. Tudo bem devagar.'
        },
        {
            cat: 'Tirar a roupa',
            title: 'Striptease',
            text: 'Uma pessoa faz uma apresentação especial para a outra, tirando algumas peças de roupa ao som de uma música.'
        },
        {
            cat: 'Tirar a roupa',
            title: 'Escolha da peça',
            text: 'Escolha uma peça de roupa que gostaria de ver a outra pessoa tirar. O pedido só vale com aprovação.'
        },
        {
            cat: 'Tirar a roupa',
            title: 'Sem as mãos',
            text: 'Escolham uma peça de roupa e tentem tirá-la sem usar as mãos. Vale criatividade e muita provocação.'
        },

        // SÓ BEIJOS
        {
            cat: 'Só beijos',
            title: 'Cinco minutos de beijo',
            text: 'Cinco minutos inteiros só de beijos. Nada de avançar para outra coisa. Aproveitem cada segundo.'
        },
        {
            cat: 'Só beijos',
            title: 'Mapa de Beijos',
            text: 'Dê beijos por todo o corpo começando pelo pescoço e ir descendo... A pessoa não pode reagir, tem que aguentar a provocação.'
        },

        // PROVOCAÇÃO
        {
            cat: 'Provocação',
            title: 'Só de lingerie',
            text: 'Uma pessoa fica apenas de lingerie enquanto a outra pode admirar, beijar e provocar. Depois, troquem os papéis.'
        },
        {
            cat: 'Provocação',
            title: 'De joelhos',
            text: 'Uma pessoa se ajoelha diante da outra e distribui beijos pelo corpo, deixando a outra escolher onde quer receber.'
        },
        {
            cat: 'Provocação',
            title: 'Mãos na parede',
            text: 'Uma pessoa fica de frente para a parede enquanto a outra se aproxima por trás, distribuindo beijos pelo pescoço e carícias.'
        },
        {
            cat: 'Provocação',
            title: 'Tire mais uma',
            text: 'Escolha uma peça de roupa da outra pessoa para tirar. Depois, ela escolhe uma sua. Continuem alternando enquanto os dois quiserem.'
        },

        // DESAFIOS
        {
            cat: 'Desafio',
            title: 'Dança particular',
            text: 'Escolha uma música e faça uma dança sensual especialmente para a outra pessoa. Vale tirar algumas peças pelo caminho.'
        },
        {
            cat: 'Desafio',
            title: 'De olhos vendados',
            text: 'Uma pessoa fica vendada enquanto a outra surpreende com beijos, carícias e toques leves. Depois, invertam os papéis.'
        },
        {
            cat: 'Desafio',
            title: 'Você no comando',
            text: 'Durante uma rodada, uma pessoa conduz a brincadeira e escolhe o que gostaria de fazer.'
        },
        {
            cat: 'Desafio',
            title: 'Escolha uma posição',
            text: 'Escolham uma posição diferente que nunca fizeram e experimentem juntos. Pode pesquisar se quiser.'
        }
    ];

    // ===== ETAPAS: a brincadeira vai evoluindo, da primeira fase até a última =====
    // A roleta só sorteia opções da etapa atual (e a ordem abaixo é a ordem da brincadeira):
    //   1) Tirar a roupa  2) Provocação  3) Só beijos  4) Desafios  5) Posição
    // cats    = categorias das opções que aparecem na etapa
    // titulos = (opcional) opções avulsas de outra categoria que também entram na etapa
    // passos  = nome mostrado no indicador de progresso (uma bolinha por item)
    // Se a lista de opções ganhar uma categoria que não esteja em nenhuma etapa, ela cai na última
    // (e aparece um aviso no console). Para criar outra etapa (ex.: "Preliminares"), acrescente uma linha aqui.
    const FASES = [
        { passos: ['Tirar a roupa'], cats: ['Tirar a roupa'], titulos: [] },
        { passos: ['Provocação'], cats: ['Provocação'], titulos: [] },
        { passos: ['Só beijos'], cats: ['Só beijos'], titulos: [] },
        { passos: ['Desafios'], cats: ['Desafio'], titulos: [] },
        { passos: ['Posição'], cats: ['Posição'], titulos: [] }
    ];

    // true = dentro de cada fase, a roleta intercala as categorias (nunca duas iguais lado a lado)
    // false = usa a ordem em que as opções foram escritas.
    const MISTURAR_CATEGORIAS = true;

    function intercalar(lista) {
        const grupos = [];                                   // categorias, na ordem em que aparecem
        lista.forEach((o) => {
            let g = grupos.find((x) => x.cat === o.cat);
            if (!g) { g = { cat: o.cat, itens: [] }; grupos.push(g); }
            g.itens.push(o);
        });
        function tentar(inicio) {
            const resto = grupos.map((g) => g.itens.slice());
            const saida = [];
            let ultimo = -1;
            while (saida.length < lista.length) {
                let melhor = -1;
                for (let k = 0; k < resto.length; k++) {
                    const idx = (k + inicio) % resto.length;
                    if (idx === ultimo || !resto[idx].length) continue;
                    if (melhor === -1 || resto[idx].length > resto[melhor].length) melhor = idx;   // a categoria com mais itens sai primeiro
                }
                if (melhor === -1) return null;              // só sobrou a mesma categoria: não deu certo
                saida.push(resto[melhor].shift());
                ultimo = melhor;
            }
            // na roleta o último fica ao lado do primeiro
            return (saida.length < 2 || saida[0].cat !== saida[saida.length - 1].cat) ? saida : null;
        }
        for (let inicio = 0; inicio < grupos.length; inicio++) {
            const r = tentar(inicio);
            if (r) return r;
        }
        // não dá para evitar categorias iguais lado a lado (uma categoria é grande demais):
        // espalha cada categoria de forma proporcional ao longo da roda
        const itens = [];
        grupos.forEach((g) => g.itens.forEach((o, k) => itens.push({ o: o, pos: (k + 0.5) / g.itens.length })));
        itens.sort((x, y) => x.pos - y.pos);
        return itens.map((x) => x.o);
    }

    // separa as opções por fase (cada opção entra em uma única fase)
    function distribuir() {
        const fases = FASES.map(() => []);
        OPCOES.forEach((o) => {
            let f = FASES.findIndex((x) => x.cats.indexOf(o.cat) !== -1 || (x.titulos || []).indexOf(o.title) !== -1);
            if (f === -1) {
                console.warn('A opção "' + o.title + '" (categoria "' + o.cat + '") não está em nenhuma fase; foi para a última.');
                f = FASES.length - 1;
            }
            fases[f].push(o);
        });
        return fases.map((l) => (MISTURAR_CATEGORIAS ? intercalar(l) : l));
    }

    const $ = (id) => document.getElementById(id);
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const PAGE = document.body.getAttribute('data-page');

    /* ---------- 2. Senha ---------- */
    function normalize(s) {
        return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
    }
    // Impressão digital simples (cyrb53): só impede que a resposta fique legível no código.
    function hash(str) {
        let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
        for (let i = 0, ch; i < str.length; i++) {
            ch = str.charCodeAt(i);
            h1 = Math.imul(h1 ^ ch, 2654435761);
            h2 = Math.imul(h2 ^ ch, 1597334677);
        }
        h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
        h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
        return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
    }
    const fingerprint = (text) => hash(SALT + normalize(text));
    window.gerarSenha = fingerprint;

    function remember() {
        try { sessionStorage.setItem(TOKEN, '1'); } catch (e) { /* ignorar */ }
        window.name = TOKEN; // reserva, caso o navegador não compartilhe o sessionStorage entre páginas
    }

    /* ---------- 3. Brasas ao fundo ---------- */
    function embers() {
        const box = $('embers');
        if (!box || reduceMotion) return;
        const n = window.innerWidth < 600 ? 14 : 26;
        for (let i = 0; i < n; i++) {
            const e = document.createElement('span');
            e.className = 'ember';
            e.style.left = (Math.random() * 100).toFixed(1) + '%';
            e.style.setProperty('--s', (2 + Math.random() * 4).toFixed(1) + 'px');
            e.style.setProperty('--dur', (12 + Math.random() * 14).toFixed(1) + 's');
            e.style.setProperty('--delay', (-Math.random() * 20).toFixed(1) + 's');
            e.style.setProperty('--drift', Math.round(Math.random() * 90 - 45) + 'px');
            box.appendChild(e);
        }
    }
    embers();

    /* ---------- Página da senha ---------- */
    if (PAGE === 'senha') {
        const form = $('lockForm');
        const input = $('lockInput');
        const msg = $('lockMsg');
        const hint = $('lockHint');
        const card = $('lockCard');
        const veil = $('veil');
        let attempts = 0;
        let done = false;

        if (window.matchMedia('(pointer: fine)').matches) input.focus({ preventScroll: true });

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (done) return;
            const typed = input.value;
            if (!normalize(typed)) {
                msg.textContent = 'Escreva a sua resposta primeiro, amor ♥';
                return;
            }
            if (SENHAS.indexOf(fingerprint(typed)) !== -1) {
                done = true;
                msg.textContent = 'Eu sabia que você ia lembrar ♥';
                input.disabled = true;
                remember();
                if (!reduceMotion) { await sleep(900); veil.classList.add('on'); await sleep(1100); }
                window.location.href = 'surpresa.html';
                return;
            }
            msg.textContent = ERROS[attempts % ERROS.length];
            attempts++;
            card.classList.remove('shake');
            void card.offsetWidth;
            card.classList.add('shake');
            if (attempts >= DICA_APOS) { hint.textContent = DICA; hint.hidden = false; }
            input.select();
        });
        return;
    }

    /* ---------- Página secreta ---------- */
    if (PAGE !== 'surpresa') return;

    // aparecer ao rolar
    const rv = document.querySelectorAll('.rv');
    if ('IntersectionObserver' in window && !reduceMotion) {
        const io = new IntersectionObserver((entries) => {
            entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
        }, { threshold: 0.15 });
        // só começa depois da cortina de entrada
        setTimeout(() => rv.forEach((el) => io.observe(el)), 500);
    } else {
        rv.forEach((el) => el.classList.add('in'));
    }
    const veil = $('veil');
    if (veil) setTimeout(() => veil.remove(), 2200);

    /* ---------- 4a. Cartão da playlist ---------- */
    (function () {
        const box = $('playlist');
        const link = $('playlistLink');
        if (!box || !link) return;
        const url = String(PLAYLIST_URL || '').trim();
        if (!/^https?:\/\/\S+$/i.test(url)) return;      // sem link configurado: o cartão fica escondido
        let host = '';
        try { host = new URL(url).hostname; } catch (e) { /* ignorar */ }
        let nome = 'Abrir a playlist';
        if (/spotify/i.test(host)) nome = 'Abrir no Spotify';
        else if (/youtube|youtu\.be/i.test(host)) nome = 'Abrir no YouTube';
        else if (/deezer/i.test(host)) nome = 'Abrir no Deezer';
        link.href = url;
        $('playlistLabel').textContent = nome;
        box.hidden = false;
        // a música desta página pausa, para a playlist não tocar por cima dela
        link.addEventListener('click', () => {
            const b = $('bgm');
            if (b && !b.paused) b.pause();
        });
    })();

    /* ---------- 4. Música ---------- */
    (function () {
        const bgm = $('bgm');
        const btn = $('musicBtn');
        const label = $('musicLabel');
        if (!bgm || !btn) return;
        let userPaused = false;
        let rampId = 0;

        function ramp() {
            clearInterval(rampId);
            if (reduceMotion) { bgm.volume = VOLUME; return; }
            bgm.volume = 0;
            rampId = setInterval(() => {
                bgm.volume = Math.min(VOLUME, bgm.volume + VOLUME / 30);
                if (bgm.volume >= VOLUME) clearInterval(rampId);
            }, 100);
        }
        function ui() {
            const playing = !bgm.paused;
            btn.classList.toggle('playing', playing);
            btn.setAttribute('aria-pressed', String(playing));
            btn.setAttribute('aria-label', playing ? 'Pausar a música' : 'Tocar a música');
            label.textContent = playing ? 'Pausar' : (btn.classList.contains('needs-tap') ? 'Toque para ouvir' : 'Tocar música');
            if (playing) btn.classList.remove('needs-tap');
        }
        function start() {
            if (!bgm.paused) return Promise.resolve();
            ramp();
            return bgm.play().then(ui).catch(() => {
                // o navegador bloqueou o som automático: mostra o botão discreto
                bgm.volume = VOLUME;
                clearInterval(rampId);
                btn.classList.add('needs-tap');
                ui();
            });
        }
        bgm.addEventListener('play', ui);
        bgm.addEventListener('pause', ui);
        bgm.addEventListener('error', () => {
            console.warn('TeethTongue.mp3 não carregou (confira o nome, as maiúsculas e a pasta).');
            btn.hidden = true;
        });

        btn.addEventListener('click', () => {
            if (bgm.paused) { userPaused = false; btn.classList.remove('needs-tap'); start(); }
            else { userPaused = true; bgm.pause(); }
        });

        // se o navegador bloqueou, o primeiro toque em qualquer lugar da página inicia a música
        function firstTouch(e) {
            if (btn.contains(e.target)) return;
            if (!userPaused && bgm.paused) start();
        }
        ['pointerdown', 'keydown'].forEach((ev) => document.addEventListener(ev, firstTouch, { once: true }));

        ui();
        start();
    })();

    /* ---------- 5. Roleta (com etapas) ---------- */
    (function () {
        const stage = $('stage');
        const stepperWrap = $('stepperWrap');
        const wheel = $('wheel');
        const cv = $('wheelCanvas');
        const ctx = cv.getContext('2d');
        const pointer = $('pointer');
        const spinBtn = $('spinBtn');
        const againBtn = $('againBtn');
        const skipBtn = $('skipBtn');
        const result = $('result');
        const stepper = $('stepper');
        const stageTitle = $('stageTitle');
        const finalMsg = $('finalMsg');
        const nextBtn = $('nextStageBtn');
        const skipStageBtn = $('skipStageBtn');
        const restartBtn = $('restartBtn');
        const tones = [['#3d0a1a', '#5e0f27'], ['#6e1229', '#8b1a2e'], ['#2c0612', '#4a0b1e'], ['#7d1730', '#a02240']];
        const MIN_SETORES = 8;       // fases com poucas opções repetem a lista na roda para ela não ficar "vazia"

        const pools = distribuir();                                       // opções de cada fase
        const ativas = [];                                                // fases que têm opções
        pools.forEach((l, i) => { if (l.length) ativas.push(i); });
        if (!ativas.length) return;
        const ULTIMA = ativas[ativas.length - 1];
        const passos = [];                                                // etapas do indicador (uma bolinha cada)
        FASES.forEach((f, i) => f.passos.forEach((nome) => passos.push({ fase: i, nome: nome })));
        const nomeFase = (i) => FASES[i].passos.join(' e ');

        let fase = ativas[0];                                             // fase atual
        const spins = FASES.map(() => 0);                                 // giros feitos em cada fase
        const puladas = FASES.map((x, i) => i < fase);                    // fases que ficaram para trás sem nenhum giro
        let wedges = [], N = 0, seg = 0;
        let rot = 0;                 // rotação atual em graus (sentido horário)
        let spinning = false;
        let history = [];            // títulos sorteados nesta fase

        function montarRoda() {
            const base = pools[fase];
            wedges = base.slice();
            while (wedges.length < MIN_SETORES) wedges = wedges.concat(base);
            N = wedges.length;
            seg = 360 / N;
            cv.setAttribute('aria-label', 'Roleta da etapa ' + nomeFase(fase) + ', com ' + base.length + ' opções');
        }

        function draw() {
            const size = Math.round(wheel.clientWidth);
            if (!size || !N) return;
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            cv.width = cv.height = Math.round(size * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, size, size);
            const c = size / 2;
            const ro = c - 1;                 // raio externo
            const t = size * 0.04;            // espessura do aro dourado
            const rw = ro - t;                // raio dos setores

            // aro dourado
            const ring = ctx.createLinearGradient(0, 0, size, size);
            ring.addColorStop(0, '#f3dcae'); ring.addColorStop(0.5, '#b98a4a'); ring.addColorStop(1, '#f0d9a8');
            ctx.beginPath(); ctx.arc(c, c, ro, 0, Math.PI * 2); ctx.fillStyle = ring; ctx.fill();

            // setores
            for (let i = 0; i < N; i++) {
                const a0 = (-90 + i * seg) * Math.PI / 180;
                const a1 = (-90 + (i + 1) * seg) * Math.PI / 180;
                let k = i % tones.length;
                if (i === N - 1 && k === 0) k = 1;     // o último setor não repete a cor do primeiro
                const g = ctx.createRadialGradient(c, c, rw * 0.12, c, c, rw);
                g.addColorStop(0, tones[k][0]); g.addColorStop(1, tones[k][1]);
                ctx.beginPath(); ctx.moveTo(c, c); ctx.arc(c, c, rw, a0, a1); ctx.closePath();
                ctx.fillStyle = g; ctx.fill();
                ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(217, 178, 115, 0.4)'; ctx.stroke();
            }

            // nomes (títulos longos encolhem e, se preciso, quebram em duas linhas)
            for (let i = 0; i < N; i++) {
                ctx.save();
                ctx.translate(c, c);
                ctx.rotate((-90 + (i + 0.5) * seg) * Math.PI / 180);
                const title = wedges[i].title;
                const maxW = rw * 0.7;
                const base = Math.max(9, Math.min(15, size * 0.037, size * 0.9 / N));
                const font = (px) => '500 ' + px + 'px "Josefin Sans", "Segoe UI", sans-serif';
                let lines = [title];
                let fs = base;
                ctx.font = font(fs);
                while (ctx.measureText(title).width > maxW && fs > 9) { fs -= 0.5; ctx.font = font(fs); }
                if (ctx.measureText(title).width > maxW) {
                    // ainda não coube: divide no espaço mais próximo do meio
                    const words = title.split(' ');
                    let best = null;
                    for (let k = 1; k < words.length; k++) {
                        const a = words.slice(0, k).join(' '), b = words.slice(k).join(' ');
                        const w = Math.max(ctx.measureText(a).width, ctx.measureText(b).width);
                        if (!best || w < best.w) best = { a: a, b: b, w: w };
                    }
                    if (best) {
                        lines = [best.a, best.b];
                        fs = Math.min(base, size * 0.032);
                        ctx.font = font(fs);
                        while (Math.max(ctx.measureText(lines[0]).width, ctx.measureText(lines[1]).width) > maxW && fs > 7) { fs -= 0.5; ctx.font = font(fs); }
                    }
                }
                ctx.textAlign = 'right';
                ctx.textBaseline = 'middle';
                ctx.fillStyle = '#f6e3b8';
                ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 3;
                const lh = fs * 1.05;
                lines.forEach((ln, k) => ctx.fillText(ln, rw * 0.93, (k - (lines.length - 1) / 2) * lh));
                ctx.restore();
            }

            // lâmpadas do aro
            for (let i = 0; i < N; i++) {
                const a = (-90 + i * seg) * Math.PI / 180;
                const r = ro - t / 2;
                ctx.beginPath(); ctx.arc(c + Math.cos(a) * r, c + Math.sin(a) * r, t * 0.26, 0, Math.PI * 2);
                ctx.fillStyle = '#fff4dc'; ctx.shadowColor = 'rgba(255,230,170,.9)'; ctx.shadowBlur = 5; ctx.fill();
                ctx.shadowBlur = 0;
            }

            // centro
            const hr = size * 0.085;
            const hub = ctx.createRadialGradient(c - hr * 0.3, c - hr * 0.3, 1, c, c, hr);
            hub.addColorStop(0, '#fbe9c2'); hub.addColorStop(1, '#a8793a');
            ctx.beginPath(); ctx.arc(c, c, hr, 0, Math.PI * 2); ctx.fillStyle = hub; ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 8; ctx.fill();
            ctx.shadowBlur = 0;
            ctx.fillStyle = '#8b1a2e'; ctx.font = Math.round(hr * 1.1) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText('♥', c, c + hr * 0.06);
        }

        let resizeT = 0;
        window.addEventListener('resize', () => { clearTimeout(resizeT); resizeT = setTimeout(draw, 120); });

        const norm360 = (d) => ((d % 360) + 360) % 360;
        // qual setor está embaixo do ponteiro (topo) para a rotação atual
        const indexAt = (deg) => Math.floor(norm360(-deg) / seg) % N;

        // escolhe o setor, evitando repetir as últimas opções desta fase
        function pick() {
            const k = Math.min(3, pools[fase].length - 1);
            const avoid = new Set(k > 0 ? history.slice(-k) : []);
            const pool = [];
            for (let i = 0; i < N; i++) if (!avoid.has(wedges[i].title)) pool.push(i);
            return pool[Math.floor(Math.random() * pool.length)];
        }

        function setBusy(on) {
            spinBtn.disabled = againBtn.disabled = skipBtn.disabled = on;
            nextBtn.disabled = skipStageBtn.disabled = restartBtn.disabled = on;
            result.classList.toggle('busy', on);
        }

        function sparks() {
            if (reduceMotion) return;
            const syms = ['♥', '✦', '♥', '✧'];
            const cols = ['#f0d9a8', '#ff9db6', '#c2485f', '#ffffff'];
            for (let i = 0; i < 22; i++) {
                const s = document.createElement('span');
                const ang = Math.random() * Math.PI * 2;
                const dist = stage.clientWidth * (0.35 + Math.random() * 0.45);
                s.className = 'spark';
                s.textContent = syms[i % syms.length];
                s.style.setProperty('--tx', Math.round(Math.cos(ang) * dist) + 'px');
                s.style.setProperty('--ty', Math.round(Math.sin(ang) * dist) + 'px');
                s.style.setProperty('--rot', Math.round(Math.random() * 120 - 60) + 'deg');
                s.style.setProperty('--size', Math.round(14 + Math.random() * 16) + 'px');
                s.style.setProperty('--c', cols[i % cols.length]);
                stage.appendChild(s);
                setTimeout(() => s.remove(), 1600);
            }
        }

        /* ----- indicador de progresso e botões de etapa ----- */
        function desenharEtapas() {
            stepper.style.setProperty('--n', passos.length);
            stepper.innerHTML = '';
            const atuais = [];
            passos.forEach((p, i) => {
                const estado = p.fase < fase ? (puladas[p.fase] ? 'skipped' : 'done') : (p.fase === fase ? 'current' : 'todo');
                const li = document.createElement('li');
                li.className = 'step ' + estado;
                if (estado === 'current') { li.setAttribute('aria-current', 'step'); atuais.push(i + 1); }
                const dot = document.createElement('span');
                dot.className = 'dot';
                dot.setAttribute('aria-hidden', 'true');
                dot.textContent = estado === 'done' ? '✓' : (estado === 'skipped' ? '↷' : String(i + 1));
                const lbl = document.createElement('span');
                lbl.className = 'lbl';
                lbl.textContent = p.nome;
                li.appendChild(dot);
                li.appendChild(lbl);
                if (estado === 'done' || estado === 'skipped') {
                    const sr = document.createElement('span');
                    sr.className = 'sr-only';
                    sr.textContent = estado === 'done' ? ' (concluída)' : ' (pulada)';
                    li.appendChild(sr);
                }
                stepper.appendChild(li);
            });
            stageTitle.textContent = (atuais.length > 1 ? 'Etapas ' + atuais.join(' e ') : 'Etapa ' + atuais[0]) +
                ' de ' + passos.length + ' · ' + nomeFase(fase);
        }

        function atualizarBotoes() {
            const pos = ativas.indexOf(fase);
            const prox = ativas[pos + 1], depois = ativas[pos + 2];
            nextBtn.hidden = prox === undefined;
            if (prox !== undefined) $('nextName').textContent = nomeFase(prox);
            skipStageBtn.hidden = depois === undefined;
            if (depois !== undefined) $('skipName').textContent = 'Pular ' + nomeFase(prox) + ' → ' + nomeFase(depois);
            restartBtn.hidden = fase !== ULTIMA;
            finalMsg.hidden = fase !== ULTIMA;
        }

        // entra numa fase: monta a roda só com as opções dela e volta ao estado inicial
        function entrarFase(animar) {
            montarRoda();
            rot = 0;
            wheel.style.transform = '';
            draw();
            desenharEtapas();
            atualizarBotoes();
            result.hidden = true;
            result.classList.remove('show');
            spinBtn.hidden = false;
            stage.classList.remove('won');
            setBusy(false);
            if (!animar) return;
            wheel.classList.remove('swap'); void wheel.offsetWidth; wheel.classList.add('swap');
            if (fase === ULTIMA) {
                finalMsg.classList.remove('show'); void finalMsg.offsetWidth; finalMsg.classList.add('show');
                sparks();
            }
            stepperWrap.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
        }

        function irPara(destino) {
            if (spinning || destino === undefined) return;
            for (let f = fase; f < destino; f++) if (!spins[f]) puladas[f] = true;   // etapa deixada sem nenhum giro = pulada
            fase = destino;
            history = [];
            entrarFase(true);
        }

        function recomecar() {
            if (spinning) return;
            fase = ativas[0];
            for (let f = 0; f < FASES.length; f++) { spins[f] = 0; puladas[f] = f < fase; }
            history = [];
            entrarFase(true);
        }

        nextBtn.addEventListener('click', () => irPara(ativas[ativas.indexOf(fase) + 1]));
        skipStageBtn.addEventListener('click', () => irPara(ativas[ativas.indexOf(fase) + 2]));
        restartBtn.addEventListener('click', recomecar);

        /* ----- sorteio ----- */
        function showResult(i) {
            const o = wedges[i];
            history.push(o.title);
            if (history.length > 20) history.shift();
            spins[fase]++;
            $('rCat').textContent = o.cat;
            $('rTitle').textContent = o.title;
            $('rText').textContent = o.text;
            spinBtn.hidden = true;
            result.hidden = false;
            result.classList.remove('show');
            void result.offsetWidth;
            result.classList.add('show');
            stage.classList.remove('won');
            void stage.offsetWidth;
            stage.classList.add('won');
            sparks();
            setBusy(false);
            result.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
        }

        function spin() {
            if (spinning) return;
            spinning = true;
            setBusy(true);
            const target = pick();
            const jitter = (Math.random() - 0.5) * seg * 0.7;           // para não parar sempre no meio do setor
            const wanted = norm360(-((target + 0.5) * seg + jitter));
            let delta = wanted - norm360(rot);
            if (delta <= 0) delta += 360;
            const turns = reduceMotion ? 1 : 5 + Math.floor(Math.random() * 3);
            const from = rot;
            const to = rot + delta + turns * 360;
            const dur = reduceMotion ? 900 : 5200 + Math.random() * 900;
            const t0 = performance.now();
            let lastIdx = indexAt(from);

            function frame(now) {
                const p = Math.min(1, (now - t0) / dur);
                const e = 1 - Math.pow(1 - p, 4);                         // começa rápido e desacelera aos poucos
                rot = from + (to - from) * e;
                wheel.style.transform = 'rotate(' + rot.toFixed(2) + 'deg)';
                const idx = indexAt(rot);
                if (idx !== lastIdx) {                                    // "toc" do ponteiro a cada setor
                    lastIdx = idx;
                    if (!reduceMotion) { pointer.classList.remove('tick'); void pointer.offsetWidth; pointer.classList.add('tick'); }
                }
                if (p < 1) { requestAnimationFrame(frame); return; }
                rot = to;
                spinning = false;
                showResult(indexAt(rot));
            }
            requestAnimationFrame(frame);
        }

        spinBtn.addEventListener('click', spin);
        againBtn.addEventListener('click', spin);
        skipBtn.addEventListener('click', spin);

        entrarFase(false);
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);

        // usado só para testes automáticos
        window.__roleta = {
            get rot() { return rot; }, get N() { return N; }, get fase() { return fase; },
            get opcoes() { return wedges; }, pools: pools, ativas: ativas, indexAt: indexAt
        };
    })();
})();
