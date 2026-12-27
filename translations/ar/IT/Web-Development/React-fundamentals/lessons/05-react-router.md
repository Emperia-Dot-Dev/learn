---
translationOf: 4edefebf2714
title: التوجيه من جهة العميل باستخدام React Router
description: اضبط المسارات والتخطيطات المتداخلة ومعاملات URL الديناميكية وصفحات الخطأ والتنقل البرمجي، واختبر الموجّه.
duration: 45 دقيقة
---

تمثّل الأمثلة التالية موقعًا لفعالية، فيه صفحة رئيسية، ودليل لأعضاء اللجنة، ومحاور للفعالية.

## 1. التوجيه من جهة العميل

تطبيقات الصفحة الواحدة (single-page applications) تحتاج هي أيضًا إلى عدة صفحات عرض، لكل منها عنوان URL خاص بها.

- **الموقع متعدد الصفحات:** كل نقرة على رابط تطلب من الخادم مستند HTML جديدًا، ويعيد المتصفح تحميل الصفحة.
- **التوجيه من جهة العميل (client-side routing):** تعترض JavaScript النقرة، وتحدّث عنوان URL عبر **History API** في المتصفح، وتبدّل مكوّنات React على الشاشة دون إعادة تحميل كاملة.
- **ملاحظة عن إمكانية الوصول:** التحميل الكامل للصفحة يخبر قارئات الشاشة بوصول صفحة جديدة. أما التوجيه من جهة العميل فلا يرسل هذه الإشارة، ولا ينقل React Router التركيز (focus) بدلًا منك، لذا فكّر في نقله إلى العنوان الرئيسي للصفحة الجديدة بعد كل تنقل.

**React Router** هي مكتبة التوجيه المعتمدة في React. تربط فيها مسارات URL بالمكوّنات التي يجب أن تُعرض لها.

## 2. إضافة موجّه (router)

ثبّت الحزمة:

```bash
npm install react-router
```

اضبط الموجّه في `main.jsx`:

```jsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router";

import Home from "./Home";
import Committee from "./Committee";

const router = createBrowserRouter([
  { path: "/", element: <Home /> },
  { path: "committee", element: <Committee /> },
]);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
);
```

يحتاج كل كائن مسار (route) إلى `path` و`element`. يبني `createBrowserRouter` الموجّه من المصفوفة، ويركّبه `RouterProvider` في التطبيق.

## 3. `Link` بدلًا من `<a>`

الوسم العادي `<a href="...">` يجعل المتصفح يعيد تحميل الصفحة بالكامل. استخدم `Link` من `react-router` للتنقل داخل التطبيق:

```jsx
import { Link } from "react-router";

const Home = () => {
  return (
    <nav>
      <Link to="/committee">Meet the committee</Link>
    </nav>
  );
};

export default Home;
```

## 4. المسارات المتداخلة وOutlet والمسارات الافتراضية

**المسارات المتداخلة** (nested routes) تعرض صفحات فرعية داخل تخطيط (layout) أب مشترك، فتبقى أشرطة التنقل أو رؤوس الصفحات في مكانها، ولا يتغير إلا المحتوى الداخلي.

```jsx
{
  path: "tracks",
  element: <Tracks />,
  children: [
    { index: true, element: <TracksOverview /> },  // matches /tracks
    { path: "workshops", element: <Workshops /> }, // matches /tracks/workshops
    { path: "hackathon", element: <Hackathon /> }, // matches /tracks/hackathon
  ],
}
```

يحدد الأب المكان الذي يُعرض فيه الابن النشط باستخدام `<Outlet />`:

```jsx
import { Outlet } from "react-router";

const Tracks = () => {
  return (
    <div>
      <h1>Tracks</h1>
      <Outlet />
    </div>
  );
};

export default Tracks;
```

- **مسارات الأبناء** لا تبدأ بشرطة مائلة (`"workshops"` وليس `"/workshops"`).
- **`index: true`** يحدد المسار الافتراضي (index route)، أي الابن الذي يُعرض عند مسار الأب بالضبط.

## 5. المقاطع الديناميكية (معاملات URL)

ضع نقطتين (`:`) قبل مقطع من المسار ليطابق قيمًا متغيرة:

```jsx
{ path: "committee/:name", element: <Member /> }
```

واقرأ المعامل المطابَق داخل المكوّن باستخدام `useParams()`:

```jsx
import { useParams } from "react-router";

const Member = () => {
  const { name } = useParams();

  return <h1>{name}</h1>;
};

export default Member;
```

> [!WARNING]
> يطابق `/committee/:name` العنوانين `/committee/ali` و`/committee/sara`، لكنه **لا** يطابق `/committee` وحده. فإذا لم يكن هناك مسار مستقل `"committee"` (أو ابن افتراضي)، تنتهي زيارة `/committee` بصفحة الخطأ.

## 6. التعامل مع العناوين غير المعروفة

استخدم `errorElement` لعرض صفحة بديلة لطيفة عندما لا يطابق أي مسار (أو عندما يرمي مسار خطأ):

```jsx
import { Link } from "react-router";

const ErrorPage = () => {
  return (
    <div>
      <h1>This page doesn't exist.</h1>
      <Link to="/">Back to the home page</Link>
    </div>
  );
};

export default ErrorPage;
```

```jsx
{
  path: "/",
  element: <Home />,
  errorElement: <ErrorPage />,
}
```

## 7. نقل المسارات إلى `routes.jsx`

انقل قائمة المسارات إلى وحدة (module) مستقلة:

```jsx
// routes.jsx
import Home from "./Home";
import Member from "./Member";
import ErrorPage from "./ErrorPage";

const routes = [
  { path: "/", element: <Home />, errorElement: <ErrorPage /> },
  { path: "committee/:name", element: <Member /> },
];

export default routes;
```

```jsx
// main.jsx
import { createBrowserRouter } from "react-router";
import routes from "./routes";

const router = createBrowserRouter(routes);
```

> [!TIP]
> فصل `routes.jsx` يُبقي `main.jsx` نظيفًا، ويتيح لاختباراتك أن تستورد إعدادات المسارات نفسها تمامًا لبناء موجّه اختبار في الذاكرة.

## 8. تمرير حالة الأب عبر `Outlet`

عندما يحمل التخطيط الأب حالة تحتاج إليها المسارات الأبناء، مرّرها عبر `<Outlet context={...} />`:

```jsx
// Layout.jsx
import { useState } from "react";
import { Outlet } from "react-router";

const Layout = () => {
  const [members, setMembers] = useState([]);

  return <Outlet context={{ members, setMembers }} />;
};

export default Layout;
```

واقرأ هذه القيمة داخل أي مسار متداخل باستخدام `useOutletContext()`:

```jsx
import { useOutletContext } from "react-router";

const MemberList = () => {
  const { members } = useOutletContext();

  return <p>{members.length} members</p>;
};

export default MemberList;
```

ولمشاركة الحالة بين أجزاء لا علاقة بينها في شجرة المكوّنات، خارج عناصر Outlet في الموجّه، يوفر React أيضًا **Context API** المدمجة فيه.

## 9. المسارات المحمية والتنقل البرمجي

**التنقل من الشيفرة:** يعيد `useNavigate()` دالة تغيّر عنوان URL بعد اكتمال فعل ما، مثل إرسال نموذج تسجيل الدخول:

```jsx
import { useNavigate } from "react-router";

const LoginForm = () => {
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    // After the login request succeeds:
    navigate("/dashboard");
    // navigate(-1) moves one step back in history
  };

  return <form onSubmit={handleSubmit}>{/* inputs */}</form>;
};
```

**المسارات المحمية:** اجعل الوصول مقصورًا على المستخدمين الذين سجّلوا الدخول، إما ببناء قائمة المسارات حسب شرط، وإما بتغليف الصفحات المحمية بمكوّن حارس يستخدم `<Navigate />`:

```jsx
import { Navigate } from "react-router";

const ProtectedRoute = ({ isLoggedIn, children }) =>
  isLoggedIn ? children : <Navigate to="/login" replace />;
```

تمرير `replace` يستبدل الإدخال الحالي في سجل التصفح، فلا يعيد زر الرجوع في المتصفح المستخدمَ إلى المسار المحجوب.

## 10. اختبار المكوّنات التي تعتمد على الموجّه

المكوّنات التي تستخدم `Link` أو `useParams` أو `useNavigate` ترمي خطأ إذا صُيِّرت خارج موجّه. استخدم في الاختبارات موجّهًا في الذاكرة:

| الموقف | إعداد الاختبار |
|-----------|------------|
| المكوّن يعرض `Link` فقط، ولا تختبر التنقل | غلّفه بـ`<MemoryRouter>` |
| المكوّن يعتمد على المعاملات أو Outlet أو إعادة التوجيه أو `errorElement` | ابنِ `createMemoryRouter(routes, { initialEntries })`، وصيّر `<RouterProvider />` |

```jsx
import { it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import routes from "./routes";

it("shows the member's name from the URL", () => {
  const router = createMemoryRouter(routes, {
    initialEntries: ["/committee/ali"],
  });

  render(<RouterProvider router={router} />);

  expect(screen.getByRole("heading", { name: "ali" })).toBeInTheDocument();
});
```

## 11. مرجع لكل جزء

| الجزء | ما يفعله |
|-------|--------------|
| `createBrowserRouter(routes)` | يبني موجّهًا للمتصفح من قائمة كائنات مسارات |
| `RouterProvider` | يركّب الموجّه في التطبيق |
| `<Link to="...">` | ينتقل إلى مسار دون إعادة تحميل الصفحة |
| `children` + `<Outlet />` | يعرض المسارات الأبناء المتداخلة داخل تخطيط أب مشترك |
| `index: true` | يحدد المسار الابن الافتراضي لمسار أب |
| `:param` + `useParams()` | يعرّف مقاطع URL الديناميكية ويقرؤها |
| `errorElement` | يعرض واجهة بديلة للمسارات غير المطابقة أو التي تفشل |
| `Outlet context` + `useOutletContext()` | يشارك حالة المسار الأب مع المسارات الأبناء المتداخلة |
| `useNavigate()` / `<Navigate />` | ينتقل برمجيًا أو تصريحيًا |
| `MemoryRouter` / `createMemoryRouter` | موجّهات في الذاكرة لاختبارات الوحدة واختبارات التكامل |

## 12. ملخص سريع

1. يبدّل التوجيه من جهة العميل المكوّنات دون أن يعيد المتصفح تحميل الصفحة.
2. عرّف المسارات ككائنات `{ path, element }`، وركّبها باستخدام `RouterProvider`.
3. استخدم دائمًا `<Link>` بدلًا من `<a>` للمسارات الداخلية.
4. استخدم `children` و`<Outlet />` و`index: true` للتخطيطات المتداخلة.
5. استخدم `:name` مع `useParams()` للمقاطع الديناميكية، و`errorElement` للعناوين غير المعروفة.
6. صدّر مساراتك من `routes.jsx` حتى تعيد الاختبارات استخدامها مع `createMemoryRouter`.

## جرّب بنفسك

أضف إلى إعدادات المسارات مسارًا متداخلًا ثالثًا للمحاور (`"talks"`) تحت `"tracks"`:

1. أضف داخل `Tracks` روابط تنقل `<Link>` تشير إلى `workshops` و`hackathon` و`talks`.
2. اكتب اختبار Vitest يستخدم `createMemoryRouter` مع `initialEntries: ["/tracks/talks"]`، ويتأكد من ظهور العنوان `"Tracks"` والصفحة الفرعية `Talks` على الشاشة.
