<p align="center"><img src="logo.svg" width="110" alt=""></p>
<h1 align="center">Rexar Shield</h1>
<p align="center">An ad blocker for Chrome and Edge, by Rexar Systems.<br>Its rules are written in <a href="https://sadulang.com">SaduLang</a>.</p>
<p align="center"><a href="https://shield.rexar.net/en">shield.rexar.net</a> · <a href="README.ar.md">العربية</a></p>

- Blocks ads on YouTube and other sites.
- One switch allows ads again on a site you choose.
- Sends nothing about your browsing.

<img src="pictures/window-en.png" width="300" alt="The window of Rexar Shield, with a switch for the open site">

## Installing it

It is not in any browser's store. You load it from its folder:

1. Download this repository and unpack it somewhere it can stay. The browser reads it from there.
2. Open `chrome://extensions`, or `edge://extensions` in Edge.
3. Turn on **Developer mode**.
4. Press **Load unpacked** and choose the `extension` folder.

Turn off any other ad blocker, so that the two do not get in each other's way.

## The rules, in Sadu

[EasyList](https://easylist.to) is a text of about 87,500 lines. Five small Sadu programs turn it, and what we know about YouTube, into rules a browser understands. This one finds the sites that only serve ads:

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

```
$ sadu run lists/sites.sadu
done: 87,524 records (2.2 MiB) in 0.03 s
  output: 54,848 rows
```

| Program | What it decides |
|---|---|
| [lists/sites.sadu](lists/sites.sadu) | Sites that only serve ads: about 54,800 |
| [lists/addresses.sadu](lists/addresses.sadu) | Addresses of ads inside other sites: about 2,850 |
| [lists/allowed.sadu](lists/allowed.sadu) | What must stay open or some site breaks: about 540 |
| [lists/version.sadu](lists/version.sadu) | Which EasyList they came from |
| [youtube.sadu](youtube.sadu) | What to take out of YouTube |

Browsers accept only JavaScript inside an extension, so handing the rules over is written in it: [background.js](extension/background.js), [page.js](extension/page.js) for YouTube, and [popup.js](extension/popup.js) for the window.

To write the rules again from the newest EasyList, install [Sadu Code](https://sadulang.com/en/download), which has the language in it, then run this in Git Bash. You do not need Sadu to use the extension.

```
SADU="$LOCALAPPDATA/Programs/Sadu Code/sadu.exe" sh make.sh
```

## What it can see

On YouTube it works inside the page. On every other site the browser itself blocks by the lists, and the extension sees neither the page nor its address. It learns the name of a site only when you open its window there. The sites you choose stay in your browser.

## Updates

Once a day it asks this repository whether there is something newer. GitHub sees your internet address, as with any visit. You can turn this off in the window.

- **Newer lists** are taken at once. They only name what to block, and nothing in them can run.
- **A newer version** is shown by an orange dot on the shield. Replace the folder, then press the reload button on the extension.

## What it does not do

- **YouTube starts a video about 5 seconds late**, because its server waits when an ad was not shown. We leave this as it is.
- **YouTube may show a message saying that ad blockers are not allowed.** Close it with ✕ and keep watching. That worked when we saw it. If it keeps coming back or the video stops, allow YouTube in the shield's window, and tell us in the issues which browser you use.
- The place of an ad may stay empty. Hiding it would need permission to read every page you open.
- It does not work in YouTube's own app, on phones or televisions.
- YouTube changes often. When an ad comes back, tell us in the issues.

## Licence

The code is under [GPL 3](LICENSE). The lists in `extension/lists` are made from EasyList, by The EasyList authors, and stay under [its licence](extension/lists/LICENSE.txt). Rexar Shield has no connection with YouTube, Google or EasyList.

© 2026 Rexar Systems
