---
translationOf: 7b5d056fd89f
title: Trabajar en equipo
description: Comparte el estado de forma segura, comprueba cada cambio automáticamente y mantén los secretos fuera del repositorio.
---

# Trabajar en equipo

Si trabajas por tu cuenta, el archivo de estado en tu portátil está bien. En un equipo, no: cada persona tendría una copia distinta, y dos personas aplicando cambios a la vez sobrescribirían el trabajo de la otra. En esta lección llevas el estado a un lugar compartido, y dejas que un pipeline compruebe cada cambio.

## Estado remoto y bloqueo

Un **backend** decide dónde se guarda el estado. El predeterminado, `local`, es el archivo que has usado hasta ahora. Los equipos usan uno remoto: almacenamiento en la nube de AWS, Azure o Google Cloud, HCP Terraform o una base de datos PostgreSQL, entre otros. Un buen backend también **bloquea** el estado, para que mientras una persona ejecuta `apply`, todas las demás esperen.

Puedes probarlo con PostgreSQL en un contenedor. Escribe una contraseña para la base de datos e iníciala:

```bash
read -rs PGPASSWORD
export PGPASSWORD
docker run --detach --name tf-state --env POSTGRES_PASSWORD="$PGPASSWORD" --publish 5432:5432 postgres:18-alpine
```

Añade un bloque `backend` vacío al bloque `terraform` de `providers.tf`. La dirección sale de la variable de entorno `PG_CONN_STR` y la contraseña de `PGPASSWORD`, así que el código no dice nada de dónde está el estado ni de cómo iniciar sesión:

```terraform {2}
terraform {
  backend "pg" {}

  required_providers {
```

```bash
export PG_CONN_STR="postgres://postgres@localhost:5432/postgres?sslmode=disable"
terraform init -migrate-state
```

`init` encuentra tu estado local y pregunta `Do you want to copy existing state to the new backend?` Responde `yes`. A partir de ahora, todos los comandos leen y escriben el estado en la base de datos. `sslmode=disable` solo es aceptable para una base de datos en tu propia máquina; una compartida debe usar TLS.

El antiguo `terraform.tfstate` está ahora vacío, pero `terraform.tfstate.backup` todavía contiene una copia completa, con la contraseña incluida. Borra los dos archivos.

Para ver el bloqueo, añade un sitio a `terraform.tfvars`, ejecuta `terraform apply` y déjalo esperando en su pregunta. En una segunda terminal, con las mismas variables de entorno, ejecuta `terraform plan`:

```text
Error: Error acquiring the state lock

Error message: Workspace is already locked: default
Lock Info:
  ID:        cbab608f-9189-8cbe-6089-b40f9592aee6
...
Terraform acquires a state lock to protect the state from being written
by multiple users at the same time.
```

Si una ejecución que ha fallado deja un bloqueo, `terraform force-unlock` con el ID del bloqueo lo libera. Úsalo solo cuando tengas la certeza de que nadie sigue ejecutando nada.

## Formatear y validar

`terraform fmt` reescribe tus archivos con el estilo estándar, para que las revisiones traten del contenido y no de los espacios. `terraform validate` comprueba el código sin contactar con ninguna API, y detecta erratas como esta:

```text
Error: Unsupported argument

  on main.tf line 15, in module "site":
  15:   prot  = each.value

An argument named "prot" is not expected here. Did you mean "port"?
```

## Planes en CI

Revisa el plan y aplica exactamente lo que has revisado. `-out` guarda un plan en un archivo, y `apply` con ese archivo no vuelve a preguntar ni hace nada más:

```bash
terraform plan -out=tfplan
terraform apply tfplan
```

Si el estado ha cambiado entretanto, Terraform se niega con `Saved plan is stale`. Un archivo de plan contiene secretos, igual que el estado, así que añade `tfplan` a `.gitignore`.

En un equipo, un pipeline comprueba cada pull request, y los revisores leen el plan junto al código. Con GitHub Actions:

```yaml title=".github/workflows/terraform.yml"
name: Terraform

on:
  pull_request:

permissions:
  contents: read

jobs:
  plan:
    runs-on: ubuntu-latest
    env:
      PG_CONN_STR: ${{ secrets.PG_CONN_STR }}
      PGPASSWORD: ${{ secrets.PGPASSWORD }}
      TF_VAR_db_password: ${{ secrets.DB_PASSWORD }}
    steps:
      - uses: actions/checkout@v7
      - uses: hashicorp/setup-terraform@v4
        with:
          terraform_version: 1.17.3
      - run: terraform fmt -check -recursive
      - run: terraform init -input=false
      - run: terraform validate
      - run: terraform plan -input=false
```

`fmt -check` no cambia nada; falla si un archivo no tiene el formato correcto. `-input=false` hace que Terraform falle en lugar de esperar una respuesta que nadie puede dar. Los valores salen de los secretos del repositorio, igual que saldrían las credenciales de un proveedor de nube. Da al pipeline solo el acceso que necesita. Hacer un plan solo *lee* la infraestructura, así que las credenciales que se usan para los pull requests pueden ser de solo lectura, y solo el job que aplica, después de la fusión, recibe permiso para cambiar cosas.

## Mantén los secretos fuera del código

Nunca escribas una contraseña en un archivo `.tf` ni en un archivo `.tfvars` del que hagas commit: Git conserva todas las versiones antiguas, así que borrarla después no sirve de nada. Pasa los secretos con variables `TF_VAR_`, con los secretos de tu CI o con un gestor de secretos. Y protege el estado como los secretos que contiene: solo las personas y los pipelines que ejecutan Terraform deberían poder leerlo.

## Pruébalo tú

1. Ejecuta `docker exec tf-state psql --username postgres --command 'select name from terraform_remote_state.states;'`. ¿Qué se guarda en la base de datos?
2. Guarda un plan con `-out=tfplan`, aplica un cambio distinto y después ejecuta `terraform apply tfplan`. ¿Qué dice Terraform, y por qué es más seguro así?
3. Estropea a propósito la sangría de un archivo y ejecuta `terraform fmt -check`. Después ejecuta `terraform fmt` y vuelve a mirar el archivo.

Cuando termines, ejecuta `terraform destroy` y después `docker rm --force --volumes tf-state`. Luego comprueba lo que has aprendido con el [cuestionario final](../quizzes/final-quiz.md).
