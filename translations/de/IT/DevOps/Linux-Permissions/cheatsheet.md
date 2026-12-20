---
translationOf: 1eade9f8a2d7
title: Dateirechte unter Linux
description: rwx lesen, ändern und verstehen, ohne bei den Zahlen zu raten.
tags: Linux, Kommandozeile, Sicherheit
---

# Dateirechte unter Linux

## Die Ausgabe von `ls -l` lesen

```console
$ ls -l deploy.sh
-rwxr-x--- 1 amira devs 812 Mar  4 10:22 deploy.sh
```

| Teil | Bedeutung |
| --- | --- |
| `-` | Typ: `-` Datei, `d` Verzeichnis, `l` Link |
| `rwx` | Was der **Eigentümer** (`amira`) darf |
| `r-x` | Was die **Gruppe** (`devs`) darf |
| `---` | Was **alle anderen** dürfen |

## Was jeder Buchstabe erlaubt

| | Bei einer Datei | Bei einem Verzeichnis |
| --- | --- | --- |
| `r` = 4 | Den Inhalt lesen | Die Namen darin auflisten |
| `w` = 2 | Den Inhalt ändern | Einträge anlegen, umbenennen und löschen |
| `x` = 1 | Sie als Programm ausführen | Hineinwechseln und erreichen, was darin liegt |

> [!NOTE]
> Um eine Datei zu löschen, brauchst du `w` für das **Verzeichnis**, nicht für die Datei.

## Zahlen sind Summen

Addiere die Werte in jeder Dreiergruppe: `rwx` = 4 + 2 + 1 = 7, `r-x` = 4 + 1 = 5.

| Modus | Buchstaben | Typische Verwendung |
| --- | --- | --- |
| `644` | `rw-r--r--` | Gewöhnliche Dateien |
| `600` | `rw-------` | Private Schlüssel, geheime Daten |
| `755` | `rwxr-xr-x` | Programme und öffentliche Verzeichnisse |
| `700` | `rwx------` | Private Verzeichnisse wie `~/.ssh` |

## Rechte ändern

```bash
chmod 644 notes.txt        # set exactly rw-r--r--
chmod u+x deploy.sh        # let the owner run it
chmod go-w shared.txt      # group and others can no longer write
chmod -R u=rwX,go=rX site/ # capital X: execute on directories only
```

## Eigentümer und Gruppe ändern

```bash
sudo chown amira notes.txt         # new owner
sudo chown amira:devs notes.txt    # new owner and group
sudo chown -R www-data: /var/www   # recursive, with the owner's login group
```

## Wenn trotzdem noch „Permission denied“ erscheint

1. `id` zeigt, wer du bist und zu welchen Gruppen du gehörst.
2. `namei -l /full/path/to/file` zeigt die Rechte jedes Verzeichnisses auf dem Weg dorthin. Du brauchst `x` für jedes davon.
3. Eine neue Gruppenzugehörigkeit gilt erst, wenn du dich neu angemeldet hast.

> [!WARNING]
> `chmod -R 777` ist nie die Lösung. Damit kann jedes Konto auf dem Rechner die Dateien ändern, und das eigentliche Problem bleibt verborgen.
