# RepoLines privacy policy

_Last updated: 13 December 2026_

RepoLines is a browser extension. On github.com it adds a section to the
repository sidebar that shows how many lines of code the repository has, per language.

RepoLines does not collect, sell or share personal data. It has no server of its
own, no analytics and no tracking. What it stores stays in your browser.

## What the extension stores

| Data | Where | Why |
| --- | --- | --- |
| Your GitHub personal access token, if you enter one | The extension's local storage (`storage.local`) on this device. It is not synced to your other devices. | To read private repositories you have access to. |
| Line count results: repository name, commit SHA, line and file counts per language | The extension's local storage. Only the last 50 results are kept. | So the same commit doesn't have to be downloaded and counted again. |

You can remove the token on the extension's Settings page at any time, and clear
the stored results with the *Clear cached results* button. Uninstalling the
extension deletes both.

## What is sent over the network

The extension talks to GitHub only:

- `https://api.github.com` for repository information, the latest commit, and the
  archive (tarball) of the repository you are looking at.
- `https://codeload.github.com`, GitHub's download host. The API redirects the
  archive download there.

If you saved a token, it goes only to `api.github.com`, in the `Authorization`
header that GitHub's API expects. The archive is unpacked and counted inside your
browser. Its contents are not saved and not sent anywhere else.

GitHub's handling of these requests is covered by
[GitHub's Privacy Statement](https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement).

Nothing is sent to the developer of RepoLines or to anyone else. The extension
contains no analytics, crash reporting, advertising or remotely loaded code.

## Permissions

- `storage`: keeps the token and the cached results on your device.
- Access to github.com, api.github.com and codeload.github.com: shows the panel on
  GitHub repository pages and downloads the repository archive for counting.

## Children

RepoLines is a developer tool. It does not knowingly process data about children.

## Changes to this policy

If the policy changes, the new version will be published at this address with a new date.

## Contact

Open an issue at <https://github.com/konyatomi/github-chrome-extension/issues> or
write to <konyatomi16@gmail.com>.
