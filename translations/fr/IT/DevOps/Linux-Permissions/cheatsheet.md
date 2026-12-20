---
translationOf: 1eade9f8a2d7
title: Permissions des fichiers sous Linux
description: Lire, modifier et comprendre rwx sans deviner les chiffres.
tags: Linux, Ligne de commande, Sécurité
---

# Permissions des fichiers sous Linux

## Lire la sortie de `ls -l`

```console
$ ls -l deploy.sh
-rwxr-x--- 1 amira devs 812 Mar  4 10:22 deploy.sh
```

| Partie | Signification |
| --- | --- |
| `-` | Type : `-` fichier, `d` répertoire, `l` lien |
| `rwx` | Ce que le **propriétaire** (`amira`) peut faire |
| `r-x` | Ce que le **groupe** (`devs`) peut faire |
| `---` | Ce que **tous les autres** peuvent faire |

## Ce que permet chaque lettre

| | Sur un fichier | Sur un répertoire |
| --- | --- | --- |
| `r` = 4 | Lire le contenu | Lister les noms qu’il contient |
| `w` = 2 | Modifier le contenu | Créer, renommer et supprimer des entrées |
| `x` = 1 | L’exécuter comme un programme | Y entrer et accéder à ce qu’il contient |

> [!NOTE]
> Pour supprimer un fichier, il faut `w` sur le **répertoire**, pas sur le fichier.

## Les chiffres sont des sommes

Additionnez les valeurs de chaque groupe de trois : `rwx` = 4 + 2 + 1 = 7, `r-x` = 4 + 1 = 5.

| Mode | Lettres | Usage typique |
| --- | --- | --- |
| `644` | `rw-r--r--` | Fichiers ordinaires |
| `600` | `rw-------` | Clés privées, secrets |
| `755` | `rwxr-xr-x` | Programmes et répertoires publics |
| `700` | `rwx------` | Répertoires privés, comme `~/.ssh` |

## Changer les permissions

```bash
chmod 644 notes.txt        # set exactly rw-r--r--
chmod u+x deploy.sh        # let the owner run it
chmod go-w shared.txt      # group and others can no longer write
chmod -R u=rwX,go=rX site/ # capital X: execute on directories only
```

## Changer le propriétaire

```bash
sudo chown amira notes.txt         # new owner
sudo chown amira:devs notes.txt    # new owner and group
sudo chown -R www-data: /var/www   # recursive, with the owner's login group
```

## Si vous voyez toujours « Permission denied »

1. `id` montre qui vous êtes et à quels groupes vous appartenez.
2. `namei -l /full/path/to/file` montre les permissions de chaque répertoire sur le chemin. Il vous faut `x` sur chacun d’eux.
3. L’ajout à un groupe ne prend effet qu’après une nouvelle connexion.

> [!WARNING]
> `chmod -R 777` n’est jamais la solution. Cette commande permet à tous les comptes de la machine de modifier les fichiers, et elle masque le vrai problème.
