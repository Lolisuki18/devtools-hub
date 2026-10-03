import type { Metadata } from "next";
import Link from "next/link";
import {
ShieldCheck,
Lock,
Cookie,ExternalLink,
Mail,ServerOff,
ArrowLeft
} from "lucide-react";
import { SiteFooter } from "@/components/layout/site-footer";

export const metadata: Metadata = {
  title: "Chính sách bảo mật",
  description:
    "Chính sách bảo mật của DevForge: Cam kết bảo mật 100% Client-Side, không lưu trữ dữ liệu người dùng, cùng điều khoản minh bạch tuân thủ Google AdSense.",
  robots: {
    index: true,
    follow: true,
  },
};

export default function PrivacyPolicyPage() {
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
          DevForge &bull; Cam kết bảo mật 100% Client-Side
        </span>
      </div>

      {/* Header */}
      <div className="space-y-3 border-b border-border/60 pb-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
          <ShieldCheck className="size-3.5" />
          <span>Bảo mật dữ liệu & Quyền riêng tư</span>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          Chính sách bảo mật (Privacy Policy)
        </h1>
        <p className="text-sm text-muted-foreground">
          Cập nhật lần cuối: Ngày 01 tháng 10 năm 2026 • Áp dụng cho mọi dịch vụ và công cụ tại DevForge.
        </p>
      </div>

      {/* Core Privacy Pillar Banner */}
      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 sm:p-5">
        <div className="flex items-start gap-3.5">
          <ServerOff className="size-6 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h2 className="text-base font-bold text-foreground">
              Cam kết cốt lõi: Kiến trúc 100% Client-Side
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Mọi công cụ trên <strong>DevForge</strong> (bao gồm bộ phân tích JSON, giải mã JWT, chuyển đổi cURL, kiểm tra Regex, tạo UUID và mã băm) đều chạy <strong>100% trong bộ nhớ RAM trình duyệt của bạn</strong>. Dữ liệu văn bản, mã nguồn, khóa API và token của bạn <strong>tuyệt đối không bao giờ được gửi lên máy chủ của chúng tôi</strong>.
            </p>
          </div>
        </div>
      </div>

      {/* Main Legal Content */}
      <div className="flex flex-col gap-8 text-sm leading-relaxed text-foreground/90">
        {/* Section 1: Thu thập và xử lý dữ liệu */}
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
            <span>1. Dữ liệu chúng tôi xử lý và thu thập</span>
          </h2>
          <p>
            Tại DevForge, quyền riêng tư của bạn là ưu tiên hàng đầu. Khi bạn sử dụng các công cụ của chúng tôi:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-muted-foreground">
            <li>
              <strong className="text-foreground">Dữ liệu đầu vào của lập trình viên:</strong> Các chuỗi JSON, Token JWT, lệnh cURL, đoạn văn bản Diff hoặc khóa bí mật HMAC bạn nhập vào đều được xử lý cục bộ bằng JavaScript và Web Crypto API. Máy chủ DevForge không có backend lưu trữ hay ghi nhận nội dung này.
            </li>
            <li>
              <strong className="text-foreground">Tệp tin tính mã băm (Checksum):</strong> Khi bạn kéo thả tệp tin để tính mã băm MD5 hoặc SHA-256, tệp tin được đọc trực tiếp qua Web API (FileReader / ArrayBuffer) trong trình duyệt mà không được tải lên Internet.
            </li>
            <li>
              <strong className="text-foreground">Thông tin thiết bị và nhật ký:</strong> Chúng tôi không thu thập địa chỉ IP, dấu vân tay trình duyệt (browser fingerprinting) hay lịch sử thao tác của bạn cho mục đích thương mại.
            </li>
          </ul>
        </section>

        {/* Section 2: Cookie và Bộ nhớ cục bộ (Local Storage) */}
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
            <Cookie className="size-5 text-emerald-700 dark:text-emerald-400" />
            <span>2. Sử dụng Cookie và Local Storage</span>
          </h2>
          <p>
            Chúng tôi sử dụng bộ nhớ cục bộ (Local Storage) trên thiết bị của bạn với mục đích duy nhất là nâng cao trải nghiệm người dùng:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="rounded-lg border border-border/70 bg-card/60 p-3">
              <h3 className="font-semibold text-foreground text-xs mb-1">Tùy chọn giao diện (Theme & Language)</h3>
              <p className="text-xs text-muted-foreground">
                Ghi nhớ chế độ sáng/tối (Dark/Light Mode) và ngôn ngữ bạn đã chọn (Tiếng Việt hoặc English).
              </p>
            </div>
            <div className="rounded-lg border border-border/70 bg-card/60 p-3">
              <h3 className="font-semibold text-foreground text-xs mb-1">Trạng thái công cụ tạm thời</h3>
              <p className="text-xs text-muted-foreground">
                Lưu giữ tạm các tùy chọn công cụ (như kiểu model C# hay chế độ Diff) để tiện sử dụng cho phiên sau.
              </p>
            </div>
            <div className="rounded-lg border border-border/70 bg-card/60 p-3">
              <h3 className="font-semibold text-foreground text-xs mb-1">Dữ liệu nhập gần nhất & Yêu thích</h3>
              <p className="text-xs text-muted-foreground">
                Nội dung bạn nhập vào từng công cụ (trừ JWT), danh sách công cụ yêu thích và gần đây được nhớ ngay trên trình duyệt để lần sau mở lại còn nguyên.
                Dữ liệu này không rời khỏi thiết bị; bạn có thể xóa bất cứ lúc nào bằng nút &quot;Xóa dữ liệu lưu&quot; ở thanh bên.
              </p>
            </div>
            <div className="rounded-lg border border-border/70 bg-card/60 p-3">
              <h3 className="font-semibold text-foreground text-xs mb-1">Nhật ký lỗi & báo cáo lỗi (tùy chọn)</h3>
              <p className="text-xs text-muted-foreground">
                Khi gặp lỗi, ứng dụng ghi vài dòng nhật ký ngay trên trình duyệt để bạn có thể sao chép vào báo cáo. Nếu quản trị viên cấu hình điểm nhận báo cáo, bạn sẽ thấy một ô
                chọn (mặc định tắt) để gửi báo cáo ẩn danh gồm tên lỗi, stack trace, đường dẫn trang (không kèm tham số hay nội dung đã nhập). Không có gì được gửi nếu bạn không đồng ý.
              </p>
            </div>
          </div>
        </section>

        {/* Section 3: Google AdSense và Đối tác quảng cáo bên thứ ba */}
        <section className="space-y-3 rounded-xl border border-border/80 bg-card/40 p-5">
          <div className="flex items-center gap-2">
            <Lock className="size-5 text-emerald-700 dark:text-emerald-400" />
            <h2 className="text-xl font-bold text-foreground">
              3. Chính sách Google AdSense & Quảng cáo bên thứ ba
            </h2>
          </div>
          <p className="text-muted-foreground">
            Để duy trì hệ thống máy chủ và tiếp tục cung cấp bộ công cụ lập trình miễn phí cho cộng đồng, chúng tôi có thể hiển thị quảng cáo thông qua <strong>Google AdSense</strong> và các đối tác quảng cáo bên thứ ba.
          </p>
          
          <div className="space-y-2.5 text-xs sm:text-sm text-muted-foreground">
            <p>
              • <strong>Cookie quảng cáo của Google:</strong> Google và các đối tác của Google sử dụng cookie (chẳng hạn như cookie DoubleClick DART) để phân phát quảng cáo dựa trên các lần truy cập trước đây của người dùng vào trang web này hoặc các trang web khác trên Internet.
            </p>
            <p>
              • <strong>Quảng cáo được cá nhân hóa:</strong> Việc sử dụng cookie quảng cáo của Google cho phép phân phối các quảng cáo phù hợp với mối quan tâm của người dùng.
            </p>
            <p>
              • <strong>Cách từ chối (Opt-out) quảng cáo được cá nhân hóa:</strong> Bạn có toàn quyền kiểm soát và có thể tắt tính năng cá nhân hóa quảng cáo bất cứ lúc nào thông qua:
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <a
                href="https://www.google.com/settings/ads"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:border-emerald-500/50 hover:text-emerald-600 transition-colors"
              >
                <span>Cài đặt quảng cáo Google</span>
                <ExternalLink className="size-3" />
              </a>
              <a
                href="http://www.aboutads.info/choices/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:border-emerald-500/50 hover:text-emerald-600 transition-colors"
              >
                <span>AboutAds.info (DAA Opt-out)</span>
                <ExternalLink className="size-3" />
              </a>
              <a
                href="http://www.networkadvertising.org/choices/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:border-emerald-500/50 hover:text-emerald-600 transition-colors"
              >
                <span>Network Advertising Initiative (NAI)</span>
                <ExternalLink className="size-3" />
              </a>
            </div>
          </div>
        </section>

        {/* Section 4: Liên kết đến các trang web bên ngoài */}
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground">
            4. Liên kết tới các trang web bên thứ ba
          </h2>
          <p className="text-muted-foreground">
            Các công cụ của chúng tôi có thể chứa các liên kết dẫn đến tài liệu bên ngoài (ví dụ: RFC tài liệu chuẩn, kho mã nguồn GitHub, tài liệu Next.js hoặc Flutter). Chúng tôi không chịu trách nhiệm về nội dung hoặc chính sách bảo mật của các trang web bên ngoài này. Vui lòng đọc kỹ chính sách bảo mật của từng trang web bạn truy cập.
          </p>
        </section>

        {/* Section 5: Bảo vệ quyền riêng tư của trẻ em */}
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground">
            5. Quyền riêng tư của trẻ em (COPPA)
          </h2>
          <p className="text-muted-foreground">
            DevForge hướng tới cộng đồng lập trình viên, kỹ sư phần mềm và học viên công nghệ thông tin. Chúng tôi không chủ ý thu thập bất kỳ thông tin nhận dạng cá nhân nào từ trẻ em dưới 13 tuổi.
          </p>
        </section>

        {/* Section 6: Thay đổi đối với Chính sách bảo mật */}
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground">
            6. Cập nhật và Thay đổi chính sách
          </h2>
          <p className="text-muted-foreground">
            Chúng tôi có thể cập nhật Chính sách bảo mật này theo thời gian để phản ánh các thay đổi trong dịch vụ hoặc yêu cầu pháp lý mới. Mọi cập nhật sẽ được đăng công khai trên trang này cùng ngày sửa đổi mới nhất.
          </p>
        </section>

        {/* Section 7: Liên hệ */}
        <section className="space-y-3 rounded-xl border border-border/80 bg-card/60 p-5">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <Mail className="size-4 text-emerald-700 dark:text-emerald-400" />
            <span>7. Thông tin liên hệ về Quyền riêng tư</span>
          </h2>
          <p className="text-muted-foreground text-xs sm:text-sm">
            Nếu bạn có bất kỳ câu hỏi, thắc mắc hoặc yêu cầu nào liên quan đến Chính sách bảo mật này, xin vui lòng liên hệ với đội ngũ quản trị qua email:
          </p>
          <div className="pt-1">
            <a
              href="mailto:leninh2004@gmail.com"
              className="font-mono text-sm font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
            >
              leninh2004@gmail.com
            </a>
          </div>
        </section>
      </div>

      {/* Back to Home Link & SiteFooter */}
      <div className="pt-4 border-t border-border/60 flex justify-between items-center text-xs text-muted-foreground">
        <Link href="/" className="hover:text-foreground transition-colors hover:underline">
          &larr; Quay lại Trang chủ DevForge
        </Link>
        <Link href="/terms" className="hover:text-foreground transition-colors hover:underline">
          Xem Điều khoản dịch vụ &rarr;
        </Link>
      </div>

      <SiteFooter />
    </div>
  );
}
