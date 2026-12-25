---
translationOf: 25b8d77caad5
title: اختبر فهمك
description: خمسة أسئلة عن العناقيد وPods وDeployments.
---

## Question 1

أنشأت Pod من `pod.yaml`، دون Deployment، ثم حذفته بالأمر `kubectl delete pod hello`. ماذا يحدث بعد ذلك؟

- [ ] ينشئ Kubernetes واحدًا جديدًا، لأن Pods تُصلح نفسها
- [ ] يعيد kubelet تشغيله على العقدة نفسها
- [x] لا شيء: اختفى Pod إلى أن تطبّق الملف من جديد

Explanation: يعيد kubelet تشغيل *الحاوية* التي تتعطل داخل Pod ما زال موجودًا. أما استبدال Pod حُذف، أو ضاع مع عقدته (node)، فهو مهمة متحكم (controller) مثل ReplicaSet الذي يقف خلف Deployment. وPod الذي يعمل وحده ليس له مالك كهذا.

## Question 2

أي مما يلي ينتمي إلى مستوى التحكم (control plane)؟

- [x] خادم API
- [x] المجدول (scheduler)
- [x] etcd
- [ ] kubelet
- [ ] بيئة تشغيل الحاويات (container runtime)

Explanation: يحفظ مستوى التحكم الحالة المرغوبة (etcd)، ويستقبل كل الطلبات (خادم API)، ويقرر أين تعمل Pods (المجدول). أما kubelet وبيئة تشغيل الحاويات فيعملان على كل عقدة، حيث يشغّلان الحاويات ويراقبانها.

## Question 3

كيف يعرف ReplicaSet أي Pods هو مسؤول عنها؟

- [ ] ببداية أسمائها
- [x] بتسمياتها (labels)، التي يجب أن تطابق المحدِّد (selector) الخاص به
- [ ] بالعقدة التي تعمل عليها

Explanation: يظهر اسم ReplicaSet في أسماء Pods لمساعدة البشر على قراءتها فقط. أما Kubernetes فيعتمد على التسميات: المحدِّد `app: web` يعني «Pods التي تحمل التسمية `app: web`». ولهذا أيضًا يجب أن يطابق المحدِّد التسميات الموجودة في القالب.

## Question 4

نفّذت `kubectl scale deployment web --replicas=5`، لكن `deployment.yaml` ما زال يقول `replicas: 3`. ماذا يحدث عند تنفيذ `kubectl apply --filename deployment.yaml` في المرة التالية؟

- [ ] لا شيء: يُبقي العنقود 5 Pods، لأن آخر أمر هو الذي يُعتمد
- [x] يعود Deployment إلى 3 Pods
- [ ] يرفض kubectl الملف، لأنه يخالف ما في العنقود

Explanation: يجعل `apply` العنقود مطابقًا للملف، والملف يقول 3. غيّر الملف أولًا، ولن تحتاج أبدًا إلى تذكّر ما غيّرته يدويًا.

## Question 5

طبّقت على الصورة وسمًا (tag) جديدًا غير موجود. أي العبارات التالية صحيحة؟

- [x] تظهر على Pods الجديدة الحالة `ErrImagePull` أو `ImagePullBackOff`
- [x] تستمر معظم Pods القديمة في العمل والإجابة عن الطلبات
- [ ] يوقف Kubernetes كل Pods القديمة أولًا، فيتوقف التطبيق
- [x] يعيد `kubectl rollout undo deployment/web` الإصدار السابق

Explanation: يستبدل التحديث التدريجي (rolling update) بضعة Pods في كل مرة، ولا يزيل القديمة منها إلا إذا توفر عدد كافٍ من Pods. وعندما لا تبدأ Pods الجديدة أبدًا، يتوقف التحديث في منتصف الطريق، ويستمر الإصدار القديم في الخدمة. وبعد `undo`، أعد الإصدار الذي يعمل إلى الملف أيضًا.
