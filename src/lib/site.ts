/** Public origin of the site, without a trailing slash. Inlined at build time, so set NEXT_PUBLIC_SITE_URL before `npm run build`. */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? "https://verdbench.ninhhub.id.vn";

export const SITE_NAME = "Verdbench";

/** Default (Vietnamese) tagline; the interface itself switches language in the browser. */
export const SITE_TAGLINE = "Bộ công cụ lập trình online miễn phí, chạy 100% trong trình duyệt";

export const SITE_DESCRIPTION =
  "Bộ công cụ cho lập trình viên chạy 100% trong trình duyệt: định dạng JSON, giải mã JWT, kiểm tra Regex, chuyển cURL sang code, tạo mật khẩu và hơn 45 tiện ích khác. Miễn phí, không cần đăng ký, dữ liệu không rời khỏi máy bạn.";
