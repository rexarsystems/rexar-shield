<div dir="rtl">

<p align="center"><img src="logo.svg" width="110" alt=""></p>
<h1 align="center">درع ريكسار</h1>
<p align="center">مانع إعلانات لمتصفحي كروم وإيدج، من Rexar Systems.<br>قواعده مكتوبة <a href="https://sadulang.com">بلغة سدو البرمجية</a>.</p>
<p align="center"><a href="https://shield.rexar.net">shield.rexar.net</a> · <a href="README.md">English</a></p>

- يمنع الإعلانات في يوتيوب والمواقع الأخرى.
- زر واحد يسمح بالإعلانات في الموقع الذي تختاره.
- لا يرسل شيئًا عن تصفحك.

<img src="pictures/window-ar.png" width="300" alt="نافذة درع ريكسار، وفيها زر للموقع المفتوح">

## التثبيت

الإضافة ليست في متجر أي متصفح. تثبّتها من مجلدها:

1. نزّل هذا المستودع، وفك ضغطه في مكان يبقى فيه، لأن المتصفح يقرأ الإضافة منه.
2. افتح `chrome://extensions`، أو `edge://extensions` في إيدج.
3. شغّل **وضع مطوّر البرامج**.
4. اضغط **تحميل إضافة غير مضغوطة** (Load unpacked)، واختر مجلد `extension`.

أوقف أي مانع إعلانات آخر، حتى لا يتعارض الاثنان.

## القواعد بلغة سدو

قائمة [EasyList](https://easylist.to) نص من نحو 87,500 سطر. خمسة برامج صغيرة بلغة سدو تحوّلها، مع ما نعرفه عن يوتيوب، إلى قواعد يفهمها المتصفح. هذا البرنامج يستخرج المواقع التي لا تقدم إلا الإعلانات:

</div>

```
@sadu 0.2

function one(yes bool):
  if yes:
    return 1
  return 0

pipeline sites:
  read "easylist.txt" as lines
  filter starts_with(line, "||")
  set site = lower(text_before(text_after(line, "||"), "^"))
  set when = text_after(line, "^")
  filter when == "" or when == "$third-party"
  filter site contains "." and not (site contains "/" or site contains "*")

  group by site limit 200_000: always = sum(one(when == ""))
  write "../extension/lists/sites.jsonl"
```

<div dir="rtl">

| البرنامج | ماذا يقرر |
|---|---|
| [lists/sites.sadu](lists/sites.sadu) | مواقع لا تقدم إلا الإعلانات: نحو 54,800 |
| [lists/addresses.sadu](lists/addresses.sadu) | عناوين الإعلانات داخل المواقع الأخرى: نحو 2,850 |
| [lists/allowed.sadu](lists/allowed.sadu) | ما يجب أن يبقى مفتوحًا حتى لا تتعطل مواقع: نحو 540 |
| [lists/version.sadu](lists/version.sadu) | رقم نسخة EasyList المأخوذ منها |
| [youtube.sadu](youtube.sadu) | ما يُحذف من يوتيوب |

لا تقبل المتصفحات داخل الإضافة إلا JavaScript، فكُتب به تسليم القواعد للمتصفح: [background.js](extension/background.js)، و[page.js](extension/page.js) ليوتيوب، و[popup.js](extension/popup.js) للنافذة.

لكتابة القواعد من جديد من أحدث قائمة، ثبّت [Sadu Code](https://sadulang.com/download)، ففيه اللغة، ثم شغّل هذا في Git Bash. لا تحتاج إلى سدو لاستعمال الإضافة.

</div>

```
SADU="$LOCALAPPDATA/Programs/Sadu Code/sadu.exe" sh make.sh
```

<div dir="rtl">

## ماذا ترى الإضافة؟

في يوتيوب تعمل داخل الصفحة. وفي بقية المواقع يمنع المتصفح نفسه حسب القوائم، والإضافة لا ترى الصفحة ولا عنوانها. تعرف اسم الموقع فقط عندما تفتح نافذتها فيه. والمواقع التي تختارها تبقى في متصفحك.

## التحديثات

تسأل الإضافة هذا المستودع مرة في اليوم: هل يوجد جديد؟ ويرى GitHub عنوانك على الإنترنت كأي زيارة. تستطيع إيقاف ذلك من النافذة.

- **القوائم الجديدة** تنزل وحدها. وهي أسماء ما يُمنع فقط، ولا يعمل منها شيء.
- **النسخة الجديدة** تظهر لها نقطة برتقالية على الدرع. استبدل المجلد، ثم اضغط زر إعادة التحميل على الإضافة.

## ما لا تفعله

- **يبدأ الفيديو في يوتيوب متأخرًا نحو 5 ثوانٍ**، لأن خادمه ينتظر إذا لم يُعرض الإعلان. نترك هذا كما هو.
- **قد يعرض يوتيوب رسالة تقول إن أدوات حظر الإعلانات غير مسموح بها.** أغلقها بزر ✕ وأكمل المشاهدة. هذا ما نجح عندما ظهرت لنا. وإذا تكررت أو توقف الفيديو، فاسمح ليوتيوب من نافذة الدرع، وأخبرنا في صفحة Issues باسم متصفحك.
- قد يبقى مكان الإعلان فارغًا، لأن إخفاءه يحتاج إذنًا لقراءة كل صفحة تفتحها.
- لا تعمل في تطبيق يوتيوب على الجوال أو التلفاز.
- يوتيوب يتغير كثيرًا. إذا عاد إعلان فأخبرنا في صفحة Issues.

## الرخصة

الكود برخصة [GPL 3](LICENSE). والقوائم في `extension/lists` مأخوذة من EasyList، من عمل The EasyList authors، وتبقى [برخصتها](extension/lists/LICENSE.txt). لا علاقة لدرع ريكسار بيوتيوب أو قوقل أو EasyList.

© 2026 Rexar Systems

</div>
