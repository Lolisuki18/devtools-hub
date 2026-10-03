import type { Metadata } from "next";
import Link from "next/link";
import {
  FileText,
  AlertCircle,
  ShieldCheck,
  Scale,
  Code2,
  Mail,
  CheckCircle2,
  ArrowLeft,
} from "lucide-react";
import { SiteFooter } from "@/components/layout/site-footer";

export const metadata: Metadata = {
  title: "Điều khoản dịch vụ",
  description:
    "Điều khoản dịch vụ của DevForge: Quy định sử dụng, miễn trừ trách nhiệm bảo đảm và quyền sở hữu trí tuệ đối với các tiện ích lập trình viên 100% Client-Side.",
  robots: {
    index: true,
    follow: true,
  },
};

export default function TermsOfServicePage() {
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
          DevForge &bull; Thỏa thuận dịch vụ &amp; Quy định pháp lý
        </span>
      </div>

      {/* Header */}
      <div className="space-y-3 border-b border-border/60 pb-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
          <FileText className="size-3.5" />
          <span>Thỏa thuận pháp lý & Quy chế sử dụng</span>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          Điều khoản dịch vụ (Terms of Service)
        </h1>
        <p className="text-sm text-muted-foreground">
          Hiệu lực từ ngày 01 tháng 10 năm 2026 • Vui lòng đọc kỹ trước khi sử dụng các dịch vụ và công cụ tại DevForge.
        </p>
      </div>

      {/* Summary Highlight Box */}
      <div className="rounded-xl border border-border/70 bg-card/70 p-4 sm:p-5 shadow-xs">
        <div className="flex items-start gap-3.5">
          <Scale className="size-6 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h2 className="text-base font-bold text-foreground">
              Tóm tắt nguyên tắc sử dụng DevForge
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              DevForge cung cấp bộ công cụ lập trình viên chạy 100% trên trình duyệt hoàn toàn miễn phí. Bằng việc truy cập hoặc sử dụng trang web, bạn đồng ý tuân thủ các điều khoản này, bao gồm điều khoản miễn trừ trách nhiệm pháp lý đối với mã nguồn và kết quả xuất ra.
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-col gap-8 text-sm leading-relaxed text-foreground/90">
        {/* Section 1: Chấp thuận điều khoản */}
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
            <span>1. Chấp thuận điều khoản</span>
          </h2>
          <p>
            Bằng việc truy cập, duyệt hoặc sử dụng bất kỳ công cụ nào trên trang web <strong>DevForge</strong> (&quot;chúng tôi&quot;, &quot;nền tảng&quot; hoặc &quot;dịch vụ&quot;), bạn xác nhận rằng bạn đã đọc, hiểu và đồng ý chịu sự ràng buộc bởi các Điều khoản dịch vụ này cùng với{" "}
            <Link
              href="/privacy-policy"
              className="text-emerald-700 dark:text-emerald-400 font-semibold underline underline-offset-2 hover:text-emerald-500"
            >
              Chính sách bảo mật
            </Link>{" "}
            của chúng tôi.
          </p>
          <p className="text-muted-foreground">
            Nếu bạn không đồng ý với bất kỳ phần nào của các điều khoản này, vui lòng ngừng sử dụng dịch vụ ngay lập tức.
          </p>
        </section>

        {/* Section 2: Quyền sử dụng & Cung cấp dịch vụ */}
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
            <span>2. Giấy phép sử dụng & Bản quyền đầu vào</span>
          </h2>
          <p>
            Chúng tôi cấp cho bạn quyền cá nhân, có thể hủy ngang, không độc quyền và không thể chuyển nhượng để sử dụng các tiện ích trên DevForge phục vụ cho mục đích cá nhân, học tập hoặc công việc kỹ thuật chuyên nghiệp.
          </p>
          <div className="rounded-lg border border-border/60 bg-muted/40 p-4 space-y-2">
            <h3 className="font-semibold text-foreground text-xs uppercase tracking-wider flex items-center gap-1.5">
              <CheckCircle2 className="size-4 text-emerald-700 dark:text-emerald-400" />
              <span>Quyền sở hữu dữ liệu của bạn:</span>
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Mọi dữ liệu bạn nhập vào (mã JSON, cấu trúc cURL, Token JWT, văn bản hoặc khóa mật khẩu) và toàn bộ mã nguồn được sinh ra (TypeScript, C#, Java, Dart, mã băm...) thuộc quyền sở hữu trí tuệ tuyệt đối của bạn. DevForge không tuyên bố quyền sở hữu hay bản quyền đối với bất kỳ mã nào do bạn tạo ra thông qua nền tảng.
            </p>
          </div>
        </section>

        {/* Section 3: Tuyên bố miễn trừ bảo đảm (AS IS) */}
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
            <AlertCircle className="size-5 text-amber-700 dark:text-amber-400" />
            <span>3. Tuyên bố miễn trừ bảo đảm (&quot;Nguyên trạng&quot; - AS IS)</span>
          </h2>
          <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-4 text-xs sm:text-sm space-y-2 text-foreground/90">
            <p className="font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-400">
              Quan trọng: Miễn trừ toàn diện
            </p>
            <p className="text-muted-foreground">
              Tất cả công cụ, đoạn mã mẫu, tính toán mật mã (hashing), bộ giải mã token và kết quả sinh code trên DevForge được cung cấp trên cơ sở <strong>&quot;NGUYÊN TRẠNG&quot; (AS IS)</strong> và <strong>&quot;SẴN CÓ&quot; (AS AVAILABLE)</strong>, không đi kèm bất kỳ bảo đảm nào dù rõ ràng hay ngụ ý, bao gồm nhưng không giới hạn ở:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
              <li>Bảo đảm về tính chính xác tuyệt đối, không có lỗi hoặc tính phù hợp cho một mục đích thương mại cụ thể.</li>
              <li>Bảo đảm rằng code tự động tạo ra sẽ sẵn sàng để chạy trong môi trường production thương mại mà không cần kiểm thử lại.</li>
              <li>Bảo đảm dịch vụ sẽ hoạt động liên tục, không bị gián đoạn hoặc không có lỗi kỹ thuật phát sinh từ trình duyệt của bên thứ ba.</li>
            </ul>
          </div>
        </section>

        {/* Section 4: Giới hạn trách nhiệm pháp lý */}
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
            <span>4. Giới hạn trách nhiệm pháp lý (Limitation of Liability)</span>
          </h2>
          <p>
            Trong mọi trường hợp được pháp luật cho phép, nhóm phát triển DevForge sẽ không chịu trách nhiệm đối với bất kỳ thiệt hại trực tiếp, gián tiếp, ngẫu nhiên, đặc biệt hoặc mang tính hệ quả nào (bao gồm nhưng không giới hạn ở: mất mát dữ liệu kinh doanh, rò rỉ mã khóa do người dùng vô tình chia sẻ, gián đoạn kinh doanh, hoặc lỗi sản phẩm phần mềm) phát sinh từ việc:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-muted-foreground">
            <li>Sử dụng hoặc không thể sử dụng các tiện ích tại DevForge.</li>
            <li>Sử dụng các đoạn code tự động sinh ra (TypeScript, C#, Java, Dart, cURL...) mà chưa qua quy trình Review/QA của bạn.</li>
            <li>Bất kỳ sự khác biệt nào giữa thuật toán băm (MD5, SHA, ULID) của trình duyệt và môi trường máy chủ của bạn.</li>
          </ul>
        </section>

        {/* Section 5: Hành vi người dùng được phép & Nghiêm cấm */}
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
            <ShieldCheck className="size-5 text-emerald-700 dark:text-emerald-400" />
            <span>5. Hành vi người dùng và quy chuẩn bảo mật</span>
          </h2>
          <p>Khi sử dụng dịch vụ của DevForge, bạn cam kết rằng:</p>
          <ul className="list-disc pl-5 space-y-1.5 text-muted-foreground">
            <li>
              Không cố tình thực hiện các cuộc tấn công từ chối dịch vụ (DoS/DDoS), khai thác lỗ hổng cơ sở hạ tầng mạng hoặc can thiệp tiêu cực vào trải nghiệm của người dùng khác.
            </li>
            <li>
              Không sử dụng các công cụ giải mã hoặc băm mã nhằm mục đích phát tán phần mềm độc hại, vi phạm pháp luật an ninh mạng hiện hành.
            </li>
            <li>
              Không sử dụng các công cụ tự động hóa dạng scraper quá mức gây quá tải cho hệ thống CDN phục vụ tài nguyên tĩnh của DevForge.
            </li>
          </ul>
        </section>

        {/* Section 6: Quyền sở hữu trí tuệ đối với DevForge */}
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
            <Code2 className="size-5 text-emerald-700 dark:text-emerald-400" />
            <span>6. Quyền sở hữu trí tuệ nền tảng</span>
          </h2>
          <p>
            Giao diện người dùng, biểu trưng thương hiệu (logo DevForge), đồ họa, thiết kế CSS, bố cục và các đoạn script giao diện người dùng cấu thành nên DevForge là tài sản trí tuệ của DevForge và các bên cấp phép liên quan, được bảo hộ bởi luật sở hữu trí tuệ.
          </p>
        </section>

        {/* Section 7: Dịch vụ bên thứ ba & Quảng cáo */}
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
            <span>7. Đối tác bên thứ ba và Quảng cáo trực tuyến</span>
          </h2>
          <p>
            Trang web có thể hiển thị quảng cáo được phân phối bởi đối tác thứ ba (bao gồm Google AdSense) nhằm duy trì hoạt động máy chủ CDN và chi phí phát triển miễn phí cho cộng đồng. Chúng tôi không kiểm soát nội dung quảng cáo cụ thể do thuật toán Google phân phối và không chịu trách nhiệm về sản phẩm/dịch vụ của các nhà quảng cáo bên thứ ba này.
          </p>
        </section>

        {/* Section 8: Sửa đổi điều khoản & Luật điều chỉnh */}
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
            <span>8. Sửa đổi điều khoản và Luật áp dụng</span>
          </h2>
          <p>
            Chúng tôi có quyền cập nhật hoặc thay đổi các Điều khoản dịch vụ này vào bất kỳ thời điểm nào nhằm phản ánh các cải tiến về tính năng hoặc yêu cầu tuân thủ quy định pháp lý mới. Các thay đổi sẽ có hiệu lực ngay khi được đăng tải trên trang này kèm ngày sửa đổi mới nhất.
          </p>
        </section>

        {/* Section 9: Liên hệ */}
        <section className="space-y-3 rounded-xl border border-border/70 bg-card/60 p-5 mt-4">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <Mail className="size-5 text-emerald-700 dark:text-emerald-400" />
            <span>9. Liên hệ về vấn đề pháp lý</span>
          </h2>
          <p className="text-muted-foreground text-xs sm:text-sm">
            Nếu bạn có bất kỳ câu hỏi, thắc mắc hoặc thông báo pháp lý nào liên quan đến các Điều khoản dịch vụ của chúng tôi, xin vui lòng gửi thư cho ban quản trị tại:
          </p>
          <div className="pt-2">
            <a
              href="mailto:leninh2004@gmail.com"
              className="inline-flex items-center gap-2 rounded-lg border border-border/80 bg-background px-4 py-2 text-sm font-semibold text-foreground hover:border-emerald-500 hover:text-emerald-600 transition-colors"
            >
              <Mail className="size-4 text-emerald-700 dark:text-emerald-400" />
              <span>leninh2004@gmail.com</span>
            </a>
          </div>
        </section>
      </div>

      {/* Footer Navigation Back Link & SiteFooter */}
      <div className="flex items-center justify-between border-t border-border/60 pt-6 text-xs text-muted-foreground">
        <Link
          href="/"
          className="text-emerald-700 dark:text-emerald-400 hover:underline font-medium"
        >
          ← Quay lại Bảng điều khiển DevForge
        </Link>
        <Link
          href="/privacy-policy"
          className="text-muted-foreground hover:text-foreground hover:underline"
        >
          Xem Chính sách bảo mật →
        </Link>
      </div>

      <SiteFooter />
    </div>
  );
}
