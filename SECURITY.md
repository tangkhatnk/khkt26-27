# Security policy

## Supported versions

Only the latest code on `main` and the latest published Windows build receive security fixes.

## Reporting a vulnerability

Please do not open a public issue for a security problem.

Report it privately through GitHub: open the repository's **Security** tab and choose **Report a vulnerability**, or go to <https://github.com/tangkhatnk/Vien-Du/security/advisories/new>.

Include:

- the affected area (web app, backend API, desktop shell, or build tooling);
- steps to reproduce or a proof of concept;
- the impact you expect;
- any version, commit, or environment details that matter.

Use synthetic data in the report. Do not include real study material, account details, or credentials.

The maintainer replies through the private report. Once a fix ships, the advisory is published and credits the reporter unless they ask not to be named.

## Scope

In scope:

- authentication, session, and ownership checks in the backend API;
- exposure of private study material, AI prompts, or account data;
- the Electron shell's security boundary (sandboxing, the `viendu://app` protocol, navigation limits, CSP);
- secrets reaching the browser bundle.

Out of scope:

- default credentials used only by the local development database;
- denial of service through very high request volume;
- issues in third-party services that do not involve this code.
