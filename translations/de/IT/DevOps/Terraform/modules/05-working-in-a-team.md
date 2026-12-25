---
translationOf: 7b5d056fd89f
title: Im Team arbeiten
description: Teile den State sicher, prüfe jede Änderung automatisch und halte Secrets aus dem Repository heraus.
---

# Im Team arbeiten

Allein ist die State-Datei auf deinem Laptop kein Problem. Im Team schon: Alle hätten eine andere Kopie, und wenn zwei Personen gleichzeitig Änderungen anwenden, überschreiben sie gegenseitig ihre Arbeit. In dieser Lektion verlegst du den State an einen gemeinsamen Ort und lässt eine Pipeline jede Änderung prüfen.

## Remote State und Sperren

Ein **Backend** legt fest, wo der State aufbewahrt wird. Das Standard-Backend, `local`, ist die Datei, die du bisher verwendet hast. Teams verwenden ein entferntes Backend, zum Beispiel Cloud-Speicher bei AWS, Azure oder Google Cloud, HCP Terraform oder eine PostgreSQL-Datenbank. Ein gutes Backend **sperrt** außerdem den State: Solange eine Person `apply` ausführt, warten alle anderen.

Mit PostgreSQL in einem Container kannst du das ausprobieren. Tippe ein Passwort dafür ein und starte die Datenbank:

```bash
read -rs PGPASSWORD
export PGPASSWORD
docker run --detach --name tf-state --env POSTGRES_PASSWORD="$PGPASSWORD" --publish 5432:5432 postgres:18-alpine
```

Füge dem Block `terraform` in `providers.tf` einen leeren Block `backend` hinzu. Die Adresse kommt aus der Umgebungsvariablen `PG_CONN_STR` und das Passwort aus `PGPASSWORD`, der Code sagt also nichts darüber, wo der State liegt oder wie man sich anmeldet:

```terraform {2}
terraform {
  backend "pg" {}

  required_providers {
```

```bash
export PG_CONN_STR="postgres://postgres@localhost:5432/postgres?sslmode=disable"
terraform init -migrate-state
```

`init` findet deinen lokalen State und fragt `Do you want to copy existing state to the new backend?` Antworte mit `yes`. Ab jetzt liest und schreibt jeder Befehl den State in der Datenbank. `sslmode=disable` ist nur für eine Datenbank auf deinem eigenen Rechner vertretbar, eine gemeinsam genutzte muss TLS verwenden.

Die alte `terraform.tfstate` ist jetzt leer, aber `terraform.tfstate.backup` enthält noch eine vollständige Kopie, samt Passwort. Lösche beide Dateien.

Um die Sperre zu sehen, füge `terraform.tfvars` eine Website hinzu, führe `terraform apply` aus und lass es bei seiner Frage warten. Führe in einem zweiten Terminal mit denselben Umgebungsvariablen `terraform plan` aus:

```text
Error: Error acquiring the state lock

Error message: Workspace is already locked: default
Lock Info:
  ID:        cbab608f-9189-8cbe-6089-b40f9592aee6
...
Terraform acquires a state lock to protect the state from being written
by multiple users at the same time.
```

Hinterlässt ein abgestürzter Lauf eine Sperre, gibt `terraform force-unlock` mit der ID der Sperre sie frei. Verwende den Befehl nur, wenn du sicher bist, dass niemand mehr etwas ausführt.

## Formatieren und validieren

`terraform fmt` schreibt deine Dateien im Standardstil neu, damit es bei Reviews um den Inhalt geht und nicht um Leerzeichen. `terraform validate` prüft den Code, ohne eine API anzusprechen, und findet Tippfehler wie diesen:

```text
Error: Unsupported argument

  on main.tf line 15, in module "site":
  15:   prot  = each.value

An argument named "prot" is not expected here. Did you mean "port"?
```

## Pläne in der CI

Prüfe den Plan und wende dann genau das an, was du geprüft hast. `-out` speichert einen Plan in einer Datei, und `apply` mit dieser Datei fragt weder noch einmal nach noch tut es irgendetwas anderes:

```bash
terraform plan -out=tfplan
terraform apply tfplan
```

Hat sich der State in der Zwischenzeit geändert, weigert sich Terraform mit `Saved plan is stale`. Eine Plandatei enthält, wie der State, Secrets, also füge `tfplan` zu `.gitignore` hinzu.

Im Team prüft eine Pipeline jeden Pull Request, und wer das Review macht, liest den Plan neben dem Code. Mit GitHub Actions sieht das so aus:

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

`fmt -check` ändert nichts, es schlägt fehl, wenn eine Datei nicht formatiert ist. `-input=false` lässt Terraform fehlschlagen, statt auf eine Antwort zu warten, die niemand geben kann. Die Werte kommen aus den Secrets des Repositorys, so wie es auch die Zugangsdaten eines Cloud-Anbieters tun würden. Gib der Pipeline nur die Rechte, die sie braucht. Beim Planen wird die Infrastruktur nur *gelesen*, die Zugangsdaten für Pull Requests können also reine Leserechte haben, und erst der Job, der nach dem Merge die Änderungen anwendet, bekommt das Recht, etwas zu ändern.

## Secrets aus dem Code heraushalten

Schreib nie ein Passwort in eine `.tf`-Datei oder eine committete `.tfvars`-Datei: Git behält jede alte Version, später löschen hilft also nicht. Übergib Secrets über `TF_VAR_`-Variablen, die Secrets deiner CI oder einen Secret Manager. Und schütze den State wie die Secrets, die er enthält: Nur die Personen und Pipelines, die Terraform ausführen, sollten ihn lesen können.

## Probier es selbst

1. Führe `docker exec tf-state psql --username postgres --command 'select name from terraform_remote_state.states;'` aus. Was ist in der Datenbank gespeichert?
2. Speichere einen Plan mit `-out=tfplan`, wende eine andere Änderung an und führe dann `terraform apply tfplan` aus. Was sagt Terraform, und warum ist das sicherer?
3. Mach absichtlich die Einrückung einer Datei kaputt und führe `terraform fmt -check` aus. Führe dann `terraform fmt` aus und sieh dir die Datei noch einmal an.

Wenn du fertig bist, führe `terraform destroy` und dann `docker rm --force --volumes tf-state` aus. Prüfe danach mit dem [Abschlussquiz](../quizzes/final-quiz.md), was du gelernt hast.
