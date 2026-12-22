# Security Policy

## Reporting a vulnerability

**Please do not open a public issue.** Report it privately in one of these ways:

1. On GitHub: the **Security** tab of this repository, then **Report a vulnerability**.
2. On Telegram: [@LOLISUKI18](https://t.me/LOLISUKI18).

*Bạn có thể báo lỗi bằng tiếng Việt.*

Include the affected page or file, the steps or input that reproduce the problem, what an attacker could gain, and your browser
and version. Use made-up data, never someone's real tokens, keys or personal information.

This project is maintained by one person in their spare time, so there is no guaranteed response time and no bug bounty.
Please allow reasonable time for a fix before publishing details. If you would like to be credited, say so in the report.

## Supported versions

Only the latest version on the `main` branch gets security fixes.

## What matters most here

Verdbench has no backend and no accounts. Its main promise is that what you type stays in your browser. Especially valuable reports:

- Tool input leaving the browser, or being saved by a tool that is meant not to keep it.
- Script execution (XSS) from pasted text, an opened file or a crafted share link.
- A way around the Content-Security-Policy.
- Wrong results in a security tool, such as a JWT signature shown as valid when it is not, or predictable generated passwords.

Usually not a vulnerability:

- A share link containing the tool's content. That is how sharing works: the data is in the part of the URL after `#`, and anyone with the
  link can read it.
- Attacks that need control of the victim's device or browser, or a malicious extension.
- Scanner output with no demonstrated impact.
- Vulnerabilities in a dependency that this project's use of it does not expose. Please report those to that dependency.
