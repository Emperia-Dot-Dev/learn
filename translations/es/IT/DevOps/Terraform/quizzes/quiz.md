---
translationOf: 2d3e60220211
title: Comprueba lo que has entendido
description: Cinco preguntas sobre el flujo de trabajo, los planes y el estado.
---

## Ejecutarlo dos veces

Ejecutas `terraform apply` y después lo vuelves a ejecutar sin cambiar el código. ¿Qué pasa la segunda vez?

- [ ] Terraform crea una segunda copia de cada recurso
- [ ] Falla, porque los recursos ya existen
- [x] Informa de que no hay cambios

Explanation: Terraform es declarativo. Compara el código con lo que existe y solo actúa sobre la diferencia, así que una segunda ejecución no tiene nada que hacer. Fallar porque algo ya existe es lo que hace un script imperativo, como un comando `docker run`.

## Leer un plan

Un plan contiene estas líneas. ¿Qué le va a pasar al contenedor?

```text
-/+ resource "docker_container" "web" {
      ~ ports {
          ~ external = 8080 -> 8081 # forces replacement
```

- [ ] Se actualiza en el sitio, sin interrupción
- [x] Se destruye, y se crea uno nuevo
- [ ] Solo cambia su puerto, y conserva su ID

Explanation: `-/+` significa destruir y después crear un sustituto. El `~` de la línea interior solo marca qué valor ha cambiado, y `# forces replacement` dice que este cambio no se puede hacer sobre el contenedor en marcha.

## Referencias

El contenedor se escribe con `image = docker_image.nginx.image_id`. ¿Qué hace esta referencia?

- [x] Pasa el ID de la imagen al contenedor
- [x] Hace que Terraform cree la imagen antes que el contenedor
- [ ] Nada en cuanto al orden, hasta que añadas `depends_on`

Explanation: Una referencia también es una dependencia. Terraform deduce el orden a partir de las referencias, así que `depends_on` solo hace falta para un vínculo que ninguna referencia muestra.

## Qué va a Git

¿Cuáles de estos archivos deben estar en el control de versiones?

- [x] `main.tf`
- [x] `.terraform.lock.hcl`
- [ ] `terraform.tfstate`
- [ ] La carpeta `.terraform`

Explanation: El código y el archivo de bloqueo se comparten, para que todo el mundo obtenga las mismas versiones de los proveedores. El estado puede contener contraseñas en texto plano, y una copia en Git queda desfasada en cuanto alguien aplica cambios. `.terraform` es solo una caché de descargas que `terraform init` vuelve a crear.

## Cambios hechos a mano

Alguien elimina el contenedor con `docker rm --force tf-web`. ¿Qué propone el siguiente `terraform plan`?

- [ ] Nada, porque el estado todavía incluye el contenedor
- [x] Volver a crear el contenedor
- [ ] Quitar el contenedor del estado y dejar que siga sin existir

Explanation: Antes de hacer el plan, Terraform refresca su información: pregunta al proveedor por cada objeto del estado y descubre que falta el contenedor. Su trabajo es hacer que el mundo real coincida con el código, así que planea volver a crearlo.
