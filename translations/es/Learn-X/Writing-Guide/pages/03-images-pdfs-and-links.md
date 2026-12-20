---
translationOf: 3442cad6bf07
title: Imágenes, PDF y enlaces
---

# Imágenes, PDF y enlaces

## Imágenes

Guarda la imagen en la carpeta de tu recurso y enlázala con una ruta relativa al archivo que estás escribiendo:

```markdown
![A pull request with a green "Checks passed" label](images/checks-passed.png)
```

El texto entre corchetes se lee en voz alta a las personas que no pueden ver la imagen, y se muestra si la imagen no se carga. Describe lo que importa de la imagen, no que es una imagen.

Las capturas de pantalla quedan mejor en PNG, las fotos en JPEG o WebP, y los diagramas en SVG o Mermaid.

## PDF

Pon el PDF en cualquier lugar de la carpeta de tu recurso. Tendrá una página con visor y botón de descarga, y aparecerá en la barra lateral. El nombre del archivo se convierte en el título, así que es mejor `Exam-2024-Solutions.pdf` que `scan_003(1).pdf`.

Enlázalo como cualquier otro archivo:

```markdown
Practise with the [exercise sheet](exercises.pdf).
```

> [!IMPORTANT]
> Añade solo PDF que hayas escrito tú o que estén publicados con una licencia que permita compartirlos. Que algo se pueda descargar gratis no significa que se pueda redistribuir. Indica la licencia en el frontmatter de tu archivo principal.

## Otros archivos

El código fuente y los archivos de datos, como `.py`, `.csv`, `.ipynb` o `.yaml`, se ofrecen para descargar. No se aceptan archivos comprimidos ni programas, porque nadie puede revisarlos en un pull request.

## Enlaces

Para enlazar a otras páginas de la biblioteca, usa su archivo, exactamente como lo harías en GitHub:

```markdown
See the [Docker course](../../../IT/DevOps/Docker/course.md).
```

Consulta el [curso de Docker](../../../IT/DevOps/Docker/course.md).

Estos enlaces funcionan tanto en GitHub como aquí, y la comprobación automática te avisa cuando uno se rompe. Escribe un texto de enlace que se entienda por sí solo: «el curso de Docker», no «haz clic aquí».
