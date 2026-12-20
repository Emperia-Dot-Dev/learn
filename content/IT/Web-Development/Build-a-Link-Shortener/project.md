---
title: Build a link shortener
description: A small project with real decisions in it, covering an API, a database, redirects and abuse.
author: Emperia Dot Dev
level: Intermediate
duration: 1 to 2 weekends
license: CC BY 4.0
tags: Web, API, SQL, Project
prerequisites:
  - A backend language you can write a small API in
  - Basic SQL
---

# Build a link shortener

Turn `https://example.com/a/very/long/address` into `sho.rt/x7Kq2`. It sounds trivial, which makes it a good project: the first version takes an afternoon, and the interesting questions start right after.

## What you will build

| Request | Response |
| --- | --- |
| `POST /links` with `{ "url": "..." }` | `201` with the short code |
| `GET /:code` | A redirect to the original address |
| `GET /links/:code/stats` | The number of visits |

Use any language and database.

## Milestone 1: it works

Store the links in one table:

```sql
CREATE TABLE links (
    code       TEXT PRIMARY KEY,
    url        TEXT NOT NULL,
    visits     INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

**Done when** you can create a link with `curl`, open it in a browser and arrive at the right place.

## Milestone 2: it refuses bad input

- Only accept `http:` and `https:` addresses. What could go wrong with `javascript:`?
- Return `400` with a useful message for invalid input, and `404` for unknown codes.
- Limit the length of the address.

**Done when** every bad request you can think of gets a clear answer and none of them crashes the server.

## Milestone 3: the codes are good

With 62 characters (`a-z`, `A-Z`, `0-9`) and $n$ positions there are $62^n$ codes. For $n = 6$ that is about 57 billion.

Random codes can still collide long before they run out. Let the database decide: insert, and try again if the primary key already exists.

> [!IMPORTANT]
> Do not check for the code first and insert afterwards. Two requests can pass the check at the same moment.

**Done when** you have forced a collision in a test and the API handled it.

## Milestone 4: counting visits

```sql
UPDATE links SET visits = visits + 1 WHERE code = $1 RETURNING url;
```

Why is this better than reading the number, adding one and writing it back? Then look at your redirect. With a `301`, browsers remember the target and stop asking you. Which status code do you need if every visit should count?

**Done when** a hundred parallel requests add exactly one hundred visits.

## Going further

- Links that expire
- Custom codes, with a list of reserved words
- A rate limit per IP address
- Package it with [Docker Compose](../../DevOps/Docker/modules/04-docker-compose.md)

## Questions to answer in your README

1. Why did you choose this database?
2. What happens if someone shortens a link to your own shortener?
3. What would break first with a thousand times the traffic?
