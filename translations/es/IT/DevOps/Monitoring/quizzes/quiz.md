---
translationOf: 8cd80ab92f3a
title: Comprueba lo que has entendido
description: Cinco preguntas sobre métricas, recopilación, tipos de métrica y etiquetas.
---

## Métricas o logs

Quieres una alerta cuando fallen más del 2 % de los pagos. ¿Qué debería registrar el servicio de pagos?

- [x] Un contador de pagos, con una etiqueta para el resultado
- [ ] Una línea de log por cada pago fallido, con el identificador del cliente
- [ ] Una traza de cada pago

Explanation: «¿Cuántos hay, y cuántos han fallado?» es una pregunta para las métricas. Un contador cuesta lo mismo haya los pagos que haya, y Prometheus puede compararlo con un umbral cada pocos segundos. Las líneas de log sirven para averiguar *por qué* ha fallado un pago concreto, pero contarlas obliga a guardar y buscar un texto que crece con cada pago.

## Un target se cae

Un target deja de responder. ¿Qué registra Prometheus?

- [ ] Nada: es el target el que tiene que informar del problema
- [x] El valor 0 en la serie `up` de ese target
- [ ] Los últimos valores de las métricas del target, hasta que vuelva

Explanation: Prometheus tira de los datos, así que él mismo se da cuenta de que la recopilación ha fallado y guarda el resultado en `up`. Las demás series del target se marcan como obsoletas y desaparecen de las consultas, en lugar de mostrar valores antiguos como si fueran actuales.

## Recopilar de otro contenedor

En `prometheus/prometheus.yml`, ¿qué target permite a Prometheus recopilar las métricas del servicio `node-exporter` del mismo archivo de Compose?

- [ ] `localhost:9100`
- [x] `node-exporter:9100`
- [ ] `http://localhost:9100/metrics`

Explanation: Dentro del contenedor de Prometheus, `localhost` es el propio Prometheus. En la red de Compose, el nombre de cada servicio es un nombre de host, así que el target es el nombre del servicio y el puerto. Un target no lleva `http://` ni ruta: `/metrics` es la predeterminada.

## Contador o gauge

¿Cuáles de estos deberían ser contadores?

- [x] El número de solicitudes respondidas desde que arrancó el programa
- [x] El número de bytes enviados
- [ ] La memoria en uso
- [ ] El número de solicitudes que se están respondiendo ahora mismo

Explanation: Un contador solo sube, así que encaja con las cosas que ocurren. La memoria en uso y las solicitudes en curso también vuelven a bajar, y eso las convierte en gauges, aunque la última trate de solicitudes.

## Etiquetas

¿Qué etiquetas de `http_requests_total` podrían hacer que el número de series se dispare?

- [x] `user_id`
- [x] `url`, con la ruta y la cadena de consulta tal como se solicitaron
- [ ] `code`, el código de estado HTTP
- [ ] `method`, como `GET` o `POST`

Explanation: Cada combinación distinta de valores de etiquetas es una serie aparte. Los códigos de estado y los métodos tienen un puñado de valores. Los identificadores de usuario y las URL en bruto no tienen límite, ya que cada usuario, o cada bot que prueba una dirección nueva, añade una serie. Los detalles como estos van en los logs.
