---
title: Linux file permissions
description: Read, change and reason about rwx without guessing at numbers.
author: Emperia Dot Dev
level: Beginner
license: CC BY 4.0
tags: Linux, Command line, Security
---

# Linux file permissions

## Reading `ls -l`

```console
$ ls -l deploy.sh
-rwxr-x--- 1 amira devs 812 Mar  4 10:22 deploy.sh
```

| Part | Meaning |
| --- | --- |
| `-` | Type: `-` file, `d` directory, `l` link |
| `rwx` | What the **owner** (`amira`) may do |
| `r-x` | What the **group** (`devs`) may do |
| `---` | What **everyone else** may do |

## What each letter allows

| | On a file | On a directory |
| --- | --- | --- |
| `r` = 4 | Read the contents | List the names inside |
| `w` = 2 | Change the contents | Create, rename and delete entries |
| `x` = 1 | Run it as a program | Enter it and reach what is inside |

> [!NOTE]
> Deleting a file needs `w` on the **directory**, not on the file.

## Numbers are sums

Add the values for each group of three: `rwx` = 4 + 2 + 1 = 7, `r-x` = 4 + 1 = 5.

| Mode | Letters | Typical use |
| --- | --- | --- |
| `644` | `rw-r--r--` | Ordinary files |
| `600` | `rw-------` | Private keys, secrets |
| `755` | `rwxr-xr-x` | Programs and public directories |
| `700` | `rwx------` | Private directories, such as `~/.ssh` |

## Changing permissions

```bash
chmod 644 notes.txt        # set exactly rw-r--r--
chmod u+x deploy.sh        # let the owner run it
chmod go-w shared.txt      # group and others can no longer write
chmod -R u=rwX,go=rX site/ # capital X: execute on directories only
```

## Changing ownership

```bash
sudo chown amira notes.txt         # new owner
sudo chown amira:devs notes.txt    # new owner and group
sudo chown -R www-data: /var/www   # recursive, with the owner's login group
```

## When it still says "Permission denied"

1. `id` shows who you are and which groups you are in.
2. `namei -l /full/path/to/file` shows the permissions of every directory on the way. You need `x` on each.
3. New group membership only applies after logging in again.

> [!WARNING]
> `chmod -R 777` is never the fix. It lets every account on the machine change the files, and hides the real problem.
