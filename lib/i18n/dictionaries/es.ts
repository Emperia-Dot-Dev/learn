import type { Dictionary } from "./en";

const es: Dictionary = {
  meta: {
    tagline: "Aprende de todo. Compártelo todo.",
    description:
      "Una biblioteca abierta de cursos, tutoriales, hojas de ruta, cuestionarios y PDF. Escrita por la comunidad, revisada en GitHub y gratuita para todo el mundo.",
    explore: "Explorar la biblioteca",
    exploreDescription:
      "Explora y filtra todos los cursos, tutoriales, hojas de ruta, hojas de referencia, cuestionarios y PDF de Learn X.",
    contribute: "Contribuir",
    contributeDescription:
      "Publica un curso, un tutorial, un cuestionario o un PDF en Learn X con una carpeta y un pull request. Sin programar y sin crear otra cuenta.",
    about: "Acerca de",
    aboutDescription: "Por qué existe Learn X, cómo funciona sin base de datos y qué relación tiene con Emperia Dot Dev.",
    category: {
      one: "{count} recurso de aprendizaje sobre {title}.",
      other: "{count} recursos de aprendizaje sobre {title}.",
    },
  },

  common: {
    skip: "Ir al contenido",
    home: "Learn X, inicio",
    mainNavigation: "Principal",
    explore: "Explorar",
    contribute: "Contribuir",
    about: "Acerca de",
    menu: "Menú",
    github: "Learn X en GitHub",
    theme: "Cambiar entre tema claro y oscuro",
    breadcrumb: "Ruta de navegación",
    library: "Biblioteca",
    resources: { one: "{count} recurso", other: "{count} recursos" },
    updated: "Actualizado el {date}",
  },

  language: {
    button: "Idioma: {name}",
    translateTo: "Traducir a",
    other: "Otro idioma",
    choose: "Elige un idioma",
    translate: "Traducir",
    note: "Google traduce la página automáticamente, en su propia copia de este sitio. Puede ver lo que lees allí.",
  },

  pip: {
    open: "Pregúntale a Pip, tu guía",
    hint: "¿Es tu primera vez aquí? Soy Pip. Pregúntame lo que quieras sobre esta biblioteca.",
  },

  footer: {
    motto: "El conocimiento es de todos.",
    project: "Learn X es un proyecto de código abierto de [Emperia Dot Dev], creado junto con su comunidad.",
    library: "Biblioteca",
    exploreAll: "Explorar todo",
    writingGuide: "Guía de escritura",
    takePart: "Participa",
    contribute: "Aportar un recurso",
    suggest: "Sugerir un tema",
    review: "Revisar los pull requests abiertos",
    contributors: "Colaboradores",
    projectTitle: "Proyecto",
    source: "Código en GitHub",
    handbook: "Manual para colaboradores",
    license: "Licencia MIT (código)",
  },

  search: {
    open: "Buscar",
    hero: "Busca cursos, lecciones, temas",
    dialog: "Buscar en Learn X",
    label: "Buscar cursos, lecciones y temas",
    placeholder: "Docker, valores propios, C++...",
    close: "Cerrar la búsqueda",
    results: "Resultados",
    count: { one: "{count} resultado", other: "{count} resultados" },
    failed: "No se pudo cargar la búsqueda. Revisa tu conexión y vuelve a escribir, o [explora la biblioteca].",
    nothing: "Todavía no hay nada sobre «{query}».",
    writeIt: "¿Conoces el tema? [Escribe el primer recurso].",
    categories: "O empieza por una categoría",
    kinds: { category: "Categoría", lesson: "Lección", quiz: "Cuestionario", document: "PDF" },
  },

  types: {
    course: {
      label: "Curso",
      plural: "Cursos",
      description: "Lecciones en un orden pensado, con cuestionarios y PDF.",
    },
    tutorial: {
      label: "Tutorial",
      plural: "Tutoriales",
      description: "Una guía que lleva a un resultado concreto.",
    },
    documentation: {
      label: "Documentación",
      plural: "Documentación",
      description: "Material de referencia y apuntes para consultar.",
    },
    roadmap: { label: "Hoja de ruta", plural: "Hojas de ruta", description: "Qué aprender y en qué orden." },
    cheatsheet: {
      label: "Hoja de referencia",
      plural: "Hojas de referencia",
      description: "Lo esencial de un tema, resumido.",
    },
    book: {
      label: "Libro o PDF",
      plural: "Libros y PDF",
      description: "Un documento para leer en línea o descargar.",
    },
    problems: {
      label: "Serie de problemas",
      plural: "Series de problemas",
      description: "Ejercicios y retos para practicar.",
    },
    quiz: {
      label: "Cuestionario",
      plural: "Cuestionarios",
      description: "Preguntas de opción múltiple con explicaciones.",
    },
    project: {
      label: "Proyecto",
      plural: "Proyectos",
      description: "Un trabajo práctico para construir algo real.",
    },
  },

  levels: {
    Beginner: "Principiante",
    Intermediate: "Intermedio",
    Advanced: "Avanzado",
  },

  browser: {
    word: "Filtrar por palabra",
    type: "Tipo",
    allTypes: "Todos los tipos",
    level: "Nivel",
    allLevels: "Todos los niveles",
    tag: "Etiqueta",
    allTags: "Todas las etiquetas",
    sort: "Ordenar por",
    byTitle: "Título, de la A a la Z",
    byUpdate: "Actualización reciente",
    filtered: "{shown} de {total}",
    clear: "Quitar filtros",
    nothing: "Ningún recurso coincide con estos filtros. Quita alguno o [añade lo que falta].",
  },

  home: {
    title: ["Aprende de todo.", "Compártelo todo."],
    intro:
      "Una biblioteca abierta de cursos, tutoriales, cuestionarios y PDF. Cada página es un archivo en GitHub, así que cualquiera puede escribir una y cualquiera puede mejorarla.",
    browse: "Explorar la biblioteca",
    add: "Añadir un recurso",
    tree: "La biblioteca por dentro",
    yourTopic: "tu-tema",
    byCategory: "Explora por categoría",
    featured: "Un buen punto de partida",
    recent: "Añadidos recientemente",
    all: { one: "Ver {count} recurso", other: "Ver los {count} recursos" },
    publishTitle: ["Añade una carpeta.", "Publica un curso."],
    publish:
      "Aquí no hay formularios que completar ni cuentas que crear. Escribe en Markdown y abre un pull request: cuando se fusione, tus archivos se convertirán en páginas. No tendrás que tocar el código de este sitio.",
    how: "Cómo contribuir",
    viewOnGitHub: "Ver en GitHub",
    mapping: {
      course: "La página del curso, en",
      lesson: "La primera lección, en la barra lateral y en la búsqueda",
      quiz: "Un cuestionario interactivo, con correcciones y puntuación",
      pdf: "Una página con visor y botón de descarga",
    },
  },

  explore: {
    title: "La biblioteca",
    intro: "Todo lo que ha publicado la comunidad. Elige una categoría o acota la lista.",
    categories: "Categorías",
    resources: "Recursos",
    categoriesIn: "Categorías de {title}",
    empty: "Todavía no hay nada sobre {title}",
    missing: "¿Qué falta en {title}?",
    invite:
      "Cualquiera puede añadir un recurso. Es una carpeta con un archivo Markdown, y puedes crearla en el navegador.",
    addHere: "Añadir un recurso aquí",
  },

  reader: {
    overview: "Vista general",
    lessons: "Lecciones",
    quizzes: "Cuestionarios",
    documents: "Documentos",
    more: "Más",
    files: "Archivos",
    inThisFolder: "En esta carpeta",
    related: "Relacionado",
    tags: "Etiquetas",
    quizHint: "Cuestionario",
    type: "Tipo",
    level: "Nivel",
    time: "Duración",
    author: "Autoría",
    authors: "Autoría",
    start: "Empezar con «{title}»",
    objectives: "Lo que sabrás hacer",
    prerequisites: "Antes de empezar",
    readDocument: "Leer el documento",
    previousAndNext: "Anterior y siguiente",
    previous: "Anterior",
    next: "Siguiente",
    onThisPage: "En esta página",
    pdfFrom: "Un PDF de «{title}», {size}.",
    pdfLanguage: "El documento está en inglés.",
    download: "Descargar ({size})",
    downloadFile: "Descargar {name}",
    newTab: "Abrir en otra pestaña",
    noEmbed:
      "Este navegador no muestra los PDF dentro de una página. Abre el documento en su propia pestaña o descárgalo para leerlo más tarde.",
    suggestEdit: "Sugerir un cambio",
    viewSource: "Ver la fuente en GitHub",
    licence: "Licencia: {name}.",
    noLicence: "Este recurso no indica ninguna licencia.",
    firstPublished: "Publicado originalmente en [{host}].",
    lastUpdated: "Última actualización: {date}.",
    contributors: "Colaboradores:",
  },

  translation: {
    missing: "Esta página todavía no está traducida, así que estás leyendo el original en inglés.",
    missingAction: "Traducirla con Google",
    outdated: "El original en inglés se ha mejorado desde que se hizo esta traducción.",
    outdatedAction: "Leer la versión más reciente",
    credit: "Traducido del inglés con ayuda de la IA.",
    original: "Leer el original",
    report: "Avisar de un error de traducción",
  },

  markdown: {
    note: "Nota",
    tip: "Consejo",
    important: "Importante",
    warning: "Advertencia",
    caution: "Precaución",
    sectionLink: "Enlace a esta sección",
    table: "Tabla",
    copy: "Copiar",
    copyCode: "Copiar el código",
    copied: "Copiado",
    diagram: "Diagrama. A continuación, su versión en texto.",
    diagramText: "Diagrama en texto",
    done: "Hecho",
    toDo: "Pendiente",
  },

  quiz: {
    question: "Pregunta {number}",
    correct: "Correcto",
    incorrect: "No del todo",
    selectAll: "Selecciona todas las respuestas correctas.",
    yourAnswerCorrect: "Tu respuesta, correcta",
    correctAnswer: "Respuesta correcta",
    yourAnswer: "Tu respuesta",
    why: "Por qué",
    score: "{score} de {total} correctas",
    perfect: "Todas las respuestas son correctas.",
    review: "Más abajo, cada pregunta muestra la respuesta correcta y también el motivo, si quien la escribió lo explicó.",
    retry: "Volver a intentarlo",
    submit: "Enviar respuestas",
    checking: "Comprobando...",
    failed: "No se pudieron cargar las respuestas. Revisa tu conexión y envíalas de nuevo.",
    incomplete: {
      one: "Falta {count} pregunta por responder.",
      other: "Faltan {count} preguntas por responder.",
    },
    progress: "{done} de {total} respondidas",
    noScript: "Para comprobar las respuestas se necesita JavaScript.",
  },

  builder: {
    what: "¿Qué quieres compartir?",
    where: "¿En qué categoría va?",
    chooseCategory: "Elige una categoría",
    newCategory: "Una categoría nueva",
    newCategoryName: "Nombre de la categoría nueva, en inglés. Usa / para una categoría dentro de otra.",
    title: "¿Cómo se llama, en inglés?",
    titlePlaceholder: "Kubernetes basics",
    preview: "Lo que se va a crear",
    publishedAt: "Se publicará en",
    write: "Escribirlo en GitHub",
    notReady: "Elige antes una categoría y un título",
    hint: "Abre el editor de GitHub con la plantilla ya puesta. La primera vez, GitHub te pide que hagas un fork del proyecto. Si después el editor se abre vacío, vuelve aquí y pulsa otra vez el botón.",
    copyTemplate: "Copiar la plantilla",
  },

  contribute: {
    title: "¿Sabes algo? Escríbelo aquí.",
    intro:
      "Un recurso es una carpeta con un archivo Markdown dentro. Puedes crear uno en el navegador, sin instalar nada y sin ver el código de este sitio.",
    start: "Empezar un recurso",
    englishTitle: "Escribe en inglés. Nosotros lo traducimos.",
    english:
      "Todos los recursos se escriben primero en inglés, para que cualquiera pueda revisarlos y mejorarlos. Una vez fusionados, los traducimos a los demás idiomas de este sitio. Tu inglés no tiene que ser perfecto: quienes revisan te ayudarán.",
    stepsTitle: "De aquí a un pull request",
    stepsIntro:
      "Un pull request es una propuesta: «sugiero añadir estos archivos». Si nunca has hecho uno, este es un buen lugar para empezar.",
    steps: [
      {
        title: "Inicia sesión en GitHub",
        text: "GitHub es donde viven los archivos de este sitio. Solo necesitas una cuenta gratuita.",
      },
      {
        title: "Abre el editor",
        text: "Responde a las tres preguntas de arriba y pulsa «Escribirlo en GitHub». La primera vez, GitHub te pide que hagas un fork del repositorio: es tu propia copia para trabajar. Acéptalo.",
      },
      {
        title: "Sustituye el texto de la plantilla",
        text: "Escribe en inglés. Conserva las líneas que hay entre las dos marcas ---: contienen el título y la descripción. La pestaña «Preview» muestra cómo quedará el resto.",
      },
      {
        title: "Pulsa «Commit changes»",
        text: "Después, «Propose changes». Para añadir lecciones, imágenes o PDF, abre la misma carpeta en tu fork y elige «Add file». También puedes subir varios archivos a la vez.",
      },
      {
        title: "Abre el pull request",
        text: "Pulsa «Create pull request» y completa el breve formulario. Así nos pides que añadamos tu carpeta a la biblioteca.",
      },
    ],
    folderTitle: "Qué va en la carpeta",
    folderIntro: "Un archivo principal dice qué es la carpeta. Todo lo demás es opcional y se puede añadir después.",
    table: {
      label: "Archivos de la carpeta de un recurso",
      file: "Archivo",
      required: "Obligatorio",
      purpose: "Para qué sirve",
      oneOfThese: "Uno de estos",
      optional: "Opcional",
      makes: "Convierte la carpeta en un recurso de este tipo: {type}",
      or: "{first} o {second}",
      pdfs: "Archivos PDF",
      images: "Imágenes",
      modules: "Lecciones, como archivos Markdown numerados",
      quizzes: "Cuestionarios interactivos",
      resources: "Enlaces para seguir leyendo",
      pdfsPurpose: "Se muestran en un visor y se pueden descargar",
      imagesPurpose: "Se usan en tus páginas",
    },
    filesTitle: "Cómo son los archivos",
    filesIntro:
      "Markdown es texto sin formato con unos pocos signos para los encabezados, las listas y los enlaces. La [guía de escritura](/learn/learn-x/writing-guide) muestra todo lo que permite hacer aquí, incluidas fórmulas y diagramas.",
    editorTitle: "¿Prefieres tu propio editor?",
    editor:
      "[Haz un fork del repositorio] y trabaja en tu propio equipo. Así es más fácil preparar cursos largos, y puedes ver cómo quedarán exactamente cuando se publiquen. La vista previa necesita Node.js 20 o posterior.",
    afterTitle: "Después de enviarlo",
    after: [
      {
        title: "En unos minutos se ejecuta una comprobación",
        text: "Busca archivos que faltan, enlaces rotos y cuestionarios sin respuesta correcta. Si algo está mal, indica el archivo, la línea y cómo corregirlo.",
      },
      {
        title: "Lo lee una persona",
        text: "Alguien del equipo que mantiene el proyecto puede sugerir cambios. Es una conversación, no un examen.",
      },
      {
        title: "Se publica",
        text: "Cuando se fusiona, el sitio se vuelve a generar solo. Tus páginas aparecen en la navegación y en la búsqueda, con tu nombre.",
      },
      {
        title: "Lo traducimos",
        text: "Hasta entonces, quienes leen en otros idiomas ven tu texto en inglés.",
      },
    ],
    rulesTitle: "Lo que te pedimos",
    rules: `- **Escribe en inglés.** De las traducciones nos encargamos nosotros, así que no envíes las tuyas, por favor.
- **Escríbelo tú o consigue permiso.** Que algo se pueda descargar gratis no significa que se pueda volver a publicar. Esto importa sobre todo con los PDF y los libros.
- **Indica la licencia.** Si no indicas ninguna, tu propio texto se publica con [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/): cualquiera puede reutilizarlo, pero debe reconocer tu autoría.
- **Cita tus fuentes.** Cita, enlaza y nombra a las personas en cuyo trabajo te apoyas.
- **Comprueba los datos y ejecuta tu código.** Aunque hayas usado un asistente de IA, la autoría sigue siendo tuya, y también la responsabilidad de cada frase.
- **Escribe para todo el mundo.** Describe las imágenes, explica las abreviaturas y evita expresiones como «simplemente» y «obviamente».`,
    handbook: "Leer el manual para colaboradores",
    readme: "README del proyecto",
    suggest: "Mejor sugerir un tema",
  },

  about: {
    title: "Una biblioteca a la que cualquiera puede añadir un estante.",
    intro:
      "Learn X es una colección gratuita y de código abierto de material de aprendizaje. La escriben las mismas personas que la usan.",
    sections: [
      {
        title: "Por qué existe",
        text: `Hay buenas explicaciones por todas partes, pero es difícil conservarlas. Están en apuntes que nadie puede abrir fuera de la clase, en hilos de chat que se pierden entre mensajes nuevos y en blogs que desaparecen con su alojamiento.

Cuando alguien encuentra un error en una de ellas, casi nunca hay forma de corregirlo.

El software de código abierto resolvió esto hace mucho: publicar el trabajo, dejar que cualquiera proponga un cambio y revisarlo en común. Learn X aplica la misma idea al material de aprendizaje.`,
      },
      {
        title: "Cómo funciona",
        text: `No hay base de datos ni panel de administración. La biblioteca es una carpeta llamada \`content\` en un [repositorio de GitHub]({github}).

- Una carpeta es una categoría, y las carpetas que contiene son subcategorías.
- Una carpeta con un archivo principal, como \`course.md\`, es un recurso.
- Cuando se aprueba un cambio, el sitio vuelve a leer la carpeta y se genera de nuevo.

La navegación, la búsqueda, los cuestionarios y las páginas de los PDF salen de esos archivos. Cada página enlaza a su fuente, y su historial completo es público.`,
      },
      {
        title: "En tu idioma",
        text: `Quienes contribuyen escriben en inglés, para que todo el mundo pueda revisarlo todo. Nosotros traducimos la biblioteca a otros idiomas con ayuda de la IA y corregimos los errores que nos señalan los lectores.

Las páginas que todavía no están traducidas aparecen en inglés. Para cualquier otro idioma, el menú de la parte superior abre una copia traducida por Google.`,
      },
      {
        title: "En qué creemos",
        text: `**El conocimiento es de todos.** Leer no requiere una cuenta ni cuesta nada, y el sitio no te rastrea.

**Contribuir debe ser fácil.** Si sabes escribir un documento, puedes publicar un curso. No saber programar no es un obstáculo.

**La autoría merece reconocimiento.** Cada recurso indica quién lo escribió, quién colaboró y con qué licencia se publica.

**Nada está nunca terminado.** Cualquier página puede corregirla quien encuentre el error.`,
      },
      {
        title: "Learn X y Emperia Dot Dev",
        text: `[Emperia Dot Dev]({emperia}) es una empresa de software con sede en la ciudad de Túnez. Puso en marcha Learn X y mantiene el código.

No es dueña del conocimiento. Cada autor conserva los derechos de lo que escribe, y el código se publica con la [licencia MIT]({license}). Cualquiera puede hacer un fork de todo el proyecto y gestionar su propia biblioteca.`,
      },
    ],
    contribute: "Aportar un recurso",
    explore: "Explorar la biblioteca",
  },

  notFound: {
    title: "Aquí no hay ninguna página",
    text: "Puede que le hayan cambiado el nombre o que nadie la haya escrito todavía. Busca en la biblioteca o escríbela tú.",
    report: "Avisar de un enlace roto",
  },
};

export default es;
