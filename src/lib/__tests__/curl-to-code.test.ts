import { describe, expect, it } from "vitest";

import { formatCurlCommand, generateCodeFromCurl, parseCurl, type CurlTargetLanguage } from "../curl-to-code-utils";

const TARGETS: CurlTargetLanguage[] = ["javascript-fetch", "javascript-axios", "csharp-httpclient", "dart-dio", "python-requests"];
const code = (curl: string, target: CurlTargetLanguage) => generateCodeFromCurl(parseCurl(curl), target);

describe("-F / --form", () => {
  const curl = `curl -X POST 'https://api.example.com/v1/upload' -H 'Content-Type: multipart/form-data' -F 'file=@./docs/report.pdf;type=application/pdf' -F 'bucket=exports'`;

  it.each([
    ["javascript-fetch", ['form.append("file", await openAsBlob("./docs/report.pdf"), "report.pdf")', 'form.append("bucket", "exports")', "body: form"]],
    ["javascript-axios", ['form.append("bucket", "exports")', "data: form"]],
    ["csharp-httpclient", ['File.OpenRead("./docs/report.pdf")), "file", "report.pdf")', 'new StringContent("exports"), "bucket")', "request.Content = form;"]],
    ["dart-dio", ['MultipartFile.fromFile("./docs/report.pdf", filename: "report.pdf")', 'MapEntry("bucket", "exports")', "data: form"]],
    ["python-requests", ['("file", open("./docs/report.pdf", "rb"))', '("bucket", (None, "exports"))', "files=files"]],
  ] as const)("%s sends every field and lets the client set the boundary", (target, expected) => {
    const out = code(curl, target);
    for (const part of expected) expect(out).toContain(part);
    expect(out).not.toMatch(/content-type['"]: /i);
  });

  it("survives Format cURL", () => {
    const parsed = parseCurl(curl);
    expect(parseCurl(formatCurlCommand(parsed)).formData).toEqual(parsed.formData);
  });
});

describe("-k and -L", () => {
  const INSECURE = [/NODE_TLS_REJECT_UNAUTHORIZED/, /rejectUnauthorized: false/, /DangerousAcceptAnyServerCertificateValidator/, /badCertificateCallback/, /verify=False/];
  const REDIRECT = [/redirect: "follow"/, /maxRedirects/, /AllowAutoRedirect = true/, /followRedirects: true/, /allow_redirects=True/];

  it.each(["-k -L", "--insecure --location", "-sSkL"])("reach every target (%s)", (flags) => {
    TARGETS.forEach((target, i) => {
      const out = code(`curl ${flags} https://staging.internal.local/health`, target);
      expect(out).toMatch(INSECURE[i]);
      expect(out).toMatch(REDIRECT[i]);
    });
  });

  it("add nothing when absent, and survive Format cURL", () => {
    TARGETS.forEach((target, i) => {
      const out = code("curl -s https://example.com/health", target);
      expect(out).not.toMatch(INSECURE[i]);
      expect(out).not.toMatch(REDIRECT[i]);
    });
    expect(parseCurl(formatCurlCommand(parseCurl("curl -kL https://example.com/a")))).toMatchObject({ insecure: true, followRedirects: true });
  });
});

describe("request body", () => {
  it("is indented like the code around it", () => {
    const curl = `curl https://example.com/a -d '{"user_id":101}'`;
    expect(code(curl, "javascript-fetch")).toContain('    body: JSON.stringify({\n      "user_id": 101\n    }),');
    expect(code(curl, "javascript-axios")).toContain('    data: {\n      "user_id": 101\n    },');
  });

  it("keeps an apostrophe through Format cURL", () => {
    const parsed = parseCurl(String.raw`curl https://example.com/a --data-raw '{"msg":"a\nb","quote":"it'\''s ok"}'`);
    expect(parsed.jsonBody).toEqual({ msg: "a\nb", quote: "it's ok" });
    expect(parseCurl(formatCurlCommand(parsed)).jsonBody).toEqual(parsed.jsonBody);
  });

  it("writes Python and Dart literals safely", () => {
    const curl = `curl https://example.com/a -d '{"ok":[true,null],"note":"is: true $x"}'`;
    expect(code(curl, "python-requests")).toMatch(/True,\s+None[\s\S]*"is: true \$x"/);
    expect(code(curl, "dart-dio")).toContain('"is: true \\$x"');
  });
});
