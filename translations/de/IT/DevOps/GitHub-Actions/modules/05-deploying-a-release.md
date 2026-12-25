---
translationOf: 48cbafc40b86
title: Ein Release deployen
description: Bewahre die Nachweise jedes Laufs auf, führe nie zwei Deployments gleichzeitig aus und stelle eine menschliche Freigabe vor den Produktivbetrieb.
---

# Ein Release deployen

Ein veröffentlichtes Image ist noch keine laufende Anwendung. In dieser letzten Lektion deployt ein Push eines Versions-Tags das Image in den Produktivbetrieb, ein Deployment nach dem anderen und erst, nachdem jemand es freigegeben hat. Zuerst sorgst du dafür, dass jeder Lauf Nachweise hinterlässt, die du dir ansehen kannst.

## Die Testberichte aufbewahren

Dateien auf einem Runner verschwinden mit ihm. Ein **Artefakt** ist eine Datei, die ein Job im Lauf speichert, damit du sie auf der Übersichtsseite des Laufs herunterladen kannst. Ersetze den Schritt `npm test` des Test-Jobs durch diese beiden Schritte:

```yaml title=".github/workflows/ci.yml"
      - name: Run the tests
        run: |
          node --test \
            --test-reporter=spec --test-reporter-destination=stdout \
            --test-reporter=junit --test-reporter-destination=junit.xml
      - name: Keep the test report
        if: ${{ !cancelled() }}
        uses: actions/upload-artifact@v7
        with:
          name: test-report-node-${{ matrix.node-version }}
          path: junit.xml
          retention-days: 14
```

Der erste Reporter schreibt wie bisher ins Log, und der zweite schreibt eine JUnit-XML-Datei, ein Format, das viele Werkzeuge lesen können. Die Namen von Artefakten müssen innerhalb eines Laufs eindeutig sein, deshalb hängt jeder Matrix-Job seine Node.js-Version an den Namen an. GitHub bewahrt Artefakte 90 Tage lang auf, wenn du nicht weniger verlangst.

Ein Schritt läuft normalerweise nur, wenn jeder Schritt davor erfolgreich war. Der Bericht ist aber gerade dann am wichtigsten, wenn ein Test fehlgeschlagen ist. Deshalb lädt `!cancelled()` ihn in jedem Fall hoch, außer bei einem abgebrochenen Lauf.

## Ein Lauf nach dem anderen

Pushe zweimal kurz hintereinander, und zwei Läufe starten nebeneinander. Bei einem Pull Request ist der ältere Lauf verschwendet, weil sein Commit schon veraltet ist. Zwei gleichzeitige Deployments sind schlimmer: Sie liefern sich ein Wettrennen, und das ältere wird vielleicht als letztes fertig. Füge Folgendes auf der obersten Ebene von `ci.yml` hinzu, neben `permissions:`:

```yaml title=".github/workflows/ci.yml"
concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' }}
```

Läufe in derselben **Gruppe** laufen nie gleichzeitig. Die Gruppe kombiniert hier den Namen des Workflows mit der Ref, also hat jeder Pull Request, jeder Branch und jedes Tag eine eigene. Ein neuer Lauf wartet, bis der aktuelle fertig ist, und kommt in der Zwischenzeit ein dritter hinzu, wird der wartende abgebrochen, denn nur der neueste lohnt sich. Bei Pull Requests stoppt `cancel-in-progress` den aktuellen Lauf sofort. Auf `main` bleibt es `false`, damit kein Lauf mitten im Veröffentlichen eines Images abgebrochen wird.

## Umgebungen und Freigaben

Eine **Umgebung** (Environment) ist ein benanntes Ziel für Deployments mit eigenen Regeln. Erstelle unter **Settings > Environments > New environment** eine Umgebung namens `production` und dann:

- Füge unter **Required reviewers** dich selbst hinzu oder die Personen, die ein Deployment freigeben dürfen. Eine Freigabe genügt.
- Wähle unter **Deployment branches and tags** die Option **Selected branches and tags** und füge eine Tag-Regel für `v*` hinzu, damit nichts anderes hier deployen kann.
- Füge unter **Environment secrets** das Secret `DEPLOY_HOOK_URL` hinzu und lösche es aus den Repository-Secrets, falls du es in Lektion 3 angelegt hast. Nur Jobs, die die Umgebung verwenden, können es lesen, und erst, wenn ihre Regeln erfüllt sind.

> [!NOTE]
> In den Tarifen Free, Pro und Team von GitHub steht die Einstellung Required reviewers nur für öffentliche Repositorys zur Verfügung.

## Der Deploy-Job

Füge diesen Job nach `image` hinzu:

```yaml title=".github/workflows/ci.yml"
  deploy:
    needs: image
    if: startsWith(github.ref, 'refs/tags/v')
    runs-on: ubuntu-latest
    environment: production
    concurrency: production
    steps:
      - name: Trigger the deploy
        env:
          DEPLOY_HOOK_URL: ${{ secrets.DEPLOY_HOOK_URL }}
        run: curl --fail --silent --show-error --request POST "$DEPLOY_HOOK_URL"
```

- Das `if:` lässt ihn nur bei Tags laufen, die mit `v` beginnen. Ein Push auf `main` veröffentlicht ein Image, deployt aber nichts.
- `environment: production` wendet die Regeln der Umgebung an. Der Job wartet, bis eine berechtigte Person den Lauf öffnet und auf **Review deployments** und dann auf **Approve and deploy** klickt. Erst danach erreichen die Secrets der Umgebung den Job.
- `concurrency: production` steckt jedes Deployment in eine einzige Gruppe, egal mit welchem Tag, damit sich nie zwei überschneiden.
- Viele Hosting-Dienste geben dir einen geheimen *Deploy-Hook*: eine URL, die sie das neueste Image herunterladen und die Anwendung neu starten lässt. Wenn du noch kein Ziel zum Deployen hast, ersetze den Befehl beim Üben durch `echo "Deploying $GITHUB_REF_NAME"`.

## Ein Release ausliefern

```bash
git tag v1.0.0
git push origin v1.0.0
```

Der Lauf testet den getaggten Commit, veröffentlicht das Image als `1.0.0` und `latest` und hält dann beim Deploy-Job an, bis jemand ihn freigibt. Die Seite **Deployments** des Repositorys listet jedes Deployment auf, sodass du immer siehst, welche Version wann ausgeliefert wurde.

Du kannst den [vollständigen Workflow herunterladen](../ci.yml), den dieser Kurs aufgebaut hat, und ihn mit deinem vergleichen.

## Probier es selbst

1. Öffne einen Pull Request und pushe innerhalb weniger Sekunden zweimal darauf. Was passiert mit dem ersten Lauf?
2. Pushe das Tag `v1.0.0` und gib das Deployment frei. Welche Tags hat das Image jetzt?
3. Pushe ein Tag namens `test-1`. Läuft der Workflow überhaupt, und warum?

Als Nächstes: [das Abschlussquiz](../quizzes/final-quiz.md).
