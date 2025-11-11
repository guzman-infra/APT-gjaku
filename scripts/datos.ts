export type NivelRiesgo = "mínimo" | "moderado" | "severo" | "terminal";

export interface HabilidadSobrenatural {
    identificador : string;
    nombreVisible : string;
    riesgo : NivelRiesgo;
    descripcion : string;
    etiquetas ?: string[];
}

export interface RegistroCronologico {
    marcaTiempo : string;
    titulo : string;
    detalle : string;
    tipo ?: "avistamiento" | "incidente" | "intervención" | "mística";
}

export interface PaqueteMetricas {
    habitat : string;
    temperamento : string;
    nutricion : string;
    altura : string;
    peso : string;
    vitalidad : string;
    afinidadElemental : string;
    umbralEnergetico : string;
}

export interface PlanoSensorial {
    resonancias : string[];
    rasgos : string[];
    peligrosidad : string;
    guardianes : string;
}

export interface FichaBestia {
    denominacion : string;
    alias : string[];
    clasificacion : string;
    introduccion : string;
    leyenda : string;
    metrica : PaqueteMetricas;
    percepcion : PlanoSensorial;
    habilidades : HabilidadSobrenatural[];
    cronologia : RegistroCronologico[];
}

export const fichaGjaku : FichaBestia = {
    denominacion: "Gjaku",
    alias: ["Devorador Carmesí","Testigo de Lunas Tardías","Custodio del Último Vínculo"],
    clasificacion: "Críptido-Licántropo umbrío",
    introduccion: [
        "Los códices cenizos lo describen como el centinela que olfatea la culpa humana. Gjaku no dormita: acecha.",
        "Sus registros se mantienen plegados en pergaminos revenidos porque la tinta fresca le provoca despertar involuntario.",
        "Quien cruce sus dominios con rencores no resueltos verá su sombra multiplicada hasta quedar vaciado."
    ].join(" "),
    leyenda: "Narrado por la vigía Arhel, ciclo 43 de la Aurora Desplomada.",
    metrica: {
        habitat: "Red de drenes subterráneos, catacumbas inundadas, corredores que gotean óxido.",
        temperamento: "Paciente hasta el tedio. Reacciona con precisión quirúrgica ante fragores cardíacos elevados.",
        nutricion: "Hemólisis directa; filtra memorias adheridas a la sangre para nutrir su archivo psíquico.",
        altura: "2.47 metros en postura erguida; 1.31 metros a cuatro extremidades.",
        peso: "137 kilogramos en estado relajado; 163 kilogramos tras ingestión plena.",
        vitalidad: "109% sobre la media criptida; regenera tejidos en silencio absoluto.",
        afinidadElemental: "Simetría parcial con flujos acuíferos estancados; responde a eclipses.",
        umbralEnergetico: "Se activa por pulsos gamma residuales en osamentas; indicador medido en 112/150."
    },
    percepcion: {
        resonancias: [
            "Latidos sostenidos más allá de 84 bpm",
            "Cantos funerarios pronunciados en dialecto Kesh",
            "Descarga eléctrica de baja frecuencia"
        ],
        rasgos: [
            "Hemomántico estructurado",
            "Piel translúcida en regiones intercostales",
            "Ojos polifásicos con iris concéntrico triple",
            "Garras con filo poroso capaz de absorber toxinas"
        ],
        peligrosidad: "Solo comparable con entidades de catálogo negro; se sugiere confinamiento sonoro.",
        guardianes: "Círculo de Cartografía Sombría; acceso restringido a prelados de tercer amanecer."
    },
    habilidades: [
        {
            identificador: "sangre-ecosonora",
            nombreVisible: "Ecosonografía Hemática",
            riesgo: "severo",
            descripcion: "Decodifica vibraciones sanguíneas ajenas para proyectar escenarios falsos en la mente de sus víctimas, induciendo abandono voluntario del cuerpo.",
            etiquetas: ["sensorial","psíquico","defensivo"]
        },
        {
            identificador: "coagulo-astral",
            nombreVisible: "Coágulo Astral Dirigido",
            riesgo: "terminal",
            descripcion: "Congrega la sangre derramada en un radio de 42 metros formando un núcleo gravitante que colapsa equipos metálicos y memoria reciente.",
            etiquetas: ["ofensivo","control","área"]
        },
        {
            identificador: "memoria-absorbente",
            nombreVisible: "Archivo Absorbente",
            riesgo: "moderado",
            descripcion: "Extrae instantes traumáticos para archivarlos en placas óseas. Regresa fragmentos manipulados a modo de advertencia.",
            etiquetas: ["psíquico","informativo"]
        },
        {
            identificador: "luna-tardia",
            nombreVisible: "Rito de la Luna Tardía",
            riesgo: "severo",
            descripcion: "Durante eclipses, abre una fauce etérea que trenza luz y sombra. El resultado anestesia las voluntades en un radio urbano.",
            etiquetas: ["ritual","control","atmósfera"]
        }
    ],
    cronologia: [
        {
            marcaTiempo: "1387 · Archivo de la Muralla",
            titulo: "Primer rastro en el aljibe occidental",
            detalle: "Los monjes detectan coagulación inversa en los canales que abastecen a la ciudadela. Gjaku deja un patrón fractal como firma.",
            tipo: "avistamiento"
        },
        {
            marcaTiempo: "1521 · Asedio de Dervhan",
            titulo: "Negociación con los extractores",
            detalle: "Permite el paso de caravanas a cambio de juramentos de silencio. Tres traidores desaparecen sin líquido vital.",
            tipo: "intervención"
        },
        {
            marcaTiempo: "1756 · Eclipse doble",
            titulo: "Despliegue del Rito de la Luna Tardía",
            detalle: "La población cae en trance coral durante seis horas. Los cronistas despiertan con versos del propio Gjaku tatuados en la piel.",
            tipo: "mística"
        },
        {
            marcaTiempo: "1894 · Proyecto Sifón",
            titulo: "Fracaso de contención industrial",
            detalle: "Ingenieros intentan clausurar sus corredores con cobre líquido. Gjaku diluye el metal y se impregna de rumores tecnológicos.",
            tipo: "incidente"
        },
        {
            marcaTiempo: "2022 · Subterráneo Metro Línea N",
            titulo: "Reaparición ante sensores inerciales",
            detalle: "La red eléctrica registra un descenso de frecuencia cardíaca colectiva cuando la línea pasa por túneles abandonados. Solo queda un murmullo: 'aún vigilo'.",
            tipo: "avistamiento"
        }
    ]
};

