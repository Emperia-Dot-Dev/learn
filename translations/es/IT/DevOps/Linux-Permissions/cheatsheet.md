---
translationOf: 1eade9f8a2d7
title: Permisos de archivos en Linux
description: Lee, cambia y entiende rwx sin adivinar números.
tags: Linux, Línea de comandos, Seguridad
---

# Permisos de archivos en Linux

## Leer `ls -l`

```console
$ ls -l deploy.sh
-rwxr-x--- 1 amira devs 812 Mar  4 10:22 deploy.sh
```

| Parte | Significado |
| --- | --- |
| `-` | Tipo: `-` archivo, `d` directorio, `l` enlace |
| `rwx` | Lo que puede hacer el **propietario** (`amira`) |
| `r-x` | Lo que puede hacer el **grupo** (`devs`) |
| `---` | Lo que pueden hacer **todos los demás** |

## Qué permite cada letra

| | En un archivo | En un directorio |
| --- | --- | --- |
| `r` = 4 | Leer el contenido | Ver los nombres de lo que contiene |
| `w` = 2 | Cambiar el contenido | Crear, renombrar y borrar entradas |
| `x` = 1 | Ejecutarlo como programa | Entrar en él y acceder a lo que contiene |

> [!NOTE]
> Para borrar un archivo se necesita `w` en el **directorio**, no en el archivo.

## Los números son sumas

Suma los valores de cada grupo de tres: `rwx` = 4 + 2 + 1 = 7, `r-x` = 4 + 1 = 5.

| Modo | Letras | Uso habitual |
| --- | --- | --- |
| `644` | `rw-r--r--` | Archivos normales |
| `600` | `rw-------` | Claves privadas, secretos |
| `755` | `rwxr-xr-x` | Programas y directorios públicos |
| `700` | `rwx------` | Directorios privados, como `~/.ssh` |

## Cambiar los permisos

```bash
chmod 644 notes.txt        # set exactly rw-r--r--
chmod u+x deploy.sh        # let the owner run it
chmod go-w shared.txt      # group and others can no longer write
chmod -R u=rwX,go=rX site/ # capital X: execute on directories only
```

## Cambiar el propietario

```bash
sudo chown amira notes.txt         # new owner
sudo chown amira:devs notes.txt    # new owner and group
sudo chown -R www-data: /var/www   # recursive, with the owner's login group
```

## Cuando sigue diciendo «Permission denied»

1. `id` muestra quién eres y en qué grupos estás.
2. `namei -l /full/path/to/file` muestra los permisos de todos los directorios del camino. Necesitas `x` en cada uno.
3. Si te acaban de añadir a un grupo, el cambio solo se aplica cuando vuelves a iniciar sesión.

> [!WARNING]
> `chmod -R 777` nunca es la solución. Permite que todas las cuentas de la máquina cambien los archivos y oculta el problema real.
