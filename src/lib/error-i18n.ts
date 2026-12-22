/**
 * Many errors reach the screen as the English text a library or a tool util threw: `JSON.parse` (V8 wording),
 * and the parsers of the CIDR, PEM, JSONPath, fetch, SQL plan and JWT tools. This turns the ones we know into
 * Vietnamese so a Vietnamese page does not show a half-English error. A message it does not recognise (another
 * engine's wording, a browser's own error) comes back unchanged rather than guessed at.
 */

const TOKEN_KINDS: Record<string, string> = { number: "số", string: "chuỗi" };
const ASN1_PARTS: Record<string, string> = { data: "nội dung", tag: "thẻ", length: "độ dài" };

/** V8's reasons in "Invalid regular expression: /x/: <reason>". */
const REGEX_REASONS: Record<string, string> = {
  "Unterminated group": "thiếu dấu ) đóng nhóm",
  "Unmatched ')'": "thừa dấu )",
  "Unterminated character class": "thiếu dấu ] đóng tập ký tự",
  "Nothing to repeat": "ký hiệu lặp (*, +, ?, {n}) không có gì phía trước để lặp",
  "\\ at end of pattern": "dấu \\ ở cuối biểu thức",
  "Invalid group": "nhóm không hợp lệ",
  "Range out of order in character class": "khoảng ký tự bị ngược (ví dụ z-a)",
  "numbers out of order in {} quantifier": "hai số trong {} bị ngược",
  "Incomplete quantifier": "số lần lặp {} chưa hoàn chỉnh",
  "Lone quantifier brackets": "dấu { hoặc } đứng lẻ",
  "Invalid capture group name": "tên nhóm không hợp lệ",
  "Duplicate capture group name": "trùng tên nhóm",
  "Invalid named reference": "tham chiếu tên nhóm không hợp lệ",
  "Invalid named capture referenced": "tham chiếu tới nhóm không tồn tại",
  "Invalid property name": "tên thuộc tính Unicode không hợp lệ",
  "Invalid escape": "ký tự thoát không hợp lệ",
  "Invalid Unicode escape": "mã thoát Unicode không hợp lệ",
  "Invalid character class": "tập ký tự không hợp lệ",
};

type Rule = [RegExp, (m: RegExpMatchArray) => string];

const RULES: Rule[] = [
  // ---- JSON.parse (V8) ----
  [/^Invalid JSON( format)?$/, () => "JSON không hợp lệ"],
  [/^The top level must be a JSON object$/, () => "Cấp ngoài cùng phải là một đối tượng JSON"],
  [/^Unterminated quoted field$/, () => "Trường trong dấu nháy chưa được đóng"],
  [/^Empty input$/, () => "Chưa có dữ liệu"],
  [/^Unexpected end of JSON input$/, () => "Dữ liệu JSON kết thúc đột ngột (thiếu dấu đóng hoặc nội dung)"],
  [/^"undefined" is not valid JSON$/, () => '"undefined" không phải JSON hợp lệ'],
  // V8 adds "..." on either side of the excerpt when it had to cut it.
  [/^Unexpected token '(.*?)', ((?:\.{3})?".*"(?:\.{3})?) is not valid JSON$/s, (m) => `Ký tự không hợp lệ '${m[1]}' trong ${m[2]}: đây không phải JSON hợp lệ`],
  [/^"(.*)" is not valid JSON$/s, (m) => `"${m[1]}" không phải JSON hợp lệ`],
  [/^Unexpected token (.+?) in JSON(?: at position \d+.*)?$/s, (m) => `Ký tự không hợp lệ ${m[1]}`],
  [/^Unexpected (number|string) in JSON/, (m) => `Không được có ${TOKEN_KINDS[m[1]]} ở vị trí này`],
  [/^Unexpected non-whitespace character after JSON/, () => "Còn ký tự thừa phía sau JSON"],
  [/^Expected property name or '\}' in JSON/, () => "Cần tên thuộc tính hoặc dấu '}'"],
  [/^Expected double-quoted property name in JSON/, () => "Tên thuộc tính phải đặt trong dấu nháy kép (thường do dấu phẩy thừa ở cuối)"],
  [/^Expected ':' after property name in JSON/, () => "Cần dấu ':' sau tên thuộc tính"],
  [/^Expected ',' or '\}' after property value in JSON/, () => "Cần dấu ',' hoặc '}' sau giá trị thuộc tính"],
  [/^Expected ',' or '\]' after array element in JSON/, () => "Cần dấu ',' hoặc ']' sau phần tử mảng"],
  [/^Unterminated string in JSON/, () => "Chuỗi chưa được đóng dấu nháy"],
  [/^Bad control character in string literal in JSON/, () => "Chuỗi chứa ký tự điều khiển (ví dụ xuống dòng) mà chưa được thoát bằng \\"],
  [/^Bad escaped character in JSON/, () => "Ký tự thoát sau dấu \\ không hợp lệ"],
  [/^Bad Unicode escape in JSON/, () => "Mã thoát Unicode (\\uXXXX) không hợp lệ"],
  [/^No number after minus sign in JSON/, () => "Thiếu chữ số sau dấu trừ"],
  [/^Unterminated fractional number in JSON/, () => "Số thập phân thiếu chữ số sau dấu chấm"],
  [/^Exponent part is missing a number in JSON/, () => "Phần mũ của số thiếu chữ số"],

  // ---- CIDR calculator ----
  [/^"(.*)" is not an IPv([46]) address$/s, (m) => `"${m[1]}" không phải địa chỉ IPv${m[2]}`],
  [/^IPv6 zone identifiers \(%eth0\) are not supported$/, () => "Chưa hỗ trợ định danh vùng IPv6 (%eth0)"],
  [/^Enter an address or CIDR$/, () => "Hãy nhập một địa chỉ hoặc CIDR"],
  [/^A dotted mask only applies to IPv4$/, () => "Mặt nạ dạng chấm chỉ dùng cho IPv4"],
  [/^The mask is not contiguous \(it must be ones followed by zeros\)$/, () => "Mặt nạ không liên tục (phải là các bit 1 rồi tới các bit 0)"],
  [/^Use a single \/ to separate the prefix length$/, () => "Chỉ dùng một dấu / để tách độ dài tiền tố"],
  [/^The prefix length must be 0 to (\d+) for IPv([46])$/, (m) => `Độ dài tiền tố phải từ 0 đến ${m[1]} với IPv${m[2]}`],
  [/^The new prefix must be between (\/\d+) and (\/\d+)$/, (m) => `Tiền tố mới phải nằm trong khoảng ${m[1]} đến ${m[2]}`],

  // ---- ID toolkit, image tools, key generator ----
  [/^The alphabet needs between 2 and 256 distinct characters$/, () => "Bảng ký tự cần từ 2 đến 256 ký tự khác nhau"],
  [/^Size must be a whole number from 1 to (\d+)$/, (m) => `Kích thước phải là số nguyên từ 1 đến ${m[1]}`],
  [/^Time is outside the KSUID range$/, () => "Thời gian nằm ngoài phạm vi của KSUID"],
  [/^Canvas 2D context is unavailable$/, () => "Trình duyệt không cung cấp canvas 2D"],
  [/^Canvas is not available$/, () => "Trình duyệt không cung cấp canvas"],
  [/^Encoding failed$/, () => "Mã hóa ảnh thất bại"],
  [/^The file is not an image the browser can read$/, () => "Tệp không phải ảnh mà trình duyệt đọc được"],
  [/^This key type has no OpenSSH public key format$/, () => "Loại khóa này không có định dạng khóa công khai OpenSSH"],
  [/^Unsupported algorithm (.+)$/, (m) => `Chưa hỗ trợ thuật toán ${m[1]}`],
  [/^This browser does not support Ed25519 in WebCrypto yet; use ECDSA P-256 or RSA instead$/, () => "Trình duyệt này chưa hỗ trợ Ed25519 trong WebCrypto; hãy dùng ECDSA P-256 hoặc RSA"],

  // ---- Fetch to cURL and JSONPath (wording they share) ----
  [/^Expected "(.*)"$/s, (m) => `Cần "${m[1]}"`],
  [/^Unexpected "(.*)"$/s, (m) => `Ký tự "${m[1]}" không hợp lệ ở đây`],
  [/^Unterminated string$/, () => "Chuỗi chưa được đóng dấu nháy"],
  [/^Unterminated regular expression$/, () => "Biểu thức chính quy chưa được đóng"],
  [/^Invalid regular expression$/, () => "Biểu thức chính quy không hợp lệ"],
  [/^Expected a name$/, () => "Cần một tên"],
  [/^Nested too deeply$/, () => "Lồng nhau quá sâu"],
  [/^Bad \\x escape$/, () => "Mã thoát \\x không hợp lệ"],
  [/^Bad \\u\{\.\.\.\} escape$/, () => "Mã thoát \\u{...} không hợp lệ"],
  [/^Bad \\u escape$/, () => "Mã thoát \\u không hợp lệ"],
  [/^Template literals with \$\{\.\.\.\} are computed values; replace them with the real text$/, () => "Chuỗi mẫu có ${...} là giá trị tính toán; hãy thay bằng nội dung thật"],
  [/^Only JSON\.stringify is supported$/, () => "Chỉ hỗ trợ JSON.stringify"],
  [/^new (.+)\(\.\.\.\) is not supported$/, (m) => `new ${m[1]}(...) chưa được hỗ trợ`],
  [/^"(.*)" is a variable or call; replace it with the literal value$/s, (m) => `"${m[1]}" là biến hoặc lời gọi hàm; hãy thay bằng giá trị cụ thể`],
  [/^Only string literals can be joined with \+$/, () => "Chỉ nối được các chuỗi cố định bằng dấu +"],
  [/^No fetch\( call found$/, () => "Không tìm thấy lời gọi fetch("],
  [/^The first argument of fetch\(\) must be a URL string$/, () => "Tham số đầu tiên của fetch() phải là chuỗi URL"],
  [/^The second argument of fetch\(\) must be an object$/, () => "Tham số thứ hai của fetch() phải là một đối tượng"],
  [/^body must be a string, JSON\.stringify\(\.\.\.\) or new URLSearchParams\(\.\.\.\)$/, () => "body phải là chuỗi, JSON.stringify(...) hoặc new URLSearchParams(...)"],
  [/^Enter a JSONPath expression$/, () => "Hãy nhập một biểu thức JSONPath"],
  [/^A path must start with "\$"$/, () => 'Đường dẫn phải bắt đầu bằng "$"'],
  [/^Expected a property name or \*$/, () => "Cần tên thuộc tính hoặc *"],
  [/^Expected an index, slice, name, \* or filter$/, () => "Cần chỉ số, đoạn cắt, tên, * hoặc bộ lọc"],
  [/^Expected a value, a path starting with @ or \$, or \($/, () => "Cần một giá trị, đường dẫn bắt đầu bằng @ hoặc $, hoặc ("],
  [/^Unknown function (.+)\(\); use length, count, match, search or value$/, (m) => `Hàm ${m[1]}() không tồn tại; hãy dùng length, count, match, search hoặc value`],
  [/^(.+)\(\) takes (\d+) arguments?, got (\d+)$/, (m) => `${m[1]}() nhận ${m[2]} tham số, nhưng có ${m[3]}`],

  // ---- Regex tester (V8) ----
  [/^Invalid regular expression: (.*): (.+?)$/s, (m) => `Biểu thức chính quy không hợp lệ ${m[1]}: ${REGEX_REASONS[m[2]] ?? m[2]}`],

  // ---- PEM / X.509 ----
  [/^The (.+) block is not valid base64$/, (m) => `Khối ${m[1]} không phải base64 hợp lệ`],
  [/^No PEM block found \(expected (.+)\)$/, (m) => `Không tìm thấy khối PEM (cần dạng ${m[1]})`],
  [/^Truncated ASN\.1 (data|tag|length)$/, (m) => `Dữ liệu ASN.1 bị cắt cụt (${ASN1_PARTS[m[1]]})`],
  [/^Unsupported ASN\.1 length encoding$/, () => "Chưa hỗ trợ cách mã hóa độ dài ASN.1 này"],
  [/^ASN\.1 element is longer than its container$/, () => "Phần tử ASN.1 dài hơn khối chứa nó"],
  [/^Unsupported time format "(.*)"$/s, (m) => `Chưa hỗ trợ định dạng thời gian "${m[1]}"`],
  [/^Not an X\.509 certificate \(expected a SEQUENCE\)$/, () => "Không phải chứng chỉ X.509 (cần một SEQUENCE)"],
  [/^Not an X\.509 certificate \(missing TBSCertificate\)$/, () => "Không phải chứng chỉ X.509 (thiếu TBSCertificate)"],
  [/^Not a certificate request \(expected a SEQUENCE\)$/, () => "Không phải yêu cầu chứng chỉ (cần một SEQUENCE)"],
  [/^Not a certificate request \(missing CertificationRequestInfo\)$/, () => "Không phải yêu cầu chứng chỉ (thiếu CertificationRequestInfo)"],
  [/^Certificate request is missing its subject or public key$/, () => "Yêu cầu chứng chỉ thiếu chủ thể hoặc khóa công khai"],
  [/^Not an RSA public key$/, () => "Không phải khóa công khai RSA"],
  [/^Not a public key \(expected a SEQUENCE\)$/, () => "Không phải khóa công khai (cần một SEQUENCE)"],

  // ---- SQL Explain ----
  [/^Invalid JSON: (.*)$/s, (m) => `JSON không hợp lệ: ${localizeError(m[1], "vi")}`],
  [/^No 'Plan' property found in the PostgreSQL EXPLAIN JSON output\.$/, () => "Không tìm thấy thuộc tính 'Plan' trong kết quả EXPLAIN JSON của PostgreSQL."],
  [/^No execution plan nodes found in the EXPLAIN text output\.$/, () => "Không tìm thấy nút kế hoạch thực thi nào trong kết quả EXPLAIN dạng văn bản."],
  [/^Please paste EXPLAIN ANALYZE output to analyze\.$/, () => "Hãy dán kết quả EXPLAIN ANALYZE để phân tích."],

  // ---- JWT ----
  [/^Cannot decode Base64URL string\.$/, () => "Không giải mã được chuỗi Base64URL."],
  [/^Invalid JWT: token must have 2 or 3 dot-separated parts \(Header\.Payload\.Signature\)\.$/, () => "JWT không hợp lệ: token phải có 2 hoặc 3 phần cách nhau bởi dấu chấm (Header.Payload.Signature)."],
  [/^JWT (Header|Payload) is not valid JSON after Base64URL decoding\.$/, (m) => `Phần ${m[1]} của JWT không phải JSON hợp lệ sau khi giải mã Base64URL.`],

  // ---- Data formats ----
  [/^TOML requires an object at the root$/, () => "TOML yêu cầu gốc phải là một đối tượng"],
  [/^TOML does not support null \((.*)\)$/s, (m) => `TOML không hỗ trợ giá trị null (${m[1]})`],
];

/** " at position 4 (line 2 column 3)" -> " (vị trí 4)". The line and column are shown separately by the callers. */
function localizeLocation(message: string): string {
  const position = message.match(/ at position (\d+)/);
  return position ? ` (vị trí ${position[1]})` : "";
}

const upperFirst = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Firefox: "JSON.parse: expected property name or '}' at line 2 column 3 of the JSON data". Keys are lower case. */
const FIREFOX_JSON: Record<string, string> = {
  "unexpected character": "ký tự không hợp lệ",
  "unexpected keyword": "từ khóa không hợp lệ",
  "unexpected end of data": "dữ liệu kết thúc đột ngột",
  "expected property name or '}'": "cần tên thuộc tính hoặc '}'",
  "expected double-quoted property name": "tên thuộc tính phải đặt trong dấu nháy kép",
  "property names must be double-quoted strings": "tên thuộc tính phải đặt trong dấu nháy kép",
  "expected ':' after property name in object": "cần ':' sau tên thuộc tính",
  "expected ',' or '}' after property value in object": "cần ',' hoặc '}' sau giá trị thuộc tính",
  "expected ',' or ']' after array element": "cần ',' hoặc ']' sau phần tử mảng",
  "end of data when ',' or ']' was expected": "dữ liệu kết thúc khi đang cần ',' hoặc ']'",
  "end of data when property name was expected": "dữ liệu kết thúc khi đang cần tên thuộc tính",
  "end of data after property name when ':' was expected": "dữ liệu kết thúc khi đang cần ':' sau tên thuộc tính",
  "end of data when property value was expected": "dữ liệu kết thúc khi đang cần giá trị thuộc tính",
  "unterminated string literal": "chuỗi chưa được đóng dấu nháy",
  "bad escape character": "ký tự thoát sau dấu \\ không hợp lệ",
  "bad control character in string literal": "chuỗi chứa ký tự điều khiển (ví dụ xuống dòng) chưa được thoát",
  "unexpected non-whitespace character after JSON data": "còn ký tự thừa phía sau JSON",
  "no number after minus sign": "thiếu chữ số sau dấu trừ",
  "missing digits after decimal point": "thiếu chữ số sau dấu chấm thập phân",
  "unterminated fractional number": "số thập phân thiếu chữ số sau dấu chấm",
  "exponent part is missing a number": "phần mũ của số thiếu chữ số",
};

function localizeFirefoxJson(message: string): string | null {
  const m = message.match(/^JSON\.parse: (.*?)(?: at line (\d+) column (\d+) of the JSON data)?$/s);
  if (!m) return null;
  const head = FIREFOX_JSON[m[1]];
  if (!head) return null;
  return upperFirst(head) + (m[2] ? ` (dòng ${m[2]}, cột ${m[3]})` : "");
}

/** Safari: "JSON Parse error: Unrecognized token 'x'". */
const SAFARI_JSON: Rule[] = [
  [/^Unexpected EOF$/, () => "Dữ liệu kết thúc đột ngột"],
  [/^Expected '(.+)'$/, (m) => `Cần '${m[1]}'`],
  [/^Expected '(.+)' before value in object property definition$/, (m) => `Cần '${m[1]}' trước giá trị của thuộc tính`],
  [/^Unrecognized token '(.*)'$/s, (m) => `Ký tự không nhận dạng được '${m[1]}'`],
  [/^Property name must be a string literal$/, () => "Tên thuộc tính phải là chuỗi đặt trong dấu nháy kép"],
  [/^Unterminated string$/, () => "Chuỗi chưa được đóng dấu nháy"],
  [/^Unexpected identifier "(.*)"$/s, (m) => `Định danh không hợp lệ "${m[1]}"`],
  [/^Unable to parse JSON string$/, () => "Không phân tích được chuỗi JSON"],
  [/^Invalid escape character (.*)$/s, (m) => `Ký tự thoát không hợp lệ ${m[1]}`],
];

function localizeSafariJson(message: string): string | null {
  const m = message.match(/^JSON Parse error: (.*)$/s);
  if (!m) return null;
  for (const [pattern, build] of SAFARI_JSON) {
    const hit = m[1].match(pattern);
    if (hit) return build(hit);
  }
  return null;
}

/** The `yaml` library: "Map keys must be unique at line 2, column 1:" followed by a code frame that is kept. */
const YAML_HEADS: Rule[] = [
  [/^Nested mappings are not allowed in compact mappings$/, () => "Không cho phép đối tượng lồng nhau ngay trên cùng một dòng"],
  [/^Flow sequence in block collection must be sufficiently indented and end with a \]$/, () => "Mảng dạng [ ] trong khối phải thụt lề đủ và kết thúc bằng ]"],
  [/^Flow map in block collection must be sufficiently indented and end with a \}$/, () => "Đối tượng dạng { } trong khối phải thụt lề đủ và kết thúc bằng }"],
  [/^Flow sequence must end with a \]$/, () => "Mảng dạng [ ] phải kết thúc bằng ]"],
  [/^Flow map must end with a \}$/, () => "Đối tượng dạng { } phải kết thúc bằng }"],
  [/^Missing closing (["'])quote$/, () => "Thiếu dấu nháy đóng"],
  [/^Unexpected scalar at node end$/, () => "Có giá trị thừa ở cuối phần tử"],
  [/^Map keys must be unique$/, () => "Khóa trong đối tượng phải là duy nhất"],
  [/^Tabs are not allowed as indentation$/, () => "Không được dùng phím Tab để thụt lề"],
  [/^Block scalar header includes extra characters: (.*)$/s, (m) => `Dòng mở khối văn bản (| hoặc >) có ký tự thừa: ${m[1]}`],
  [/^Plain value cannot start with reserved character (.*)$/s, (m) => `Giá trị không được bắt đầu bằng ký tự dành riêng ${m[1]}`],
  [/^Implicit map keys need to be followed by map values$/, () => "Khóa cần được theo sau bởi giá trị"],
  [/^Implicit keys need to be on a single line$/, () => "Khóa phải nằm trên một dòng"],
  [/^A block sequence may not be used as an implicit map key$/, () => "Danh sách dạng khối không được dùng làm khóa"],
  [/^Block collections are not allowed within flow collections$/, () => "Không được đặt khối lồng nhau bên trong { } hoặc [ ]"],
  [/^Document contains trailing content not separated by a \.\.\. or --- line$/, () => "Phần nội dung phía sau chưa được ngăn cách bằng --- hoặc ..."],
];

function localizeYaml(message: string): string | null {
  const withLocation = message.match(/^(.*?) at line (\d+), column (\d+):([\s\S]*)$/);
  const unresolved = message.match(/^Unresolved alias \(the anchor must be set before the alias\): (.*)$/s);
  if (unresolved) return `Tham chiếu (alias) chưa xác định, cần khai báo anchor trước: ${unresolved[1]}`;
  if (!withLocation) return null;
  for (const [pattern, build] of YAML_HEADS) {
    const hit = withLocation[1].match(pattern);
    if (hit) return `${build(hit)} tại dòng ${withLocation[2]}, cột ${withLocation[3]}:${withLocation[4]}`;
  }
  return null;
}

/** `smol-toml`: "Invalid TOML document: unfinished array". */
const TOML_REASONS: Record<string, string> = {
  "invalid value": "giá trị không hợp lệ",
  "unfinished array": "mảng chưa được đóng",
  "unfinished string": "chuỗi chưa được đóng",
  "unfinished table": "bảng chưa được đóng",
  "illegal character in key": "ký tự không hợp lệ trong tên khóa",
  "unexpected end of key": "tên khóa kết thúc đột ngột",
  "trying to redefine an already defined table or value": "khai báo lại bảng hoặc giá trị đã có",
  "each key-value declaration must be followed by an end-of-line": "mỗi cặp khóa-giá trị phải kết thúc ở cuối dòng",
  "unfinished numeric value": "số chưa hoàn chỉnh",
  "invalid date": "ngày không hợp lệ",
  "incomplete key-value declaration: no value specified": "cặp khóa-giá trị chưa có giá trị",
  "invalid escape sequence": "chuỗi thoát không hợp lệ",
};

function localizeToml(message: string): string | null {
  const m = message.match(/^Invalid TOML document: ([^\n]*)([\s\S]*)$/);
  const reason = m && TOML_REASONS[m[1]];
  return m && reason ? `TOML không hợp lệ: ${reason}${m[2]}` : null;
}

export function localizeError(message: string, language: string): string {
  if (language !== "vi") return message;
  const trimmed = message.trim();
  for (const [pattern, build] of RULES) {
    const match = trimmed.match(pattern);
    if (match) return build(match) + (/ in JSON/.test(trimmed) ? localizeLocation(trimmed) : "");
  }
  return localizeFirefoxJson(trimmed) ?? localizeSafariJson(trimmed) ?? localizeYaml(message) ?? localizeToml(message) ?? message;
}
