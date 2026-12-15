---
title: Check your understanding
description: Five questions on images, containers and everyday commands.
type: quiz
order: 1
---

## Question 1

What is Docker?

- [ ] A programming language
- [x] A containerization platform
- [ ] An operating system
- [ ] A database

Explanation: Docker builds, distributes and runs applications in containers.

## Question 2

Which command lists running containers?

- [ ] `docker images`
- [x] `docker ps`
- [ ] `docker build`
- [ ] `docker pull`

Explanation: `docker ps` shows running containers only. Add `--all` to include stopped ones.

## Question 3

You start a container with `--publish 8080:80`. Which address do you open in the browser on your own machine?

- [x] `http://localhost:8080`
- [ ] `http://localhost:80`
- [ ] `http://localhost:8080:80`

Explanation: The order is **host:container**. Port 8080 on your machine is forwarded to port 80 inside the container.

## Question 4

A container wrote files to its own file system. You run `docker rm` on it. What happens to the files?

- [ ] They are moved to a volume
- [ ] They stay in the image
- [x] They are deleted with the container

Explanation: The writable layer belongs to the container. Use a volume for anything that must survive it.

## Question 5

Which of these are true for containers but **not** for virtual machines?

- [x] They share the kernel of the host
- [x] They usually start in under a second
- [ ] They isolate software from the host
- [ ] They boot their own operating system

Explanation: Both isolate software. Only containers do it without booting a separate kernel, which is what makes them quick and small.
