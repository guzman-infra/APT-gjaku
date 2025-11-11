import { fichaGjaku } from "./datos.js";

const estado = {
    escenaVigente: "presentacion",
    energiaActual: 0,
    energiaDestino: 0,
    audioActivo: false,
    motorAudio: undefined,
    volumenMaster: 0.6,
    preferenciasSensoriales: {
        movimientoReducido: false,
        transparenciaReducida: false
    }
};

const nodos = {
    relato: document.querySelector("#relato-intro"),
    leyenda: document.querySelector("#retrato-leyenda"),
    ficha: document.querySelector("#ficha-detallada"),
    eventos: document.querySelector("#linea-tiempo"),
    botonesEscena: Array.from(document.querySelectorAll(".boton-escena")),
    botonAudio: document.querySelector(".boton-audio"),
    panelAudio: document.querySelector(".panel-audio"),
    controlVolumen: document.querySelector("#control-volumen"),
    indicadorVolumen: document.querySelector("[data-volumen-actual]"),
    registroEnergia: document.querySelector("#registro-energia"),
    registroEstado: document.querySelector("#registro-estado"),
    plantillaHabilidad: document.querySelector("#plantilla-habilidad"),
    plantillaEvento: document.querySelector("#plantilla-evento")
};

class MotorAudio {
    constructor(preferencias) {
        this.preferencias = preferencias;
        this.contexto = undefined;
        this.master = undefined;
        this.ambiente = undefined;
        this.efectos = undefined;
        this.compresor = undefined;
        this.retardo = undefined;
        this.feedback = undefined;
        this.reverberacion = undefined;
        this.mezclaSeca = undefined;
        this.mezclaHumeda = undefined;
        this.capaGrave = undefined;
        this.capaPad = undefined;
        this.capaMarea = undefined;
        this.capaSusurro = undefined;
        this.gananciaRuido = undefined;
        this.ruido = undefined;
        this.automatizacion = undefined;
        this.destellos = undefined;
        this.volumen = preferencias.transparenciaReducida ? 0.42 : 0.6;
    }
    establecerVolumen(valor) {
        this.volumen = Math.min(Math.max(valor, 0), 1);
        if (!this.contexto || !this.master)
            return;
        this.master.gain.cancelScheduledValues(this.contexto.currentTime);
        this.master.gain.setTargetAtTime(this.volumen, this.contexto.currentTime, 0.18);
    }
    async alternarAmbiente() {
        this.inicializarContexto();
        if (!this.contexto)
            return false;
        if (this.contexto.state === "running") {
            await this.contexto.suspend();
            if (this.automatizacion) {
                window.clearInterval(this.automatizacion);
                this.automatizacion = undefined;
            }
            if (this.destellos) {
                window.clearInterval(this.destellos);
                this.destellos = undefined;
            }
            return false;
        }
        await this.contexto.resume();
        this.iniciarAutomatizacion();
        return true;
    }
    emitirTransicion(tipo) {
        if (!this.contexto || this.contexto.state !== "running")
            return;
        const tiempo = this.contexto.currentTime;
        const intensidad = this.preferencias.transparenciaReducida ? 0.12 : 0.24;
        const configuraciones = {
            escena: { frecuencia: 210, duracion: this.preferencias.movimientoReducido ? 0.45 : 0.78, variacion: 0.78 },
            evento: { frecuencia: 320, duracion: this.preferencias.movimientoReducido ? 0.32 : 0.56, variacion: 1.36 }
        };
        const { frecuencia, duracion, variacion } = configuraciones[tipo];
        const oscilador = this.contexto.createOscillator();
        oscilador.type = tipo === "evento" ? "sine" : "triangle";
        const ganancia = this.contexto.createGain();
        ganancia.gain.setValueAtTime(0.0001, tiempo);
        ganancia.gain.exponentialRampToValueAtTime(intensidad, tiempo + 0.06);
        ganancia.gain.setTargetAtTime(0.0001, tiempo + duracion, 0.36);
        oscilador.frequency.setValueAtTime(frecuencia, tiempo);
        oscilador.frequency.linearRampToValueAtTime(frecuencia * variacion, tiempo + duracion);
        oscilador.connect(ganancia).connect(this.efectos ?? this.master ?? this.contexto.destination);
        oscilador.start();
        oscilador.stop(tiempo + duracion + 0.4);
        this.agitarRuido(duracion);
    }
    inicializarContexto() {
        if (this.contexto)
            return;
        this.contexto = new AudioContext();
        this.master = this.contexto.createGain();
        this.master.gain.value = this.volumen;
        this.compresor = this.contexto.createDynamicsCompressor();
        this.compresor.threshold.setValueAtTime(-28, this.contexto.currentTime);
        this.compresor.knee.setValueAtTime(24, this.contexto.currentTime);
        this.compresor.ratio.setValueAtTime(4, this.contexto.currentTime);
        this.compresor.attack.setValueAtTime(0.08, this.contexto.currentTime);
        this.compresor.release.setValueAtTime(0.8, this.contexto.currentTime);
        this.master.connect(this.compresor);
        this.compresor.connect(this.contexto.destination);
        this.ambiente = this.contexto.createGain();
        this.ambiente.gain.value = this.preferencias.transparenciaReducida ? 0.56 : 0.84;
        this.reverberacion = this.contexto.createConvolver();
        this.reverberacion.normalize = false;
        this.reverberacion.buffer = this.fabricarImpulsoOscuro();
        this.retardo = this.contexto.createDelay(2.8);
        this.retardo.delayTime.setValueAtTime(this.preferencias.movimientoReducido ? 0.6 : 0.92, this.contexto.currentTime);
        this.feedback = this.contexto.createGain();
        this.feedback.gain.value = this.preferencias.transparenciaReducida ? 0.22 : 0.34;
        this.retardo.connect(this.feedback).connect(this.retardo);
        this.mezclaSeca = this.contexto.createGain();
        this.mezclaSeca.gain.value = this.preferencias.transparenciaReducida ? 0.58 : 0.72;
        this.mezclaHumeda = this.contexto.createGain();
        this.mezclaHumeda.gain.value = this.preferencias.transparenciaReducida ? 0.42 : 0.68;
        this.ambiente.connect(this.mezclaSeca);
        this.ambiente.connect(this.retardo);
        this.ambiente.connect(this.reverberacion);
        this.retardo.connect(this.mezclaHumeda);
        this.reverberacion.connect(this.mezclaHumeda);
        this.mezclaSeca.connect(this.master);
        this.mezclaHumeda.connect(this.master);
        this.efectos = this.contexto.createGain();
        this.efectos.gain.value = this.preferencias.transparenciaReducida ? 0.14 : 0.28;
        this.efectos.connect(this.master);
        this.efectos.connect(this.reverberacion);
        this.construirCapasAmbientales();
    }
    construirCapasAmbientales() {
        this.crearCapaGrave();
        this.crearCapaPadSombrio();
        this.crearCapaMarea();
        this.crearCapaSusurro();
    }
    crearCapaGrave() {
        if (!this.contexto || !this.ambiente)
            return;
        const sub = this.contexto.createOscillator();
        sub.type = "sine";
        const base = 32;
        sub.frequency.setValueAtTime(base, this.contexto.currentTime);
        const ganancia = this.contexto.createGain();
        ganancia.gain.value = this.preferencias.transparenciaReducida ? 0.16 : 0.24;
        sub.connect(ganancia).connect(this.ambiente);
        sub.start();
        this.capaGrave = { oscilador: sub, ganancia, base };
    }
    crearCapaPadSombrio() {
        if (!this.contexto || !this.ambiente)
            return;
        const frecuenciaBase = 48;
        const sierra = this.contexto.createOscillator();
        sierra.type = "sawtooth";
        sierra.frequency.setValueAtTime(frecuenciaBase, this.contexto.currentTime);
        sierra.detune.setValueAtTime(-9, this.contexto.currentTime);
        const triangulo = this.contexto.createOscillator();
        triangulo.type = "triangle";
        triangulo.frequency.setValueAtTime(frecuenciaBase, this.contexto.currentTime);
        triangulo.detune.setValueAtTime(11, this.contexto.currentTime);
        const filtro = this.contexto.createBiquadFilter();
        filtro.type = "bandpass";
        filtro.frequency.value = this.preferencias.transparenciaReducida ? 280 : 360;
        filtro.Q.value = 0.9;
        const ganancia = this.contexto.createGain();
        ganancia.gain.value = this.preferencias.transparenciaReducida ? 0.08 : 0.14;
        sierra.connect(filtro);
        triangulo.connect(filtro);
        filtro.connect(ganancia).connect(this.ambiente);
        const lfo = this.contexto.createOscillator();
        lfo.type = "sine";
        lfo.frequency.setValueAtTime(this.preferencias.movimientoReducido ? 0.05 : 0.12, this.contexto.currentTime);
        const lfoGanancia = this.contexto.createGain();
        lfoGanancia.gain.value = this.preferencias.transparenciaReducida ? 0.05 : 0.1;
        lfo.connect(lfoGanancia).connect(ganancia.gain);
        sierra.start();
        triangulo.start();
        lfo.start();
        this.capaPad = { osciladores: [sierra, triangulo], ganancia, filtro, lfo };
    }
    crearCapaMarea() {
        if (!this.contexto || !this.ambiente)
            return;
        const fuente = this.contexto.createBufferSource();
        fuente.buffer = this.fabricarRuido("marron");
        fuente.loop = true;
        const filtro = this.contexto.createBiquadFilter();
        filtro.type = "lowshelf";
        filtro.frequency.value = 110;
        filtro.gain.value = 6;
        const ganancia = this.contexto.createGain();
        ganancia.gain.value = this.preferencias.transparenciaReducida ? 0.05 : 0.12;
        fuente.connect(filtro).connect(ganancia).connect(this.ambiente);
        fuente.start();
        this.capaMarea = { fuente, ganancia, filtro };
        this.gananciaRuido = ganancia;
        this.ruido = fuente;
    }
    crearCapaSusurro() {
        if (!this.contexto || !this.ambiente)
            return;
        const fuente = this.contexto.createBufferSource();
        fuente.buffer = this.fabricarRuido("rosa");
        fuente.loop = true;
        const filtro = this.contexto.createBiquadFilter();
        filtro.type = "highpass";
        filtro.frequency.value = 1400;
        filtro.Q.value = 0.6;
        const ganancia = this.contexto.createGain();
        ganancia.gain.value = this.preferencias.transparenciaReducida ? 0.01 : 0.035;
        fuente.connect(filtro).connect(ganancia).connect(this.ambiente);
        fuente.start();
        this.capaSusurro = { fuente, ganancia, filtro };
    }
    iniciarAutomatizacion() {
        if (!this.contexto)
            return;
        if (this.automatizacion)
            window.clearInterval(this.automatizacion);
        const intervalo = this.preferencias.movimientoReducido ? 8200 : 5200;
        this.automatizacion = window.setInterval(() => {
            if (!this.contexto)
                return;
            const tiempo = this.contexto.currentTime;
            if (this.capaGrave) {
                const variacionFreq = this.preferencias.transparenciaReducida ? 4 : 8;
                const destino = Math.max(22, this.capaGrave.base + (Math.random() - 0.5) * variacionFreq);
                this.capaGrave.oscilador.frequency.cancelScheduledValues(tiempo);
                this.capaGrave.oscilador.frequency.linearRampToValueAtTime(destino, tiempo + 6);
                const baseGanancia = this.preferencias.transparenciaReducida ? 0.14 : 0.24;
                const variacionGanancia = (Math.random() - 0.5) * 0.06;
                this.capaGrave.ganancia.gain.setTargetAtTime(Math.max(0.08, baseGanancia + variacionGanancia), tiempo, 3.6);
            }
            if (this.capaPad) {
                const destinoFiltro = this.preferencias.transparenciaReducida ? 240 : 360;
                const ajuste = (Math.random() - 0.5) * 160;
                this.capaPad.filtro.frequency.cancelScheduledValues(tiempo);
                this.capaPad.filtro.frequency.setTargetAtTime(Math.max(160, destinoFiltro + ajuste), tiempo, 2.8);
                const nivelBase = this.preferencias.transparenciaReducida ? 0.07 : 0.13;
                const variacion = (Math.random() - 0.5) * 0.05;
                this.capaPad.ganancia.gain.setTargetAtTime(Math.max(0.04, nivelBase + variacion), tiempo, 2.4);
            }
            if (this.capaSusurro) {
                const objetivo = 1200 + Math.random() * 900;
                this.capaSusurro.filtro.frequency.setTargetAtTime(objetivo, tiempo, 1.8);
                const nivelSusurro = this.preferencias.transparenciaReducida ? 0.01 : 0.03;
                const variacionSusurro = (Math.random() - 0.5) * 0.01;
                this.capaSusurro.ganancia.gain.setTargetAtTime(Math.max(0.004, nivelSusurro + variacionSusurro), tiempo, 2.2);
            }
            if (this.gananciaRuido) {
                const baseRuido = this.preferencias.transparenciaReducida ? 0.045 : 0.1;
                const variacionRuido = (Math.random() - 0.5) * (this.preferencias.transparenciaReducida ? 0.02 : 0.05);
                this.gananciaRuido.gain.cancelScheduledValues(tiempo);
                this.gananciaRuido.gain.setTargetAtTime(Math.max(0.02, baseRuido + variacionRuido), tiempo, 3.4);
            }
        }, intervalo);
        if (!this.preferencias.movimientoReducido) {
            this.programarDestellos();
        }
    }
    programarDestellos() {
        if (!this.contexto)
            return;
        if (this.destellos)
            window.clearInterval(this.destellos);
        const base = this.preferencias.movimientoReducido ? 11000 : 7600;
        this.destellos = window.setInterval(() => this.crearDestello(), base + Math.random() * 3200);
    }
    crearDestello() {
        if (!this.contexto)
            return;
        const tiempo = this.contexto.currentTime;
        const impulso = this.contexto.createOscillator();
        impulso.type = "sawtooth";
        const inicio = 140 + Math.random() * 220;
        impulso.frequency.setValueAtTime(inicio, tiempo);
        impulso.frequency.exponentialRampToValueAtTime(inicio / (1.6 + Math.random() * 0.8), tiempo + 1.5);
        const envolvente = this.contexto.createGain();
        envolvente.gain.setValueAtTime(0.0001, tiempo);
        const pico = this.preferencias.transparenciaReducida ? 0.08 : 0.18;
        envolvente.gain.exponentialRampToValueAtTime(pico, tiempo + 0.08);
        envolvente.gain.setTargetAtTime(0.0001, tiempo + 1.6, 0.42);
        impulso.connect(envolvente).connect(this.efectos ?? this.master ?? this.contexto.destination);
        impulso.start();
        impulso.stop(tiempo + 2.1);
        this.agitarRuido(1.6);
    }
    agitarRuido(duracion) {
        if (!this.contexto || !this.gananciaRuido)
            return;
        const tiempo = this.contexto.currentTime;
        const pico = this.preferencias.transparenciaReducida ? 0.065 : 0.16;
        this.gananciaRuido.gain.cancelScheduledValues(tiempo);
        this.gananciaRuido.gain.setValueAtTime(pico, tiempo);
        this.gananciaRuido.gain.exponentialRampToValueAtTime(this.preferencias.transparenciaReducida ? 0.04 : 0.09, tiempo + duracion);
    }
    fabricarRuido(tipo = "rosa") {
        if (!this.contexto) {
            throw new Error("El contexto de audio no está inicializado.");
        }
        const duracion = 4;
        const buffer = this.contexto.createBuffer(1, this.contexto.sampleRate * duracion, this.contexto.sampleRate);
        const datos = buffer.getChannelData(0);
        if (tipo === "marron") {
            let ultimo = 0;
            for (let i = 0; i < datos.length; i++) {
                const blanco = Math.random() * 2 - 1;
                ultimo = (ultimo + 0.02 * blanco) / 1.02;
                datos[i] = ultimo * 3.5;
            }
        }
        else if (tipo === "rosa") {
            let b0 = 0;
            let b1 = 0;
            let b2 = 0;
            let b3 = 0;
            let b4 = 0;
            let b5 = 0;
            let b6 = 0;
            for (let i = 0; i < datos.length; i++) {
                const blanco = Math.random() * 2 - 1;
                b0 = 0.99886 * b0 + blanco * 0.0555179;
                b1 = 0.99332 * b1 + blanco * 0.0750759;
                b2 = 0.96900 * b2 + blanco * 0.1538520;
                b3 = 0.86650 * b3 + blanco * 0.3104856;
                b4 = 0.55000 * b4 + blanco * 0.5329522;
                b5 = -0.7616 * b5 - blanco * 0.0168980;
                const rosa = b0 + b1 + b2 + b3 + b4 + b5 + b6 + blanco * 0.5362;
                b6 = blanco * 0.115926;
                datos[i] = rosa * 0.11;
            }
        }
        else {
            for (let i = 0; i < datos.length; i++) {
                datos[i] = (Math.random() * 2 - 1) * 0.5;
            }
        }
        return buffer;
    }
    fabricarImpulsoOscuro() {
        if (!this.contexto) {
            throw new Error("El contexto de audio no está inicializado.");
        }
        const duracion = 3.6;
        const longitud = this.contexto.sampleRate * duracion;
        const buffer = this.contexto.createBuffer(2, longitud, this.contexto.sampleRate);
        for (let canal = 0; canal < buffer.numberOfChannels; canal++) {
            const datos = buffer.getChannelData(canal);
            for (let i = 0; i < longitud; i++) {
                const fraccion = i / longitud;
                const decaimiento = Math.pow(1 - fraccion, 2.8);
                const ruido = Math.random() * 2 - 1;
                datos[i] = ruido * decaimiento * (canal === 0 ? 0.7 : 0.9);
            }
        }
        return buffer;
    }
}
document.addEventListener("DOMContentLoaded", () => {
    estado.preferenciasSensoriales = detectarPreferenciasSensoriales();
    prepararPresentacion();
    construirFicha();
    construirCronologia();
    prepararEscenas();
    activarObservadores();
    activarParallax();
    interpretarEnergia();
    prepararAudioAmbiental();
    document.body.classList.add("parallax-activo");
});

function prepararPresentacion() {
    if (!nodos.relato || !nodos.leyenda) return;
    nodos.relato.innerHTML = "";
    const segmentos = fichaGjaku.introduccion.split(". ").filter(Boolean);
    for (const frase of segmentos) {
        const p = document.createElement("p");
        p.textContent = frase.trim();
        p.style.animationDelay = `${Math.random() * 0.8}s`;
        p.className = "entrada-espectral";
        nodos.relato.appendChild(p);
    }
    nodos.leyenda.textContent = fichaGjaku.leyenda;
}

function construirFicha() {
    const { ficha, plantillaHabilidad } = nodos;
    if (!ficha || !plantillaHabilidad) return;

    ficha.innerHTML = "";

    const cabecera = document.createElement("header");
    const titulo = document.createElement("h2");
    titulo.textContent = fichaGjaku.denominacion;
    const subtitulo = document.createElement("p");
    subtitulo.textContent = `${fichaGjaku.clasificacion} · ${fichaGjaku.alias.join(" | ")}`;
    subtitulo.className = "subtitulo";

    cabecera.append(titulo, subtitulo);

    const detalle = document.createElement("section");
    detalle.className = "detalle-metrica";

    Object.entries(fichaGjaku.metrica).forEach(([clave, valor]) => {
        const bloque = document.createElement("div");
        bloque.className = "metrinca-bloque";
        const etiqueta = document.createElement("span");
        etiqueta.className = "etiqueta";
        etiqueta.textContent = clave.replace(/([A-Z])/g, " $1").toUpperCase();
        const dato = document.createElement("span");
        dato.className = "dato";
        dato.textContent = valor;
        bloque.dataset.clave = clave;
        bloque.append(etiqueta, dato);
        detalle.appendChild(bloque);
    });

    const percepcion = document.createElement("section");
    percepcion.className = "percepcion";
    percepcion.innerHTML = `
        <h3>Percepción y Resonancias</h3>
        <ul class="lista-rasgos">
            ${fichaGjaku.percepcion.rasgos.map(r => `<li data-rasgo="${r.toLowerCase()}">${r}</li>`).join("")}
        </ul>
        <div class="bloques-percepcion">
            <article>
                <strong>Resonancias gatillo</strong>
                <p>${fichaGjaku.percepcion.resonancias.join("<br/>")}</p>
            </article>
            <article>
                <strong>Protocolos de Guardianes</strong>
                <p>${fichaGjaku.percepcion.guardianes}</p>
            </article>
            <article>
                <strong>Peligrosidad</strong>
                <p>${fichaGjaku.percepcion.peligrosidad}</p>
            </article>
        </div>
    `;

    const habilidadesContainer = document.createElement("section");
    habilidadesContainer.className = "poderes";
    habilidadesContainer.innerHTML = `<h3>Habilidades desplegadas</h3>`;
    const lista = document.createElement("div");
    lista.className = "rejilla-habilidades";

    for (const habilidad of fichaGjaku.habilidades) {
        const instancia = plantillaHabilidad.content.cloneNode(true);
        const modulo = instancia.querySelector(".modulo-habilidad");
        const nombre = instancia.querySelector(".habilidad-nombre");
        const riesgo = instancia.querySelector(".habilidad-riesgo");
        const descripcion = instancia.querySelector(".habilidad-descripcion");
        if (!modulo || !nombre || !riesgo || !descripcion) continue;
        modulo.dataset.identificador = habilidad.identificador;
        modulo.dataset.etiquetas = (habilidad.etiquetas ?? []).join(",");
        nombre.textContent = habilidad.nombreVisible;
        riesgo.textContent = `Riesgo ${habilidad.riesgo.toUpperCase()}`;
        descripcion.textContent = habilidad.descripcion;
        lista.append(instancia);
    }

    habilidadesContainer.append(lista);

    ficha.append(cabecera, detalle, percepcion, habilidadesContainer);
}

function construirCronologia() {
    const { eventos, plantillaEvento } = nodos;
    if (!eventos || !plantillaEvento) return;

    eventos.innerHTML = "";

    for (const registro of fichaGjaku.cronologia) {
        const clon = plantillaEvento.content.cloneNode(true);
        const nodo = clon.querySelector(".evento");
        const titulo = clon.querySelector(".evento-titulo");
        const fecha = clon.querySelector(".evento-fecha");
        const detalle = clon.querySelector(".evento-detalle");
        if (!nodo || !titulo || !fecha || !detalle) continue;

        nodo.dataset.tipo = registro.tipo ?? "avistamiento";
        nodo.dataset.hash = btoa(`${registro.marcaTiempo}-${registro.titulo}`).slice(0, 12);
        titulo.textContent = registro.titulo;
        fecha.textContent = registro.marcaTiempo;
        detalle.textContent = registro.detalle;
        eventos.appendChild(clon);
    }
}

function prepararEscenas() {
    nodos.botonesEscena.forEach((boton) => {
        boton.addEventListener("click", () => {
            const escena = boton.dataset.escena;
            if (!escena) return;
            cambiarEscena(escena);
        });
    });
    cambiarEscena("presentacion");
}

function cambiarEscena(escena) {
    const anterior = estado.escenaVigente;
    estado.escenaVigente = escena;
    nodos.botonesEscena.forEach((boton) => {
        const coincide = boton.dataset.escena === escena;
        boton.classList.toggle("activo", coincide);
    });
    document.querySelectorAll(".escena").forEach((seccion) => {
        const activa = seccion.id === `escena-${escena}`;
        seccion.classList.toggle("activa", activa);
        requestAnimationFrame(() => seccion.classList.toggle("visible", activa));
    });
    if (anterior !== escena) {
        estado.motorAudio?.emitirTransicion("escena");
    }
}

function activarObservadores() {
    const reveal = new IntersectionObserver((entries) => {
        for (const entry of entries) {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                reveal.unobserve(entry.target);
            }
        }
    }, { threshold: 0.3 });

    document.querySelectorAll(".escena").forEach((nodo) => reveal.observe(nodo));

    const revelarEventos = new IntersectionObserver((entries) => {
        for (const entry of entries) {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                revelarEventos.unobserve(entry.target);
                estado.motorAudio?.emitirTransicion("evento");
            }
        }
    }, { threshold: 0.2 });

    document.querySelectorAll(".evento").forEach((evento) => revelarEventos.observe(evento));
}

function activarParallax() {
    const capa = document.querySelector("#capa-parallax");
    if (!capa) return;
    if (estado.preferenciasSensoriales.movimientoReducido) {
        capa.style.transform = "scale(1.05)";
        return;
    }

    window.addEventListener("pointermove", (evento) => {
        const porcentajeX = evento.clientX / window.innerWidth - 0.5;
        const porcentajeY = evento.clientY / window.innerHeight - 0.5;
        capa.style.transform = `scale(1.1) translate(${porcentajeX * 18}px, ${porcentajeY * 12}px)`;
    }, { passive: true });
}

function interpretarEnergia() {
    const texto = fichaGjaku.metrica.umbralEnergetico;
    const numeros = texto.match(/(\d+)\s*\/\s*(\d+)/);
    if (!numeros) return;
    const actual = Number.parseInt(numeros[1] ?? "0", 10);
    const maximo = Number.parseInt(numeros[2] ?? "100", 10);
    estado.energiaDestino = Math.round((actual / maximo) * 100);
    animarEnergia();
}

function animarEnergia() {
    if (!nodos.registroEnergia) return;
    const velocidad = estado.energiaDestino > 75 ? 1 : 2;
    const avance = () => {
        if (estado.energiaActual >= estado.energiaDestino) {
            estado.energiaActual = estado.energiaDestino;
            nodos.registroEnergia.textContent = `Energía resonante: ${estado.energiaActual}%`;
            return;
        }
        estado.energiaActual += velocidad;
        nodos.registroEnergia.textContent = `Energía resonante: ${estado.energiaActual}%`;
        requestAnimationFrame(avance);
    };
    requestAnimationFrame(avance);
}

function registroEstado(mensaje) {
    if (!nodos.registroEstado) return;
    const sello = new Date().toLocaleTimeString("es-ES", { hour12: false });
    nodos.registroEstado.textContent = `[${sello}] ${mensaje}`;
}

function detectarPreferenciasSensoriales() {
    const soporteMatchMedia = typeof window !== "undefined" && typeof window.matchMedia === "function";
    const movimientoReducido = soporteMatchMedia
        ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
        : false;
    const transparenciaReducida = soporteMatchMedia
        ? window.matchMedia("(prefers-reduced-transparency: reduce)").matches ||
            window.matchMedia("(prefers-contrast: more)").matches
        : false;
    return { movimientoReducido, transparenciaReducida };
}

function actualizarEtiquetaVolumen(valor) {
    if (!nodos.indicadorVolumen) return;
    const porcentaje = Math.round(Math.min(Math.max(valor, 0), 100));
    nodos.indicadorVolumen.textContent = `${porcentaje}%`;
}

function prepararAudioAmbiental() {
    if (!nodos.botonAudio) return;
    estado.motorAudio = new MotorAudio(estado.preferenciasSensoriales);
    const sincronizarEstadoSonoro = (activo) => {
        estado.audioActivo = activo;
        nodos.botonAudio?.setAttribute("aria-pressed", activo ? "true" : "false");
        nodos.botonAudio?.classList.toggle("activo", activo);
        const mensaje = activo
            ? "Cúpula sonora vibrando en umbral dinámico."
            : "Cúpula sonora en reposo.";
        registroEstado(mensaje);
    };
    nodos.botonAudio.addEventListener("click", async () => {
        const activo = await (estado.motorAudio?.alternarAmbiente());
        sincronizarEstadoSonoro(Boolean(activo));
    });
    if (nodos.controlVolumen) {
        const sincronizarVolumen = (valor) => {
            const ajustado = Math.min(Math.max(valor, 0), 100);
            estado.volumenMaster = ajustado / 100;
            estado.motorAudio?.establecerVolumen(estado.volumenMaster);
            actualizarEtiquetaVolumen(ajustado);
        };
        const inicial = Number.parseInt(nodos.controlVolumen.value || `${Math.round(estado.volumenMaster * 100)}`, 10);
        sincronizarVolumen(Number.isNaN(inicial) ? 60 : inicial);
        nodos.controlVolumen.addEventListener("input", () => {
            const valor = Number.parseInt(nodos.controlVolumen.value ?? "0", 10);
            sincronizarVolumen(valor);
        });
        nodos.controlVolumen.addEventListener("change", () => {
            const valor = Number.parseInt(nodos.controlVolumen.value ?? "0", 10);
            sincronizarVolumen(valor);
            registroEstado(`Nivel de mezcla ajustado al ${Math.round(Math.min(Math.max(valor, 0), 100))}%.`);
        });
    }
}

