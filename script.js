/* =========================================================
   Nossa História — comportamento do site
   1 Configuração · 2 Contadores · 3 Tema · 4 Navegação · 5 Corações
   6 Visualizador de fotos · 7 Abas da música · 8 Digitação e cartinha
   9 Compartilhar (QR Code) · 10 Tela de abertura e animações · 11 Vídeos
   ========================================================= */
(function () {
    'use strict';

    /* ---------- 1. Configuração ---------- */
    // Data inicial do relacionamento (não alterar).
    const START_DATE = new Date('2020-12-27T00:00:00');

    // Para ensaiar a festa de aniversário em qualquer dia, abra o site com ?festa=1 no final do endereço.
    const FORCE_PARTY = /[?&]festa=1(&|$)/.test(location.search);

    // Tela de abertura (pergunta-surpresa).
    // Atenção: é um charme romântico, não uma proteção real: o código do site pode ser lido por quem abrir o arquivo.
    const GATE = {
        enabled: true,                              // false = o site abre direto
        question: 'Em que dia começou o nosso namoro?',
        // Respostas aceitas. Deixe vazio [] para usar a data inicial (START_DATE).
        // Exemplo de resposta de texto: answers: ['pizza', 'Pizza de calabresa']
        answers: [],
        hint: 'Dica: é o dia em que tudo começou, no formato dia/mês/ano.',
        hintAfter: 2,                               // tentativas erradas até mostrar a dica
        skipAfter: 3                                // tentativas erradas até aparecer "Entrar mesmo assim" (0 = nunca)
    };

    const $ = (id) => document.getElementById(id);
    const root = document.documentElement;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

    /* ---------- 2. Contadores ---------- */
    function addYears(date, n) {
        const d = new Date(date.getTime());
        d.setFullYear(d.getFullYear() + n);
        return d;
    }

    // Tempo juntos: anos completos de calendário + o restante em dias/horas/min/seg.
    function timeTogether(now) {
        let years = now.getFullYear() - START_DATE.getFullYear();
        let anchor = addYears(START_DATE, years);
        if (anchor > now) {
            years--;
            anchor = addYears(START_DATE, years);
        }
        return { years: Math.max(years, 0), ...split(now - anchor) };
    }

    // Próximo aniversário: calculado automaticamente, sem precisar editar o ano.
    function nextAnniversary(now) {
        let n = Math.max(now.getFullYear() - START_DATE.getFullYear(), 1);
        let date = addYears(START_DATE, n);
        if (date <= now) {
            n++;
            date = addYears(START_DATE, n);
        }
        return { date, number: n };
    }

    function split(ms) {
        const total = Math.max(Math.floor(ms / 1000), 0);
        return {
            days: Math.floor(total / 86400),
            hours: Math.floor((total % 86400) / 3600),
            minutes: Math.floor((total % 3600) / 60),
            seconds: total % 60
        };
    }

    const pad = (v) => String(v).padStart(2, '0');

    // Hoje é o dia do aniversário de namoro? (mesmo dia e mês da data inicial, a partir do 1º ano)
    function isAnniversaryDay(now) {
        return now.getMonth() === START_DATE.getMonth() &&
               now.getDate() === START_DATE.getDate() &&
               now.getFullYear() > START_DATE.getFullYear();
    }

    function setValue(id, text) {
        const el = $(id);
        if (!el || el.textContent === text) return;
        el.textContent = text;
        if (el.classList.contains('sec') && !reduceMotion) {
            el.classList.remove('tick');
            void el.offsetWidth; // reinicia a animação
            el.classList.add('tick');
        }
    }

    const dateFormatter = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
    let lastDay = null;

    function updateTimers() {
        const now = new Date();

        const t = timeTogether(now);
        setValue('t-years', String(t.years));
        setValue('t-days', String(t.days));
        setValue('t-hours', pad(t.hours));
        setValue('t-minutes', pad(t.minutes));
        setValue('t-seconds', pad(t.seconds));

        const next = nextAnniversary(now);
        const c = split(next.date - now);
        setValue('c-days', String(c.days));
        setValue('c-hours', pad(c.hours));
        setValue('c-minutes', pad(c.minutes));
        setValue('c-seconds', pad(c.seconds));

        // Textos que dependem da data (só mudam quando o dia vira)
        const dayKey = now.toDateString();
        if (lastDay !== dayKey) {
            lastDay = dayKey;

            $('countdownTitle').textContent = 'Faltam para o ' + next.number + 'º aniversário:';
            $('nextNote').textContent = dateFormatter.format(next.date);
            $('sinceNote').textContent = 'Desde ' + dateFormatter.format(START_DATE);
            $('finaleSince').textContent = 'Juntos desde ' + dateFormatter.format(START_DATE);

            if (t.years >= 1) {
                $('heroEyebrow').textContent = t.years + (t.years === 1 ? ' ano' : ' anos') + ' de amor';
                document.title = t.years + (t.years === 1 ? ' Ano Juntos' : ' Anos Juntos');
            }

            // Dia do aniversário
            const banner = $('todayBanner');
            const isAnniversary = isAnniversaryDay(now);
            $('partyAgainWrap').hidden = !(isAnniversary || FORCE_PARTY);
            if (isAnniversary) {
                banner.textContent = 'Hoje é o nosso dia! Completamos ' + t.years +
                                     (t.years === 1 ? ' ano' : ' anos') + ' juntos.';
                banner.hidden = false;
            } else {
                banner.hidden = true;
            }
        }
    }

    updateTimers();
    setInterval(updateTimers, 1000);

    /* ---------- 3. Tema claro / modo noite ---------- */
    const themeBtn = $('themeToggle');
    const themeIcon = $('themeIcon');
    const themeLabel = $('themeLabel');
    const themeMeta = document.querySelector('meta[name="theme-color"]');

    function applyTheme(dark, save) {
        if (dark) root.setAttribute('data-theme', 'dark');
        else root.removeAttribute('data-theme');
        themeBtn.setAttribute('aria-pressed', String(dark));
        themeIcon.setAttribute('href', dark ? '#i-sun' : '#i-moon');
        themeLabel.textContent = dark ? 'Modo dia' : 'Modo noite';
        if (themeMeta) themeMeta.setAttribute('content', dark ? '#2a1220' : '#b02f5a');
        if (save) {
            try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) { /* ignorar */ }
        }
    }

    applyTheme(root.getAttribute('data-theme') === 'dark', false);
    themeBtn.addEventListener('click', () => applyTheme(themeBtn.getAttribute('aria-pressed') !== 'true', true));

    /* ---------- 4. Navegação e botão de voltar ao início ---------- */
    const nav = $('nav');
    const toTop = $('toTop');

    function onScroll() {
        const y = window.scrollY || document.documentElement.scrollTop;
        nav.classList.toggle('scrolled', y > 30);
        toTop.classList.toggle('show', y > 600);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    toTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });

    /* ---------- 5. Corações flutuantes (liga/desliga) ---------- */
    const heartsBox = $('hearts');
    const fxBtn = $('fxToggle');
    let heartsBuilt = false;

    function buildHearts() {
        if (heartsBuilt || reduceMotion) return;
        heartsBuilt = true;
        const count = window.innerWidth < 600 ? 8 : 14;
        for (let i = 0; i < count; i++) {
            const h = document.createElement('span');
            h.className = 'heart-float';
            h.textContent = '♥';
            h.style.left = (Math.random() * 100).toFixed(1) + '%';
            h.style.setProperty('--size', (12 + Math.random() * 18).toFixed(0) + 'px');
            h.style.setProperty('--dur', (16 + Math.random() * 14).toFixed(1) + 's');
            h.style.setProperty('--delay', (-Math.random() * 30).toFixed(1) + 's');
            h.style.setProperty('--drift', (Math.random() * 80 - 40).toFixed(0) + 'px');
            h.style.setProperty('--op', (0.12 + Math.random() * 0.14).toFixed(2));
            heartsBox.appendChild(h);
        }
    }

    function setEffects(on) {
        document.body.classList.toggle('no-fx', !on);
        fxBtn.setAttribute('aria-pressed', String(on));
        if (on) buildHearts();
        try { localStorage.setItem('fx', on ? '1' : '0'); } catch (e) { /* ignorar */ }
    }

    let fxOn = true;
    try { fxOn = localStorage.getItem('fx') !== '0'; } catch (e) { /* ignorar */ }
    setEffects(fxOn && !reduceMotion);
    fxBtn.addEventListener('click', () => setEffects(fxBtn.getAttribute('aria-pressed') !== 'true'));

    /* ---------- 6. Visualizador de fotos ---------- */
    const lightbox = $('lightbox');
    const lbImg = $('lbImg');
    const lbCap = $('lbCap');
    const lbCount = $('lbCount');
    const lbClose = $('lbClose');
    const lbPrev = $('lbPrev');
    const lbNext = $('lbNext');

    // A navegação percorre as fotos da galeria (todas as fotos do site, sem repetir).
    const photos = Array.from(document.querySelectorAll('[data-gallery] img')).map((img) => ({
        src: img.getAttribute('src'),
        alt: img.getAttribute('alt') || ''
    }));

    let current = 0;
    let lastFocus = null;

    function show(index) {
        current = (index + photos.length) % photos.length;
        const p = photos[current];
        lbImg.src = p.src;
        lbImg.alt = p.alt;
        lbCap.textContent = p.alt;
        lbCount.textContent = (current + 1) + ' / ' + photos.length;
    }

    function openLightbox(index) {
        lastFocus = document.activeElement;
        show(index);
        lightbox.classList.add('open');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.classList.add('lb-open');
        lbClose.focus();
    }

    function closeLightbox() {
        lightbox.classList.remove('open');
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('lb-open');
        if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    document.querySelectorAll('[data-lightbox]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const src = btn.querySelector('img').getAttribute('src');
            const idx = photos.findIndex((p) => p.src === src);
            openLightbox(idx >= 0 ? idx : 0);
        });
    });

    lbClose.addEventListener('click', closeLightbox);
    lbPrev.addEventListener('click', () => show(current - 1));
    lbNext.addEventListener('click', () => show(current + 1));
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('open')) return;
        if (e.key === 'Escape') closeLightbox();
        else if (e.key === 'ArrowLeft') show(current - 1);
        else if (e.key === 'ArrowRight') show(current + 1);
        else if (e.key === 'Tab') {
            // mantém o foco dentro do visualizador
            const items = [lbClose, lbPrev, lbNext];
            const i = items.indexOf(document.activeElement);
            e.preventDefault();
            items[(i + (e.shiftKey ? -1 : 1) + items.length) % items.length].focus();
        }
    });

    // Deslizar o dedo no celular para trocar de foto
    let touchX = null;
    lightbox.addEventListener('touchstart', (e) => { touchX = e.changedTouches[0].clientX; }, { passive: true });
    lightbox.addEventListener('touchend', (e) => {
        if (touchX === null) return;
        const dx = e.changedTouches[0].clientX - touchX;
        touchX = null;
        if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
    }, { passive: true });

    /* ---------- 7. Abas da música (Spotify / Vídeo) ---------- */
    const tabs = Array.from(document.querySelectorAll('.tabs [role="tab"]'));

    function selectTab(tab, focus) {
        tabs.forEach((t) => {
            const on = t === tab;
            const panel = $(t.getAttribute('aria-controls'));
            const wasVisible = !panel.hidden;
            t.setAttribute('aria-selected', String(on));
            t.tabIndex = on ? 0 : -1;
            panel.hidden = !on;
            // ao esconder um player, para o som (recarrega o iframe ou pausa o áudio)
            if (!on && wasVisible) {
                const f = panel.querySelector('iframe');
                if (f) f.src = f.src;
                panel.querySelectorAll('audio, video').forEach((m) => m.pause());
            }
        });
        if (focus) tab.focus();
    }

    tabs.forEach((tab, i) => {
        tab.addEventListener('click', () => selectTab(tab, false));
        tab.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                e.preventDefault();
                const step = e.key === 'ArrowRight' ? 1 : -1;
                const shown = tabs.filter((t) => !t.hidden);
                const k = shown.indexOf(tab);
                selectTab(shown[(k + step + shown.length) % shown.length], true);
            }
        });
    });

    /* ---------- 7b. Players próprios: música (disco de vinil) e vídeo ---------- */
    // Arquivos usados (mesma pasta do site): musica.mp3, capa.png e video.mp4.
    // Se algum não carregar, o site usa o Spotify / YouTube no lugar.
    function fmt(sec) {
        if (!isFinite(sec) || sec < 0) sec = 0;
        sec = Math.floor(sec);
        const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
        return h ? h + ':' + pad(m) + ':' + pad(s) : m + ':' + pad(s);
    }

    // pinta a parte já percorrida da barra
    function fillRange(input) {
        const max = parseFloat(input.max) || 1;
        input.style.setProperty('--p', Math.min(100, (parseFloat(input.value) / max) * 100) + '%');
    }

    // barra de progresso + tempos
    function wireSeek(media, slider, curEl, durEl, onReady) {
        let dragging = false;
        function sync() {
            if (dragging) return;
            slider.value = media.currentTime;
            curEl.textContent = fmt(media.currentTime);
            fillRange(slider);
        }
        function ready() {
            const d = media.duration;
            if (isFinite(d) && d > 0) {
                slider.max = d;
                slider.disabled = false;
                durEl.textContent = fmt(d);
            }
            sync();
            if (onReady) onReady();
        }
        media.addEventListener('loadedmetadata', ready);
        media.addEventListener('timeupdate', sync);
        media.addEventListener('seeked', sync);
        slider.addEventListener('pointerdown', () => { dragging = true; });
        const stop = () => { dragging = false; sync(); };
        slider.addEventListener('pointerup', stop);
        slider.addEventListener('pointercancel', stop);
        slider.addEventListener('change', stop);
        slider.addEventListener('input', () => {
            media.currentTime = parseFloat(slider.value);
            curEl.textContent = fmt(slider.value);
            fillRange(slider);
        });
        if (media.readyState >= 1) ready();
    }

    // volume + silenciar (no iPhone o volume é do aparelho, então só fica o botão de silenciar)
    function wireVolume(media, slider, muteBtn, muteIcon) {
        const probe = media.volume;
        media.volume = 0.5;
        if (media.volume !== 0.5) muteBtn.parentElement.classList.add('no-vol');
        media.volume = probe;
        function refresh() {
            const off = media.muted || media.volume === 0;
            muteIcon.setAttribute('href', off ? '#i-mute' : '#i-vol');
            muteBtn.setAttribute('aria-label', off ? 'Ativar o som' : 'Silenciar');
            slider.value = media.muted ? 0 : media.volume;
            fillRange(slider);
        }
        slider.addEventListener('input', () => {
            media.muted = false;
            media.volume = parseFloat(slider.value);
            refresh();
        });
        muteBtn.addEventListener('click', () => {
            if (media.muted || media.volume === 0) {
                media.muted = false;
                if (media.volume === 0) media.volume = 0.6;
            } else {
                media.muted = true;
            }
            refresh();
        });
        refresh();
    }

    // detecta arquivo que não existe / formato que o navegador não toca
    function onMediaFail(media, fail) {
        let done = false;
        const run = () => { if (!done) { done = true; fail(); } };
        // Atenção: logo que a página é lida, o navegador ainda não começou a buscar o arquivo
        // (o estado parece "sem fonte"). Por isso só consideramos falha quando há erro de fato.
        media.addEventListener('error', run);
        if (media.error) run();                       // erro que aconteceu antes do script rodar
        window.addEventListener('load', () => {
            if (media.error || (media.networkState === 3 && media.readyState === 0)) run();
        });
    }

    const song = $('song');
    const vid = $('vid');

    /* Música */
    (function () {
        const music = $('music');
        const mPlay = $('mPlay');
        const mPlayIcon = $('mPlayIcon');
        const mRepeat = $('mRepeat');

        wireSeek(song, $('mSeek'), $('mCur'), $('mDur'), () => { mPlay.disabled = false; });
        wireVolume(song, $('mVol'), $('mMute'), $('mMuteIcon'));

        function ui() {
            const playing = !song.paused;
            music.classList.toggle('playing', playing);
            mPlayIcon.setAttribute('href', playing ? '#i-pause' : '#i-play');
            mPlay.setAttribute('aria-label', playing ? 'Pausar' : 'Tocar');
            mPlay.title = playing ? 'Pausar' : 'Tocar';
        }
        ['play', 'pause', 'ended'].forEach((ev) => song.addEventListener(ev, ui));

        mPlay.addEventListener('click', () => {
            if (song.paused) song.play().catch(() => { /* navegador bloqueou: tentar de novo no próximo clique */ });
            else song.pause();
        });

        mRepeat.addEventListener('click', () => {
            song.loop = !song.loop;
            mRepeat.setAttribute('aria-pressed', String(song.loop));
        });

        song.addEventListener('play', () => {
            if (vid) vid.pause(); // só um som de cada vez
            if ('mediaSession' in navigator && window.MediaMetadata) {
                try {
                    navigator.mediaSession.metadata = new MediaMetadata({
                        title: music.dataset.title || 'Nossa música',
                        artist: 'Nossa história',
                        artwork: [{ src: 'capa.png' }]
                    });
                    navigator.mediaSession.setActionHandler('play', () => song.play());
                    navigator.mediaSession.setActionHandler('pause', () => song.pause());
                    navigator.mediaSession.setActionHandler('seekto', (d) => { if (d.seekTime != null) song.currentTime = d.seekTime; });
                } catch (e) { /* ignorar */ }
            }
        });

        // sem o arquivo: esconde o disco e mostra o Spotify
        onMediaFail(song, () => {
            console.warn('musica.mp3 não carregou (confira o nome e a pasta). Usando o Spotify no lugar.');
            $('tab-local').hidden = true;
            selectTab($('tab-spotify'), false);
        });
    })();

    /* Vídeo */
    (function () {
        const box = $('vplayer');
        if (!box || !vid) return;
        const bar = $('vBar');
        const vPlay = $('vPlay');
        const vPlayIcon = $('vPlayIcon');
        const vFull = $('vFull');
        const vFullIcon = $('vFullIcon');
        const poster = box.dataset.poster;

        // capa antes de começar
        const cover = document.createElement('div');
        cover.className = 'v-cover';
        if (poster) cover.style.backgroundImage = "url('" + poster + "')";
        vid.insertAdjacentElement('afterend', cover);
        box.tabIndex = 0;

        wireSeek(vid, $('vSeek'), $('vCur'), $('vDur'), () => {
            // ajusta o quadro à proporção real do vídeo (também funciona com vídeo vertical)
            if (vid.videoWidth && vid.videoHeight) {
                const r = Math.min(2.4, Math.max(0.45, vid.videoWidth / vid.videoHeight));
                box.style.setProperty('--vr', r.toFixed(4));
            }
        });
        wireVolume(vid, $('vVol'), $('vMute'), $('vMuteIcon'));

        function ui() {
            const playing = !vid.paused && !vid.ended;
            box.classList.toggle('playing', playing);
            box.classList.toggle('ended', vid.ended);
            vPlayIcon.setAttribute('href', playing ? '#i-pause' : '#i-play');
            vPlay.setAttribute('aria-label', playing ? 'Pausar' : 'Tocar');
            vPlay.title = playing ? 'Pausar' : 'Tocar';
        }
        ['play', 'pause', 'ended', 'seeked'].forEach((ev) => vid.addEventListener(ev, ui));
        vid.addEventListener('play', () => {
            box.classList.add('started');
            song.pause(); // pausa a música para ouvir o vídeo
        });

        function toggle() {
            if (vid.paused || vid.ended) vid.play().catch(() => { /* ignorar */ });
            else vid.pause();
        }
        $('vBig').addEventListener('click', toggle);
        vPlay.addEventListener('click', toggle);

        // controles somem sozinhos durante a reprodução
        let idleTimer = 0;
        let wasIdle = false;
        function showControls() {
            box.classList.remove('idle');
            clearTimeout(idleTimer);
            if (!vid.paused) idleTimer = setTimeout(() => box.classList.add('idle'), 2800);
        }
        box.addEventListener('pointerdown', (e) => {
            wasIdle = e.pointerType === 'touch' && box.classList.contains('idle');
            showControls();
        });
        ['pointermove', 'keydown', 'focusin'].forEach((ev) => box.addEventListener(ev, showControls));
        vid.addEventListener('play', showControls);
        vid.addEventListener('pause', () => { clearTimeout(idleTimer); box.classList.remove('idle'); });

        // no celular, o primeiro toque só mostra os controles
        vid.addEventListener('click', () => {
            if (wasIdle) { wasIdle = false; return; }
            toggle();
        });

        // tela cheia
        const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
        const canFull = !!(box.requestFullscreen || box.webkitRequestFullscreen || vid.webkitEnterFullscreen);
        if (!canFull) vFull.hidden = true;

        function toggleFull() {
            if (fsEl()) {
                (document.exitFullscreen || document.webkitExitFullscreen).call(document);
            } else if (box.requestFullscreen) {
                box.requestFullscreen().catch(() => { /* ignorar */ });
            } else if (box.webkitRequestFullscreen) {
                box.webkitRequestFullscreen();
            } else if (vid.webkitEnterFullscreen) {
                vid.webkitEnterFullscreen(); // iPhone
            }
        }
        function fsUI() {
            const on = fsEl() === box;
            vFullIcon.setAttribute('href', on ? '#i-exitfull' : '#i-full');
            vFull.setAttribute('aria-label', on ? 'Sair da tela cheia' : 'Tela cheia');
            vFull.title = on ? 'Sair da tela cheia' : 'Tela cheia';
        }
        vFull.addEventListener('click', toggleFull);
        vid.addEventListener('dblclick', toggleFull);
        document.addEventListener('fullscreenchange', fsUI);
        document.addEventListener('webkitfullscreenchange', fsUI);

        // atalhos de teclado
        box.addEventListener('keydown', (e) => {
            if (e.target.closest('input, button')) return;
            const k = e.key.toLowerCase();
            if (k === ' ' || k === 'k') { e.preventDefault(); toggle(); }
            else if (e.key === 'ArrowRight') { e.preventDefault(); vid.currentTime = Math.min(vid.duration || 0, vid.currentTime + 5); }
            else if (e.key === 'ArrowLeft') { e.preventDefault(); vid.currentTime = Math.max(0, vid.currentTime - 5); }
            else if (k === 'f') toggleFull();
            else if (k === 'm') $('vMute').click();
        });

        // sem o arquivo: entra o vídeo original do YouTube no mesmo quadro
        onMediaFail(vid, () => {
            console.warn('video.mp4 não carregou (confira o nome e a pasta). Usando o YouTube no lugar.');
            const src = box.dataset.youtube;
            if (!src) return;
            box.innerHTML = '';
            box.classList.add('yt');
            box.classList.remove('started', 'playing');
            box.removeAttribute('style');
            box.removeAttribute('tabindex');
            const f = document.createElement('iframe');
            f.src = src;
            f.title = 'Nosso vídeo especial';
            f.loading = 'lazy';
            f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
            f.referrerPolicy = 'strict-origin-when-cross-origin';
            f.allowFullscreen = true;
            box.appendChild(f);
            if (location.protocol === 'file:') {
                const note = $('fileNote');
                if (note) note.hidden = false;
            }
        });
    })();

    /* ---------- 8. Efeito de digitação e cartinha ---------- */
    let skipTyping = false;

    // Escreve o texto do elemento letra por letra (ou de uma vez, se o movimento estiver reduzido).
    function typeInto(el, speed) {
        return new Promise((resolve) => {
            const full = el.dataset.full || el.textContent.replace(/\s+/g, ' ').trim();
            el.dataset.full = full;
            if (reduceMotion) { el.textContent = full; el.style.visibility = ''; resolve(); return; }
            if (!el.style.minHeight) el.style.minHeight = el.offsetHeight + 'px'; // reserva o espaço
            el.textContent = '';
            el.style.visibility = 'visible';
            el.classList.add('typing');
            let i = 0;
            (function step() {
                if (skipTyping) i = full.length; else i++;
                el.textContent = full.slice(0, i);
                if (i < full.length) {
                    const ch = full.charAt(i - 1);
                    setTimeout(step, speed + (/[.,!?]/.test(ch) ? 220 : 0));
                } else {
                    el.classList.remove('typing');
                    el.style.minHeight = '';
                    resolve();
                }
            })();
        });
    }

    const letter = $('letter');
    const envBtn = $('envelopeBtn');
    const paper = $('letterPaper');
    let letterTyped = false;

    envBtn.addEventListener('click', async () => {
        const open = !letter.classList.contains('open');
        letter.classList.toggle('open', open);
        envBtn.setAttribute('aria-expanded', String(open));
        $('envHint').textContent = open ? 'Toque para fechar' : 'Toque para abrir';

        if (open && !letterTyped) {
            letterTyped = true;
            skipTyping = false;
            const lines = Array.from(paper.querySelectorAll('.type'));
            // mede e reserva a altura de cada parágrafo antes de apagar o texto
            lines.forEach((p) => {
                p.dataset.full = p.textContent.replace(/\s+/g, ' ').trim();
                p.style.minHeight = p.offsetHeight + 'px';
                if (!reduceMotion) p.textContent = '';
            });
            if (!reduceMotion) await sleep(800);
            for (const p of lines) {
                await typeInto(p, 26);
                if (!reduceMotion && !skipTyping) await sleep(350);
            }
            skipTyping = false; // não afeta a digitação da mensagem final
        }
    });
    // clicar na folha completa o texto na hora
    paper.addEventListener('click', () => { skipTyping = true; });

    /* ---------- 9. Compartilhar: copiar, enviar e QR Code ---------- */
    const urlInput = $('shareUrl');
    const qrCanvas = $('qrCanvas');
    const qrEmpty = $('qrEmpty');
    const shareMsg = $('shareMsg');
    const copyBtn = $('copyLink');
    const shareBtn = $('shareBtn');
    const dlBtn = $('downloadQr');
    let currentQR = null;

    function paintQR(qr, canvas, targetPx) {
        const quiet = 4;
        const total = qr.size + quiet * 2;
        const scale = Math.max(1, Math.floor(targetPx / total));
        canvas.width = canvas.height = scale * total;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#3a1022';
        for (let y = 0; y < qr.size; y++) {
            for (let x = 0; x < qr.size; x++) {
                if (qr.modules[y][x]) ctx.fillRect((x + quiet) * scale, (y + quiet) * scale, scale, scale);
            }
        }
    }

    function renderQR() {
        const url = urlInput.value.trim();
        currentQR = null;
        shareMsg.textContent = '';
        if (/^https?:\/\/\S+$/i.test(url) && typeof window.makeQR === 'function') {
            try {
                currentQR = window.makeQR(url);
                paintQR(currentQR, qrCanvas, 280);
            } catch (err) {
                shareMsg.textContent = 'Esse endereço é longo demais para o QR Code (máximo de 213 caracteres).';
            }
        } else if (url) {
            shareMsg.textContent = 'Use o endereço completo, começando com https://';
        }
        const ok = !!currentQR;
        qrCanvas.hidden = !ok;
        qrEmpty.hidden = ok;
        copyBtn.disabled = dlBtn.disabled = shareBtn.disabled = !ok;
    }

    function hostedUrl() {
        return /^https?:$/.test(location.protocol) ? location.origin + location.pathname + location.search : '';
    }

    let savedUrl = '';
    try { savedUrl = localStorage.getItem('shareUrl') || ''; } catch (e) { /* ignorar */ }
    urlInput.value = hostedUrl() || savedUrl;
    urlInput.addEventListener('input', () => {
        try { localStorage.setItem('shareUrl', urlInput.value.trim()); } catch (e) { /* ignorar */ }
        renderQR();
    });
    renderQR();

    copyBtn.addEventListener('click', async () => {
        const url = urlInput.value.trim();
        try {
            await navigator.clipboard.writeText(url);
        } catch (e) {
            urlInput.select();
            document.execCommand('copy');
        }
        shareMsg.textContent = 'Link copiado!';
    });

    if (navigator.share) {
        shareBtn.hidden = false;
        shareBtn.addEventListener('click', () => {
            navigator.share({ title: document.title, text: 'Nossa história de amor', url: urlInput.value.trim() })
                .catch(() => { /* pessoa cancelou */ });
        });
    }

    dlBtn.addEventListener('click', () => {
        if (!currentQR) return;
        const big = document.createElement('canvas');
        paintQR(currentQR, big, 1000);
        big.toBlob((blob) => {
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = 'qrcode-nossa-historia.png';
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(a.href), 1000);
        }, 'image/png');
    });

    /* ---------- 9b. Festa do dia do aniversário ---------- */
    // Confete + corações subindo + mensagem especial. Abre sozinha em 27/12 (uma vez por visita).
    const partyEl = $('party');
    const partyCanvas = $('confetti');
    const partyClose = $('partyClose');
    let confettiRun = 0;

    function runConfetti(ms) {
        if (reduceMotion || !partyCanvas) return;
        const run = ++confettiRun;                    // uma nova festa cancela a anterior
        const ctx = partyCanvas.getContext('2d');
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const colors = ['#e0587c', '#b02f5a', '#ffd9e1', '#c9a36c', '#ffffff', '#ff9db6'];
        const small = window.innerWidth < 600;
        const parts = [];

        function fit() {
            partyCanvas.width = Math.round(window.innerWidth * dpr);
            partyCanvas.height = Math.round(window.innerHeight * dpr);
        }
        fit();
        window.addEventListener('resize', fit);

        function add(x, y, vx, vy) {
            parts.push({
                x: x, y: y, vx: vx, vy: vy,
                w: 6 + Math.random() * 7, h: 4 + Math.random() * 6,
                rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 10,
                sway: Math.random() * 6.28,
                heart: Math.random() < 0.18,
                c: colors[Math.floor(Math.random() * colors.length)]
            });
        }
        // canhões de confete saindo dos dois cantos de baixo
        function cannons() {
            const n = small ? 36 : 70;
            for (let i = 0; i < n; i++) {
                const fromLeft = i % 2 === 0;
                const ang = (55 + Math.random() * 25) * Math.PI / 180;
                const speed = (small ? 650 : 800) + Math.random() * 550;
                add(fromLeft ? 0 : window.innerWidth, window.innerHeight,
                    (fromLeft ? 1 : -1) * Math.cos(ang) * speed, -Math.sin(ang) * speed);
            }
        }
        cannons();
        setTimeout(cannons, 900);

        const start = performance.now();
        let last = start;
        let carry = 0;
        function frame(now) {
            if (run !== confettiRun) return;
            const dt = Math.min((now - last) / 1000, 0.05);
            last = now;
            const W = window.innerWidth, H = window.innerHeight;

            // chuva de confete durante a festa
            if (now - start < ms) {
                carry += dt * (small ? 28 : 55);
                while (carry >= 1) { carry--; add(Math.random() * W, -12, (Math.random() - 0.5) * 60, 80 + Math.random() * 200); }
            }

            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, W, H);
            for (let i = parts.length - 1; i >= 0; i--) {
                const p = parts[i];
                p.vy = Math.min(p.vy + 900 * dt, 340);          // gravidade, com velocidade máxima de queda
                p.vx *= 1 - 1.3 * dt;                            // resistência do ar
                p.sway += 4 * dt;
                p.x += (p.vx + Math.sin(p.sway) * 36) * dt;
                p.y += p.vy * dt;
                p.rot += p.vr * dt;
                if (p.y > H + 30) { parts.splice(i, 1); continue; }
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rot);
                ctx.fillStyle = p.c;
                if (p.heart) {
                    ctx.font = Math.round(p.w * 2) + 'px sans-serif';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText('\u2665', 0, 0);
                } else {
                    ctx.scale(1, Math.cos(p.sway));              // efeito de papel girando
                    ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
                }
                ctx.restore();
            }

            if (now - start < ms || parts.length) {
                requestAnimationFrame(frame);
            } else {
                ctx.setTransform(1, 0, 0, 1, 0, 0);
                ctx.clearRect(0, 0, partyCanvas.width, partyCanvas.height);
                window.removeEventListener('resize', fit);
            }
        }
        requestAnimationFrame(frame);
    }

    function riseHearts() {
        if (reduceMotion) return;
        const colors = ['#e0587c', '#ff9db6', '#ffd9e1', '#c9a36c', '#ffffff'];
        const count = window.innerWidth < 600 ? 16 : 30;
        for (let i = 0; i < count; i++) {
            const h = document.createElement('span');
            const dur = 5 + Math.random() * 4;
            const delay = Math.random() * 3.5;
            h.className = 'party-heart';
            h.textContent = '\u2665';
            h.setAttribute('aria-hidden', 'true');
            h.style.left = (Math.random() * 100).toFixed(1) + '%';
            h.style.color = colors[Math.floor(Math.random() * colors.length)];
            h.style.setProperty('--size', Math.round(18 + Math.random() * 30) + 'px');
            h.style.setProperty('--dur', dur.toFixed(1) + 's');
            h.style.setProperty('--delay', delay.toFixed(1) + 's');
            h.style.setProperty('--drift', Math.round(Math.random() * 120 - 60) + 'px');
            document.body.appendChild(h);
            setTimeout(() => h.remove(), (dur + delay) * 1000 + 300);
        }
    }

    function openParty() {
        if (!partyEl) return;
        const years = Math.max(timeTogether(new Date()).years, 1);
        $('partyYears').textContent = years + (years === 1 ? ' ano juntos' : ' anos juntos');
        partyEl.hidden = false;
        document.body.classList.add('party-open');
        partyClose.focus({ preventScroll: true });
        runConfetti(7000);
        riseHearts();
    }

    function closeParty() {
        partyEl.hidden = true;
        document.body.classList.remove('party-open');
    }

    if (partyEl) {
        partyClose.addEventListener('click', closeParty);
        document.addEventListener('keydown', (e) => {
            if (partyEl.hidden) return;
            if (e.key === 'Escape') closeParty();
            else if (e.key === 'Tab') { e.preventDefault(); partyClose.focus(); }
        });
        $('partyAgain').addEventListener('click', openParty);
    }

    // Chamada quando a página começa (depois da tela de abertura): abre a festa no dia do aniversário.
    function maybeParty() {
        if (!partyEl || !(FORCE_PARTY || isAnniversaryDay(new Date()))) return;
        let seen = false;
        try { seen = sessionStorage.getItem('partySeen') === '1'; } catch (e) { /* ignorar */ }
        if (seen && !FORCE_PARTY) return;
        try { sessionStorage.setItem('partySeen', '1'); } catch (e) { /* ignorar */ }
        setTimeout(openParty, reduceMotion ? 0 : 600);
    }

    /* ---------- 10. Animações de entrada e tela de abertura ---------- */
    let started = false;

    // Só começa depois que a tela de abertura sair, para a pessoa ver as animações.
    function startPage() {
        if (started) return;
        started = true;

        const revealEls = document.querySelectorAll('.reveal');
        if ('IntersectionObserver' in window && !reduceMotion) {
            const io = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        io.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
            revealEls.forEach((el) => io.observe(el));
        } else {
            revealEls.forEach((el) => el.classList.add('is-visible'));
        }

        // Mensagem final escrita na tela quando aparece
        const finale = document.querySelector('[data-typewriter]');
        if (finale && !reduceMotion && 'IntersectionObserver' in window) {
            const target = finale.querySelector('strong') || finale;
            target.dataset.full = target.textContent.replace(/\s+/g, ' ').trim();
            target.style.minHeight = target.offsetHeight + 'px';
            target.style.visibility = 'hidden';
            const fio = new IntersectionObserver((entries) => {
                if (entries[0].isIntersecting) {
                    fio.disconnect();
                    sleep(600).then(() => typeInto(target, 38));
                }
            }, { threshold: 0.6 });
            fio.observe(finale);
        }

        maybeParty();
    }

    function normalize(s) {
        return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
    }

    function acceptedAnswers() {
        if (GATE.answers.length) return GATE.answers.map(normalize);
        const d = START_DATE.getDate(), m = START_DATE.getMonth() + 1, y = String(START_DATE.getFullYear());
        return [pad(d) + pad(m) + y, pad(d) + pad(m) + y.slice(2), d + '' + m + y];
    }

    function burst() {
        if (reduceMotion) return;
        for (let i = 0; i < 24; i++) {
            const h = document.createElement('span');
            h.className = 'burst-heart';
            h.textContent = '♥';
            const angle = Math.random() * Math.PI * 2;
            const dist = 120 + Math.random() * 260;
            h.style.setProperty('--tx', Math.round(Math.cos(angle) * dist) + 'px');
            h.style.setProperty('--ty', Math.round(Math.sin(angle) * dist) + 'px');
            h.style.setProperty('--rot', Math.round(Math.random() * 90 - 45) + 'deg');
            h.style.setProperty('--size', Math.round(16 + Math.random() * 22) + 'px');
            document.body.appendChild(h);
            setTimeout(() => h.remove(), 1700);
        }
    }

    const gate = $('gate');

    function unlock(celebrate) {
        try { sessionStorage.setItem('unlocked', '1'); } catch (e) { /* ignorar */ }
        if (celebrate) burst();
        gate.classList.add('leaving');
        setTimeout(() => {
            gate.remove();
            document.body.classList.remove('gate-open');
            root.classList.add('unlocked');
            window.scrollTo(0, 0);
            startPage();
        }, reduceMotion ? 0 : 950);
    }

    if (!gate || !GATE.enabled || root.classList.contains('unlocked')) {
        if (gate) gate.remove();
        startPage();
    } else {
        document.body.classList.add('gate-open');
        const form = $('gateForm');
        const input = $('gateInput');
        const msg = $('gateMsg');
        const skip = $('gateSkip');
        const card = gate.querySelector('.gate-card');
        const dateMode = GATE.answers.length === 0;
        let attempts = 0;

        $('gateQuestion').textContent = GATE.question;

        if (dateMode) {
            // máscara dd/mm/aaaa enquanto digita
            input.addEventListener('input', () => {
                const digits = input.value.replace(/\D/g, '').slice(0, 8);
                let out = digits;
                if (digits.length > 4) out = digits.slice(0, 2) + '/' + digits.slice(2, 4) + '/' + digits.slice(4);
                else if (digits.length > 2) out = digits.slice(0, 2) + '/' + digits.slice(2);
                input.value = out;
            });
        } else {
            input.type = 'text';
            input.setAttribute('inputmode', 'text');
            input.maxLength = 60;
            input.placeholder = 'Sua resposta';
            input.style.letterSpacing = 'normal';
        }

        if (window.matchMedia('(pointer: fine)').matches) input.focus({ preventScroll: true });

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            if (acceptedAnswers().indexOf(normalize(input.value)) !== -1) {
                msg.textContent = 'Bem-vinda à nossa história ♥';
                input.disabled = true;
                unlock(true);
                return;
            }
            attempts++;
            msg.textContent = attempts >= GATE.hintAfter ? GATE.hint : 'Hmm, não é essa… tente de novo ♥';
            card.classList.remove('shake');
            void card.offsetWidth;
            card.classList.add('shake');
            if (GATE.skipAfter > 0 && attempts >= GATE.skipAfter) skip.hidden = false;
            input.select();
        });

        skip.addEventListener('click', () => unlock(false));
    }

    /* ---------- 11. Vídeos ---------- */
    // O aviso sobre abrir o site direto do arquivo só aparece quando o vídeo local falha
    // e o YouTube entra no lugar (veja o final da seção 7b).
})();
