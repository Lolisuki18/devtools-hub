import type { Metadata } from "next";
import Link from "next/link";
import {
  Sparkles,
  ShieldCheck,
  Zap,
  Cpu,
  Layers,
  Code2,
  Mail,
  CheckCircle2,
  Lock,
  ArrowRight,
  ArrowLeft,
  ExternalLink,
} from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { SiteFooter } from "@/components/layout/site-footer";

export const metadata: Metadata = {
  title: "Giới thiệu về DevForge",
  description:
    "DevForge là nền tảng tiện ích lập trình viên hiện đại, chạy 100% Client-Side trong trình duyệt với cam kết không thu thập dữ liệu và bảo mật tuyệt đối.",
  robots: {
    index: true,
    follow: true,
  },
};

const TECH_STACK = [
  {
    name: "Next.js (App Router)",
    role: "Khung kiến trúc ứng dụng & SSR hiệu năng cao",
    tag: "Framework",
  },
  {
    name: "Web Crypto API",
    role: "Thuật toán băm SHA/MD5 & mật mã học trực tiếp trên trình duyệt",
    tag: "Security",
  },
  {
    name: "Tailwind CSS & Radix UI",
    role: "Hệ thống thiết kế giao diện linh hoạt với Emerald Dark/Light theme",
    tag: "Styling",
  },
  {
    name: "Quicktype Core",
    role: "Chuyển đổi dữ liệu JSON sang TypeScript, C#, Java, Dart tức thì",
    tag: "Engine",
  },
  {
    name: "Web Workers & Local Storage",
    role: "Xử lý tác vụ tính toán nặng không gây đơ lag trình duyệt",
    tag: "Performance",
  },
  {
    name: "TypeScript",
    role: "Đảm bảo tính chuẩn xác và an toàn kiểu dữ liệu tuyệt đối",
    tag: "Language",
  },
];

const VALUE_PROPOSITIONS = [
  {
    icon: ShieldCheck,
    title: "Bảo mật 100% Client-Side",
    desc: "Mọi chuỗi JSON, JWT secret key, cURL header hay token nhạy cảm đều chỉ tồn tại trong bộ nhớ RAM trình duyệt của bạn. Tuyệt đối không có backend API nào thu thập dữ liệu này.",
  },
  {
    icon: Zap,
    title: "Tốc độ phản hồi tức thì",
    desc: "Không phụ thuộc vào độ trễ mạng internet hay tải máy chủ. Mọi thao tác định dạng, tính mã băm hay sinh code đều được tính toán trực tiếp với sức mạnh của CPU máy bạn.",
  },
  {
    icon: Lock,
    title: "Không theo dõi, Không quảng cáo rác",
    desc: "Được thiết kế tối giản, sạch sẽ và tôn trọng quyền riêng tư. Chúng tôi chỉ tích hợp vị trí quảng cáo tiêu chuẩn minh bạch để trang trải chi phí CDN duy trì dự án.",
  },
];

export default function AboutPage() {
  return (
    <div className="relative mx-auto flex w-full max-w-4xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8 md:py-12">
      {/* Top Action Bar: Back to Home */}
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg border border-border/80 bg-background/80 px-3.5 py-1.5 text-xs font-semibold text-foreground hover:border-emerald-500/40 hover:bg-emerald-500/10 hover:text-emerald-600 transition-all shadow-xs"
        >
          <ArrowLeft className="size-3.5" />
          <span>Quay về trang chủ</span>
        </Link>
        <span className="text-xs text-muted-foreground hidden sm:inline">
          DevForge &bull; Tiện ích lập trình viên 100% Client-Side
        </span>
      </div>

      {/* Hero Header */}
      <div className="flex flex-col items-start gap-4 border-b border-border/60 pb-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            <Sparkles className="size-3.5" />
            <span>Nền tảng tiện ích lập trình viên hiện đại</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Về chúng tôi — DevForge
          </h1>
          <p className="text-base text-muted-foreground max-w-2xl leading-relaxed">
            Hộp công cụ lập trình viên tất cả trong một (All-in-one DevTools),
            tối ưu hóa tốc độ làm việc hàng ngày với cam kết bảo mật quyền riêng
            tư không thỏa hiệp.
          </p>
        </div>

        <div className="hidden sm:flex shrink-0 p-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 shadow-inner">
          <BrandLogo size={56} withGlow={true} />
        </div>
      </div>

      {/* Sứ mệnh & Câu chuyện ra đời (Mission Statement) */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <Layers className="size-6 text-emerald-600 dark:text-emerald-400" />
          <span>Sứ mệnh & Triết lý sản phẩm</span>
        </h2>
        <div className="space-y-3 text-sm leading-relaxed text-foreground/90">
          <p>
            Là những kỹ sư phần mềm, chúng tôi thường xuyên cần định dạng một
            đoạn JSON, giải mã Token JWT để kiểm tra payload, chuyển đổi nhanh
            lệnh cURL từ DevTools sang mã `fetch`/`axios`, hoặc kiểm tra một
            biểu thức chính quy (Regex).
          </p>
          <p>
            Tuy nhiên, phần lớn các công cụ trực tuyến hiện nay đều chứa đầy
            quảng cáo che khuất màn hình, giao diện lỗi thời, hoặc nguy hiểm hơn
            là{" "}
            <strong>
              âm thầm gửi dữ liệu nhạy cảm của bạn lên máy chủ bên thứ ba
            </strong>
            . Điều này tạo ra rủi ro rò rỉ thông tin nội bộ nghiêm trọng đối với
            các dự án doanh nghiệp.
          </p>
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 sm:p-5 mt-2">
            <p className="font-semibold text-foreground text-sm">
              DevForge ra đời để giải quyết triệt để vấn đề này:
            </p>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1 leading-relaxed">
              Cung cấp một bộ công cụ trực quan, thiết kế chuẩn mực cao cấp theo
              phong cách Emerald hiện đại, hỗ trợ song ngữ và hoạt động{" "}
              <strong>100% phía máy khách (Client-Side)</strong>. Dữ liệu của
              bạn thuộc về bạn — nó không bao giờ rời khỏi thiết bị của bạn.
            </p>
          </div>
        </div>
      </section>

      {/* Giá trị cốt lõi (Core Values) */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-foreground">
          3 Giá trị cốt lõi tại DevForge
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {VALUE_PROPOSITIONS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="rounded-xl border border-border/70 bg-card/70 p-5 space-y-2.5 transition-all hover:border-emerald-500/40 hover:shadow-xs"
              >
                <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <Icon className="size-5" />
                </div>
                <h3 className="font-bold text-foreground text-base">
                  {item.title}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Công nghệ xây dựng (Tech Stack) */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
          <Cpu className="size-5 text-emerald-600 dark:text-emerald-400" />
          <span>Kiến trúc & Công nghệ sử dụng</span>
        </h2>
        <p className="text-sm text-muted-foreground">
          DevForge được xây dựng dựa trên các chuẩn mực công nghệ web hiện đại
          nhất hiện nay:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {TECH_STACK.map((tech, idx) => (
            <div
              key={idx}
              className="flex items-start justify-between rounded-lg border border-border/60 bg-muted/30 p-3.5 hover:bg-muted/50 transition-colors"
            >
              <div className="space-y-1">
                <div className="font-semibold text-foreground text-sm flex items-center gap-2">
                  <Code2 className="size-4 text-emerald-500" />
                  <span>{tech.name}</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {tech.role}
                </p>
              </div>
              <span className="rounded-md bg-secondary px-2 py-0.5 text-[10px] font-medium text-secondary-foreground shrink-0 ml-2">
                {tech.tag}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Bộ 9 công cụ tích hợp */}
      <section className="space-y-4 rounded-xl border border-border/70 bg-card/60 p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-foreground">
              9 Công cụ lập trình viên sẵn sàng sử dụng
            </h2>
            <p className="text-xs text-muted-foreground">
              Tất cả đều miễn phí, không yêu cầu đăng ký tài khoản hay cài đặt
              phần mềm.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 transition-colors"
          >
            <span>Khám phá toàn bộ công cụ</span>
            <ArrowRight className="size-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2 text-xs">
          {[
            "1. Kiểm tra & Định dạng JSON",
            "2. Chuyển JSON sang Code",
            "3. Chuyển cURL sang Code",
            "4. UUID / ULID & Mã băm",
            "5. Mã hóa / Giải mã Base64",
            "6. Giải mã Token JWT",
            "7. Trình soạn thảo Markdown",
            "8. Kiểm tra Biểu thức Regex",
            "9. So sánh & Tìm khác biệt Text Diff",
          ].map((tool, idx) => (
            <div
              key={idx}
              className="flex items-center gap-1.5 rounded-md border border-border/50 bg-background/50 px-2.5 py-1.5 text-foreground/85 font-medium"
            >
              <CheckCircle2 className="size-3 text-emerald-500 shrink-0" />
              <span className="truncate">{tool}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Liên hệ & Đóng góp ý kiến (Contact / Feedback Section) */}
      <section className="space-y-4 rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/5 via-card/80 to-background p-6 sm:p-8">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            <Mail className="size-3.5" />
            <span>Kết nối & Phản hồi</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-foreground">
            Bạn có đề xuất tính năng hoặc ý kiến đóng góp?
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-xl leading-relaxed">
            DevForge liên tục được cải tiến dựa trên phản hồi của cộng đồng lập
            trình viên. Nếu bạn phát hiện lỗi, cần bổ sung ngôn ngữ xuất code
            mới hoặc muốn đóng góp ý tưởng, đừng ngần ngại liên hệ với chúng
            tôi!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <a
            href="mailto:leninh2004@gmail.com?subject=[DevForge%20Feedback]%20Góp%20ý%20tính%20năng"
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-emerald-500 transition-colors"
          >
            <Mail className="size-4" />
            <span>Gửi phản hồi qua Email (leninh2004@gmail.com)</span>
          </a>

          <a
            href="https://github.com/Lolisuki18"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-border/80 bg-background px-4 py-2.5 text-sm font-semibold text-foreground hover:border-emerald-500 hover:text-emerald-600 transition-colors"
          >
            <svg
              className="size-4 fill-current"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
              />
            </svg>
            <span>Mã nguồn trên GitHub</span>
          </a>
        </div>
      </section>

      {/* Footer Navigation Back Link & SiteFooter */}
      <div className="flex items-center justify-between border-t border-border/60 pt-6 text-xs text-muted-foreground">
        <Link
          href="/"
          className="text-emerald-600 dark:text-emerald-400 hover:underline font-medium"
        >
          ← Quay lại Bảng điều khiển DevForge
        </Link>
        <div className="flex items-center gap-4">
          <Link
            href="/privacy-policy"
            className="text-muted-foreground hover:text-foreground hover:underline"
          >
            Chính sách bảo mật
          </Link>
          <span>•</span>
          <Link
            href="/terms"
            className="text-muted-foreground hover:text-foreground hover:underline"
          >
            Điều khoản dịch vụ
          </Link>
        </div>
      </div>

      <SiteFooter />
    </div>
  );
}
