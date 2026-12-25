---
translationOf: b6b30ec839d2
title: Cuestionario final
description: Versiones, variables, copias, estado compartido y planes guardados. Termina antes las lecciones.
---

## Restricciones de versión

El código pide el proveedor de Docker con `version = "~> 4.7"`. ¿Qué versiones puede elegir `terraform init`?

- [x] 4.7.0
- [x] 4.9.1
- [ ] 5.0.0
- [ ] 4.6.2

Explanation: `~> 4.7` acepta la 4.7 y todas las versiones 4.x posteriores. Excluye la 5.0, porque una nueva versión mayor puede cambiar el comportamiento del código, y todo lo anterior a la 4.7.

## Variables sensibles

Una variable se declara con `sensitive = true`. ¿Qué afirmaciones son ciertas?

- [x] El plan muestra `(sensitive value)` en lugar del valor
- [x] Un valor de salida que la contenga también se debe marcar con `sensitive = true`
- [ ] Su valor se cifra en el estado

Explanation: `sensitive` solo mantiene el valor fuera de la pantalla. El estado lo guarda en texto plano, y por eso hay que proteger el estado como una contraseña.

## count y for_each

Se crearon tres contenedores con `count = length(var.workers)` a partir de la lista `["anna", "bo", "chen"]`, cada uno con el nombre de su entrada. Quitas `"anna"` de la lista. ¿Qué hace el plan?

- [ ] Destruye el contenedor de anna y deja los demás como están
- [x] Sustituye los contenedores de `[0]` y `[1]`, y destruye el de `[2]`
- [ ] Nada, porque el número de contenedores no forma parte del plan

Explanation: Con `count`, una dirección es una posición en la lista. Al quitar la primera entrada, todos los demás nombres suben un puesto, así que los contenedores de esas posiciones reciben nombres nuevos y se sustituyen. Con `for_each` sobre entradas con nombre, solo se destruiría el que se ha quitado.

## Mantener una contraseña fuera del código

¿Qué variable es la correcta para la contraseña de una base de datos?

- [ ] Un valor predeterminado, para que nadie tenga que escribirla

  ```terraform
  variable "db_password" {
    type    = string
    default = "hunter2"
  }
  ```

- [x] Sin valor predeterminado, marcada como sensible y definida con `TF_VAR_db_password`

  ```terraform
  variable "db_password" {
    type      = string
    sensitive = true
  }
  ```

Explanation: Un valor predeterminado forma parte del código, y Git lo conserva en el historial aunque lo borres. Sin valor predeterminado, el valor viene del entorno, o de los secretos de tu CI, y nunca entra en el repositorio.

## Estado remoto

¿Por qué guarda un equipo su estado en un backend remoto que admite bloqueo?

- [x] Todo el mundo trabaja con el mismo estado, y actualizado
- [x] Dos personas no pueden escribir el estado a la vez
- [ ] Hace que sea seguro hacer commit del estado en Git
- [ ] Elimina los secretos del estado

Explanation: Un backend remoto da a todos una única copia compartida, y el bloqueo hace que una segunda ejecución espere o falle con `Error acquiring the state lock`. El estado sigue conteniendo secretos, así que hay que restringir el acceso al backend.

## Planes guardados

Un pipeline ejecuta `terraform plan -out=tfplan`. Antes de que nadie lo aplique, otra persona del equipo aplica un cambio distinto. Después ejecutas `terraform apply tfplan`. ¿Qué pasa?

- [ ] Terraform aplica el plan guardado de todos modos
- [ ] Terraform hace un plan nuevo y lo aplica sin preguntar
- [x] Terraform se niega, porque el plan guardado está desfasado

Explanation: Un plan guardado solo es válido para el estado a partir del cual se hizo. Si el estado ha cambiado desde entonces, Terraform se detiene con `Saved plan is stale`, y tienes que hacer y revisar un plan nuevo.
