---
title: HTTP status codes
description: Do you know your 401 from your 403? Seven questions from everyday API work.
author: Emperia Dot Dev
level: Beginner
duration: 5 minutes
license: CC BY 4.0
tags: HTTP, Web, API
---

The first digit gives the family: `2xx` success, `3xx` look elsewhere, `4xx` the request is at fault, `5xx` the server is at fault.

## Question 1

A `POST` request created a new user. Which status fits best?

- [ ] `200 OK`
- [x] `201 Created`
- [ ] `204 No Content`

Explanation: `201` says that something new exists, ideally with its address in the `Location` header.

## Question 2

The request has no valid credentials at all. Which status should the API return?

- [x] `401 Unauthorized`
- [ ] `403 Forbidden`
- [ ] `404 Not Found`

Explanation: Despite its name, `401` means *not authenticated*: we do not know who you are. `403` means we know, and the answer is still no.

## Question 3

A page has moved for good. Which status tells browsers and search engines to use the new address from now on?

- [x] `301 Moved Permanently`
- [ ] `302 Found`
- [ ] `304 Not Modified`

Explanation: `302` is temporary. `304` is about caching: the copy you already have is still current.

## Question 4

Which of these mean that the *client* should change something before trying again?

- [x] `400 Bad Request`
- [ ] `500 Internal Server Error`
- [x] `422 Unprocessable Content`
- [ ] `503 Service Unavailable`

Explanation: `4xx` codes point at the request. After a `5xx`, the very same request may succeed later.

## Question 5

An API answers `429`. What should a well-behaved client do?

- [ ] Retry immediately, in a loop
- [x] Wait, respecting `Retry-After` if it is present
- [ ] Ask the user to log in again

Explanation: `429 Too Many Requests` is a rate limit. Retrying at once makes it worse.

## Question 6

A request fails inside your own code because of an unhandled exception. Which status is honest?

- [ ] `200` with `{ "error": "..." }`
- [ ] `400 Bad Request`
- [x] `500 Internal Server Error`

Explanation: Monitoring, caches and clients all trust the status code. An error sent with `200` is invisible to them.

## Question 7

An API answers `418`. What should the client do?

- [ ] Retry later
- [ ] Verify the server status
- [x] Other

Explanation: `418` means *"I'm a teapot."* You can read more on [MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/418).
