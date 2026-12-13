# Store listing: RepoLines

Text and settings to paste into addons.mozilla.org (AMO) and Microsoft Edge Add-ons.
The extension name and the short description come from the manifest
(`wxt.config.ts`), so they are the same in every store.

## Name and short description (manifest)

- Name: `RepoLines - Lines of Code for GitHub`
- Short name (toolbar): `RepoLines`
- Short description (manifest `description`, max 132 characters). Edge shows it as
  the short description, and AMO fills in the summary with it:

  > Shows lines of code per language in the GitHub repository sidebar. Works with public and private repositories.

## AMO summary (max 250 characters)

> Shows how many lines of code a GitHub repository has, per language, in the repository sidebar. Public repositories work right away. For private ones, add a read-only token. RepoLines collects no data.

## Long description (English)

Edge accepts 250 to 10,000 characters. AMO has no hard limit and allows basic HTML
(`<b>`, `<i>`, `<ul>`, `<li>`, links). The plain text below works in both.

```
RepoLines adds a "Lines of code" section to the sidebar of GitHub repository pages. It shows the total number of lines and files, and the lines per language with a coloured language bar like the one GitHub uses.

Public repositories work without any setup. For private repositories, open the extension's settings and paste a fine-grained personal access token with read-only "Contents" permission.

What gets counted
• The default branch, or the branch you are browsing (/tree/<branch>).
• In Jupyter notebooks, only the lines of code cells. Outputs and markdown cells are left out.
• Dependency and build folders (node_modules, vendor, dist, build), lockfiles, minified files and binary files are skipped.

Results are cached per commit, so a repository you have already counted shows up immediately. The "Recount" button starts a fresh count. Repositories larger than 300 MB are only counted after you click "Count anyway".

How it works
The extension downloads the repository archive through the official GitHub API and counts the lines in your browser. It does not upload anything.

Privacy
RepoLines has no server of its own, no analytics and no tracking. Your token and the cached results stay in the extension's local storage on your device. The extension only connects to api.github.com and codeload.github.com.

RepoLines is an independent project. It is not affiliated with or endorsed by GitHub, Inc.
```

## Long description (Hungarian, optional second language)

Short summary for the Hungarian AMO listing:

> Megmutatja, hány sor kód van egy GitHub repóban, nyelvenként, a repó oldalsávjában. Publikus repóknál beállítás nélkül működik, privát repókhoz egy csak olvasási jogú token kell. A RepoLines nem gyűjt adatot.

```
A RepoLines egy "Lines of code" szekciót tesz a GitHub repók oldalsávjába. Látszik benne az összes sor és fájl száma, valamint a sorok nyelvenként, a GitHubéhoz hasonló színes nyelvsávval.

Publikus repóknál nincs mit beállítani. Privát repókhoz nyisd meg a bővítmény beállításait, és illessz be egy fine-grained personal access tokent, csak olvasási "Contents" jogosultsággal.

Mit számol
• Az alapértelmezett ágat, vagy azt, amelyiket éppen nézed (/tree/<ág>).
• Jupyter notebookokban csak a kódcellák sorait. A kimenetek és a markdown cellák kimaradnak.
• Kihagyja a függőség- és build mappákat (node_modules, vendor, dist, build), a lockfájlokat, a minifikált és a bináris fájlokat.

Az eredményeket commitonként eltárolja, így egy már megszámolt repónál azonnal megjelenik. A "Recount" gomb újraszámolja. A 300 MB-nál nagyobb repókat csak a "Count anyway" gombra kattintva számolja meg.

Hogyan működik
A bővítmény a hivatalos GitHub API-n keresztül letölti a repó archívumát, és a böngésződben számolja meg a sorokat. Nem tölt fel semmit.

Adatvédelem
A RepoLines-nak nincs saját szervere, nincs benne analitika és nem követ. A token és a tárolt eredmények a bővítmény helyi tárhelyén maradnak a gépeden. A bővítmény csak az api.github.com és a codeload.github.com címekhez kapcsolódik.

A RepoLines független projekt, nem áll kapcsolatban a GitHub, Inc.-vel, és a GitHub nem támogatja.
```

## Support contact

| Field | Value |
| --- | --- |
| Support e-mail (AMO, Edge) | `konyatomi16@gmail.com` |
| Support site / homepage | `https://github.com/konyatomi/github-chrome-extension` (only useful once the repository is public) |

## Categories and tags

| Store | Field | Value |
| --- | --- | --- |
| AMO | Categories (max 2) | Web Development (optionally also Other) |
| AMO | Tags | `github`, `developer tools`, `code statistics`, `lines of code` |
| Edge | Category | Developer tools |
| Edge | Search terms (max 7, 21 words total) | `lines of code`, `github`, `loc counter`, `code statistics`, `repository`, `languages`, `developer tools` |

## Privacy and review answers

Single purpose (Edge):

> Shows the number of lines of code per language for the GitHub repository the user is viewing, in the repository sidebar on github.com.

Permission justifications (Edge):

- `storage`: stores the optional GitHub token and cached line count results on the device.
- Host `https://github.com/*`: adds the "Lines of code" panel to GitHub repository pages.
- Host `https://api.github.com/*`: reads repository info and the latest commit, and requests the repository archive through the GitHub REST API.
- Host `https://codeload.github.com/*`: GitHub's download host. The API redirects the archive download there.

Remote code: No. All code is in the package.

Data usage (Edge): tick nothing. The extension does not collect user data or send it to the developer. The optional GitHub token is entered by the user, stays on the device and is only sent to GitHub to authenticate.

Data collection (AMO): declared in the manifest as `data_collection_permissions: { required: ['none'] }`.

Privacy policy: host `PRIVACY.md` at a public URL (see the Hungarian guide) and give that URL to both stores. On AMO you can also paste the text into the Privacy Policy field.

Notes to reviewer (AMO):

```
Build from source with Node 22 (see .nvmrc):
  npm ci
  npm run zip:firefox
The extension zip is created in .output/. The add-on only contacts api.github.com and
codeload.github.com. To test, open a public repository on github.com
(for example https://github.com/mozilla/webextension-polyfill). A "Lines of code" section
appears at the bottom of the right sidebar. A token is only needed for private repositories.
```

## Images

| Asset | Size | AMO | Edge | File |
| --- | --- | --- | --- | --- |
| Extension icon (in package) | 16, 32, 48, 128 px | from package | from package | `public/icon/*.png` |
| Store logo | 300x300 (min 128) | not used | required | `store-assets/logo-300.png` |
| Icon variants | all of the above, 3 designs | | | `store-assets/icon-variants/{a,b,c}/` (C is active) |
| Small promo tile | 440x280 | not used | optional | `store-assets/promo-small-440x280.png` |
| Large promo tile | 1400x560 | not used | optional | `store-assets/promo-large-1400x560.png` |
| Screenshots | 1280x800 (Edge also takes 640x480) | optional, recommended | optional, max 6 | take them yourself, see below |

### Screenshots to take (1280x800)

1. A well-known public repository with the Lines of code panel visible in the sidebar. Scroll so the panel is on screen.
2. A repository with many languages, so the coloured language bar has several segments.
3. The Settings page with the token field empty.
4. The toolbar popup showing the token status.

To get exactly 1280x800 in Chrome or Edge: open DevTools (F12), turn on the device toolbar (Ctrl+Shift+M), pick Responsive, set 1280 x 800, then use the three-dot menu and choose Capture screenshot.
In Firefox: press Ctrl+Shift+M (Responsive Design Mode), set 1280 x 800 and click the camera icon.

Keep real tokens, private repository names and your avatar or e-mail address out of the screenshots.
