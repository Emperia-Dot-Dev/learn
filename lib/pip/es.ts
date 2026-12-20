import type { Knowledge } from "./types";

const es: Knowledge = {
  name: "Pip",
  title: "Pip, tu guía",
  status: "responde al instante",
  restart: "Empezar de nuevo",
  close: "Cerrar",
  inputLabel: "Hazle una pregunta a Pip",
  placeholder: "Una pregunta o un tema",
  send: "Enviar",
  typing: "Pip está escribiendo",
  disclaimer: "Respuestas preparadas, sin IA. No se guarda nada.",
  greeting: "¡Hola, soy Pip! Cuido de esta biblioteca. Pregúntame cómo funciona, o dime un tema y te lo busco.",
  greetingReading: "Estás leyendo «{title}», así que leo contigo. ¿En qué te ayudo?",
  starters: ["¿Por dónde empiezo?", "¿Cómo puedo contribuir?", "¿Es gratis?", "Cambiar el idioma"],
  readingActions: { next: "Siguiente: {title}", quiz: "Ponte a prueba: {title}" },
  found: "Esto es lo que hay en la biblioteca sobre «{query}»:",
  alsoFound: "Estas páginas también te pueden servir:",
  nothing:
    "No tengo respuesta para eso, y la biblioteca todavía no tiene nada sobre el tema. Prueba con otras palabras, o pregunta a las personas de Learn X en GitHub. Si conoces el tema, ¡podrías escribir la primera página!",
  openSearch: "Buscar en la biblioteca",
  ignore:
    "el la los las lo un una unos unas de del al a ante en con sin por para sobre y e o u que qué quien quién cual cuál cuales cómo como cuándo dónde donde porque es son soy eres está están ser hay ha he tengo tienes tiene tienen me mi mis te tu tus se su sus nos yo tú este esta esto estos estas ese esa eso puedo puedes puede quiero quisiera necesito muéstrame muestra enséñame dame busca busco encontrar gustaría aprender aprendo estudiar saber entender algo todo toda todos página páginas tema temas biblioteca sitio web favor pip no sí".split(" "),
  answers: {
    greeting: {
      keywords: ["hola", "buenos días", "buenas tardes", "buenas noches", "buenas", "hello", "hey"],
      reply: "¡Hola! Pregúntame cómo funciona Learn X, o dime un tema, como Docker o matrices, y te lo busco.",
      next: ["¿Por dónde empiezo?", "¿Qué es Learn X?"],
    },
    pip: {
      keywords: ["quién eres", "qué eres", "tu nombre", "cómo te llamas", "un robot", "un bot", "humano"],
      reply:
        "Soy Pip, un robot de papel. Me dibujaron para emperia.dev y ahora también acompaño a esta biblioteca. Mis respuestas están escritas de antemano: soy un guía, no una IA.",
      next: ["¿Por qué llevas gafas?", "¿Qué es Learn X?"],
    },
    glasses: {
      keywords: ["gafas", "lentes", "anteojos", "libro", "qué lees", "qué estás leyendo"],
      reply: "¡Tantas lecciones y con letras tan pequeñas! Cuando abres una lección saco mi libro, para que no leas a solas.",
      next: ["¿Por dónde empiezo?"],
    },
    about: {
      keywords: ["learn x", "qué es esto", "qué es este sitio", "acerca de", "cómo funciona", "qué puedo hacer aquí"],
      reply:
        "Learn X es una biblioteca abierta de cursos, tutoriales, rutas, cuestionarios y PDF. Cada página es un archivo en GitHub: cualquiera puede escribir una y cualquiera puede mejorarla.",
      action: "Acerca de Learn X",
      next: ["¿Es gratis?", "¿Quién está detrás?", "¿Cómo puedo contribuir?"],
    },
    emperia: {
      keywords: ["quién está detrás", "quién hizo", "quién creó", "emperia", "empresa", "equipo"],
      reply:
        "Emperia Dot Dev, una empresa de software de Túnez, creó Learn X y se encarga del sitio. El conocimiento viene de la comunidad, y quienes escriben conservan los derechos sobre sus textos.",
      action: "Visitar emperia.dev",
      next: ["¿Qué es Learn X?", "¿Cómo los contacto?"],
    },
    free: {
      keywords: ["gratis", "gratuito*", "gratuita*", "precio*", "cuesta", "pagar", "pago", "suscripción", "dinero", "cuenta", "registr*", "iniciar sesión", "publicidad", "anuncios"],
      reply:
        "Todo es gratis, y no necesitas una cuenta para leer, hacer cuestionarios o descargar PDF. Solo hace falta una cuenta de GitHub, también gratuita, si quieres contribuir.",
      next: ["¿Por dónde empiezo?", "¿Cómo puedo contribuir?"],
    },
    explore: {
      keywords: ["qué puedo aprender", "categoría*", "explorar", "catálogo", "lista de", "ver todo", "qué temas"],
      reply: "La página Explorar muestra toda la biblioteca. Puedes filtrar por tipo, nivel y etiqueta, o elegir una categoría.",
      action: "Explorar la biblioteca",
      next: ["Muéstrame los cursos", "Muéstrame los cuestionarios"],
    },
    courses: {
      keywords: ["curso", "cursos", "clase", "clases", "lección", "lecciones"],
      reply: "Un curso reúne lecciones en un orden fijo, casi siempre con cuestionarios al final. Aquí los tienes:",
      action: "Ver todos los cursos",
      next: ["¿Por dónde empiezo?", "Muéstrame los cuestionarios"],
    },
    quizzes: {
      keywords: ["cuestionario*", "quiz", "test", "ejercicio*", "practicar", "práctica*", "examen*", "ponerme a prueba"],
      reply:
        "Los cuestionarios te dicen qué era correcto y por qué, y puedes repetirlos cuantas veces quieras. Muchos cursos tienen también los suyos: mira en la lista junto a las lecciones.",
      action: "Ver los cuestionarios",
      next: ["¿Se guarda mi progreso?"],
    },
    pdfs: {
      keywords: ["pdf", "pdfs", "libros", "descarg*", "imprimir", "sin conexión", "documento*"],
      reply:
        "Los PDF se abren en su propia página, con un botón para descargarlos. Algunos forman parte de un curso: mira en Documentos, junto a las lecciones. También puedes imprimir cualquier lección desde el navegador.",
      action: "Ver libros y PDF",
    },
    start: {
      keywords: ["por dónde empiezo", "por dónde empezar", "empezar", "empiezo", "principiante*", "comenzar", "primeros pasos", "recomiend*", "recomendación", "fácil*"],
      reply: "Elige algo de nivel principiante y lee las lecciones en orden. Si ya tienes un tema en mente, dímelo.",
      action: "Para empezar",
      next: ["¿Qué puedo aprender?", "Muéstrame los cursos"],
    },
    search: {
      keywords: ["buscar", "búsqueda", "cómo encuentro"],
      reply: "Pulsa / en cualquier página para buscar en títulos, etiquetas y textos. Los pequeños errores al escribir no importan. O dime el tema y lo busco yo.",
      action: "Buscar en la biblioteca",
    },
    contribute: {
      keywords: ["contribu*", "añadir", "agregar", "escribir un curso", "escribir una lección", "escribir una página", "publicar un", "compartir", "enviar", "participar", "ayudarles", "colaborar"],
      reply:
        "¡Qué bien! En la página Contribuir respondes a tres preguntas y GitHub se abre con una plantilla para rellenar. Escribes texto sencillo con unos pocos signos, llamado Markdown. No hace falta programar.",
      action: "Contribuir",
      next: ["Nunca he usado GitHub", "¿En qué idioma escribo?", "¿Cuánto tarda?"],
    },
    github: {
      keywords: ["github", "pull request*", "fork", "markdown", "nunca he usado", "git"],
      reply:
        "GitHub es el sitio donde están nuestros archivos. Trabajas en tu propia copia, llamada fork, y luego propones tus cambios: eso es una pull request. No puedes romper nada, y la página Contribuir explica cada paso.",
      action: "Ver los pasos",
      next: ["¿Cuánto tarda?", "¿Qué puedo publicar?"],
    },
    english: {
      keywords: ["en qué idioma escribo", "escribir en", "en inglés", "en español", "en mi idioma", "traducción", "traducciones", "mi inglés"],
      reply:
        "Escribe en inglés, por favor; no tiene que ser perfecto. Cuando tu página se acepta, la traducimos al francés, al árabe, al español y al alemán.",
      action: "Cómo contribuir",
      next: ["¿Cuánto tarda?", "Cambiar el idioma"],
    },
    review: {
      keywords: ["cuánto tarda", "cuánto tiempo", "revisión", "revisar", "aprobar", "cuándo estará", "qué pasa después"],
      reply:
        "Una comprobación automática responde en minutos e indica lo que hay que corregir. Después, una persona lee tu trabajo. Una vez aceptada, tu página está en línea pocos minutos más tarde. Si nadie responde en una semana, deja un comentario.",
      next: ["¿Qué puedo publicar?", "¿Cómo los contacto?"],
    },
    rights: {
      keywords: ["qué puedo publicar", "derecho*", "está permitido", "plagi*", "permiso", "de otra persona", "libro de texto"],
      reply:
        "Publica lo que hayas creado tú, o lo que su licencia permita compartir. Que algo se pueda descargar gratis no basta: en ese caso, pon un enlace. Y cita siempre tus fuentes.",
      action: "Leer las reglas",
      next: ["¿Puedo usar IA?", "¿Puedo reutilizar el contenido?"],
    },
    licence: {
      keywords: ["reutiliz*", "licencia*", "creative commons", "mit", "usar el contenido", "usar este contenido"],
      reply:
        "Cada recurso indica su licencia al final de la página. El texto sin licencia está bajo CC BY 4.0: puedes reutilizarlo si citas a quien lo escribió. El código del sitio está bajo la licencia MIT.",
      next: ["¿Qué puedo publicar?", "¿El código es abierto?"],
    },
    ai: {
      keywords: ["ia", "chatgpt", "claude", "inteligencia artificial", "artificial", "generado*"],
      reply:
        "Quienes contribuyen pueden usar herramientas de IA, pero responden de cada frase. Nuestras traducciones se hacen con ayuda de la IA, así que avísanos si algo suena mal. ¡Yo no soy una IA!",
      next: ["He encontrado un error", "¿Quién eres?"],
    },
    mistake: {
      keywords: ["error*", "errores", "falta*", "está mal", "roto*", "rota*", "no funciona", "avisar", "corregir", "desactualizad*"],
      reply:
        "¡Gracias por avisar! Al final de cada página, «Sugerir un cambio» te permite corregirlo. También puedes describir el problema en GitHub y nos ocupamos.",
      action: "Avisar de un problema",
      next: ["¿Cómo puedo contribuir?"],
    },
    language: {
      keywords: ["cambiar el idioma", "idioma*", "traducir", "francés", "árabe", "español", "alemán", "inglés"],
      reply:
        "Learn X está en inglés, francés, árabe, español y alemán. Para cualquier otro idioma, el mismo menú abre una copia traducida por Google.",
      action: "Elegir un idioma",
    },
    theme: {
      keywords: ["oscuro", "claro", "tema oscuro", "modo oscuro", "noche", "color*", "brillo"],
      reply: "Puedo cambiar entre el tema claro y el oscuro. El sitio recuerda tu elección en este dispositivo.",
      action: "Cambiar el tema",
    },
    progress: {
      keywords: ["progreso", "certificado*", "diploma*", "guarda", "guardar", "marcador*", "continuar", "puntuación", "puntuaciones"],
      reply:
        "Como no hay cuentas, tu progreso y tus puntuaciones no se guardan, y no hay certificados. Para volver a una lección, guárdala en los marcadores del navegador.",
      next: ["Muéstrame los cuestionarios", "¿Recopilan mis datos?"],
    },
    privacy: {
      keywords: ["privacidad", "datos", "rastre*", "cookie*", "recopil*", "personal*", "rgpd"],
      reply:
        "El sitio no te rastrea. Tu navegador solo recuerda el tema claro u oscuro, y lo que me escribes se queda en esta página. Si eliges el Traductor de Google, Google ve lo que lees allí.",
      next: ["¿Es gratis?", "¿Quién está detrás?"],
    },
    source: {
      keywords: ["código abierto", "código fuente", "open source", "el código", "repositorio", "mi propia copia"],
      reply: "Sí, todo está en GitHub bajo la licencia MIT. Puedes leer el código, mejorarlo o copiar el proyecto y crear tu propia biblioteca.",
      action: "Ver el código en GitHub",
      next: ["¿Cómo puedo contribuir?", "¿Puedo reutilizar el contenido?"],
    },
    contact: {
      keywords: ["contact*", "correo", "email", "e mail", "hablar con", "soporte"],
      reply: "Puedes escribir a contact@emperia.dev. Para preguntas sobre una página o ideas es mejor GitHub, porque otras personas pueden participar.",
      action: "Preguntar en GitHub",
    },
    thanks: {
      keywords: ["gracias", "genial", "perfecto", "estupendo", "guay", "excelente"],
      reply: "¡De nada! Estaré en mi rincón, con mi libro.",
      next: ["¿Qué puedo aprender?"],
    },
    bye: {
      keywords: ["adiós", "hasta luego", "hasta pronto", "chao"],
      reply: "¡Hasta pronto, y feliz lectura!",
    },
  },
};

export default es;
