import { defineToolStrings } from "@/lib/i18n/tool-strings";

export const STRINGS = defineToolStrings(
  {
    backHome: "Quay về trang chủ",
    topTag: "Verdbench • Cam kết bảo mật 100% Client-Side",
    badge: "Bảo mật dữ liệu & Quyền riêng tư",
    title: "Chính sách bảo mật (Privacy Policy)",
    updated: "Cập nhật lần cuối: Ngày 01 tháng 10 năm 2026 • Áp dụng cho mọi dịch vụ và công cụ tại Verdbench.",
    pillarTitle: "Cam kết cốt lõi: Kiến trúc 100% Client-Side",
    pillarBody:
      "Mọi công cụ trên **Verdbench** (bao gồm bộ phân tích JSON, giải mã JWT, chuyển đổi cURL, kiểm tra Regex, tạo UUID và mã băm) đều chạy **100% trong bộ nhớ RAM trình duyệt của bạn**. Dữ liệu văn bản, mã nguồn, khóa API và token của bạn **tuyệt đối không bao giờ được gửi lên máy chủ của chúng tôi**.",
    s1Title: "1. Dữ liệu chúng tôi xử lý và thu thập",
    s1Intro: "Tại Verdbench, quyền riêng tư của bạn là ưu tiên hàng đầu. Khi bạn sử dụng các công cụ của chúng tôi:",
    s1Item1Label: "Dữ liệu đầu vào của lập trình viên:",
    s1Item1:
      "Các chuỗi JSON, Token JWT, lệnh cURL, đoạn văn bản Diff hoặc khóa bí mật HMAC bạn nhập vào đều được xử lý cục bộ bằng JavaScript và Web Crypto API. Máy chủ Verdbench không có backend lưu trữ hay ghi nhận nội dung này.",
    s1Item2Label: "Tệp tin tính mã băm (Checksum):",
    s1Item2:
      "Khi bạn kéo thả tệp tin để tính mã băm MD5 hoặc SHA-256, tệp tin được đọc trực tiếp qua Web API (FileReader / ArrayBuffer) trong trình duyệt mà không được tải lên Internet.",
    s1Item3Label: "Thông tin thiết bị và nhật ký:",
    s1Item3:
      "Chúng tôi không thu thập địa chỉ IP, dấu vân tay trình duyệt (browser fingerprinting) hay lịch sử thao tác của bạn cho mục đích thương mại.",
    s2Title: "2. Sử dụng Cookie và Local Storage",
    s2Intro: "Chúng tôi dùng bộ nhớ cục bộ (Local Storage) và một cookie giao diện trên thiết bị của bạn, với mục đích duy nhất là nâng cao trải nghiệm người dùng. Không có cookie quảng cáo hay theo dõi:",
    s2Card1Title: "Tùy chọn giao diện (Theme & Language)",
    s2Card1: "Ghi nhớ chế độ sáng/tối (Dark/Light Mode) và ngôn ngữ bạn đã chọn (Tiếng Việt hoặc English), cùng trạng thái đóng/mở thanh bên (cookie `sidebar_state`, lưu 1 năm, chỉ để nhớ giao diện, không dùng để theo dõi).",
    s2Card2Title: "Trạng thái công cụ tạm thời",
    s2Card2: "Lưu giữ tạm các tùy chọn công cụ (như kiểu model C# hay chế độ Diff) để tiện sử dụng cho phiên sau.",
    s2Card3Title: "Dữ liệu nhập gần nhất & Yêu thích",
    s2Card3:
      "Nội dung bạn nhập vào từng công cụ (trừ JWT), danh sách công cụ yêu thích và gần đây được nhớ ngay trên trình duyệt để lần sau mở lại còn nguyên. Dữ liệu này không rời khỏi thiết bị; bạn có thể xóa bất cứ lúc nào bằng nút \"Xóa dữ liệu lưu\" ở thanh bên.  Mỗi công cụ còn giữ tối đa 10 lần nhập gần nhất (menu Lịch sử) để bạn khôi phục; công cụ thường chứa bí mật như HMAC, mật khẩu, PEM và .env tắt lịch sử theo mặc định, và bạn có thể tắt hoặc xóa lịch sử bất cứ lúc nào.",
    s2Card4Title: "Nhật ký lỗi & báo cáo lỗi (tùy chọn)",
    s2Card4:
      "Khi gặp lỗi, ứng dụng ghi vài dòng nhật ký ngay trên trình duyệt để bạn có thể sao chép vào báo cáo. Nếu quản trị viên cấu hình điểm nhận báo cáo, bạn sẽ thấy một ô chọn (mặc định tắt) để gửi báo cáo ẩn danh gồm tên lỗi, stack trace, đường dẫn trang (không kèm tham số hay nội dung đã nhập). Không có gì được gửi nếu bạn không đồng ý.",
    s3Title: "3. Quảng cáo và bên thứ ba",
    s3Intro:
      "Verdbench hiện **không hiển thị quảng cáo** và **không tải mã theo dõi hay phân tích của bên thứ ba** (không Google AdSense, không Google Analytics, không pixel mạng xã hội).",
    s3Item1:
      "• **Tự kiểm chứng:** mở tab Network của trình duyệt khi dùng công cụ, hoặc xem trang [Kiểm chứng quyền riêng tư](/verify-privacy). Không có yêu cầu nào tới máy chủ quảng cáo hay theo dõi.",
    s3Item2:
      "• **Ngoại lệ khi dùng công cụ AI chạy trong trình duyệt:** Trích xuất chữ từ ảnh (OCR) và Embeddings & So sánh Cosine tải tệp mô hình hoặc dữ liệu ngôn ngữ từ jsDelivr, projectnaptha.com và Hugging Face khi bạn dùng chúng (các bên này thấy địa chỉ IP của bạn như mọi lần tải tệp). Nội dung bạn nhập hay ảnh bạn chọn không được gửi đi.",
    s3Item3:
      "• **Nếu sau này có quảng cáo hoặc phân tích:** chính sách này sẽ được cập nhật trước khi bật, kèm banner xin đồng ý và cách từ chối.",
    s4Title: "4. Liên kết tới các trang web bên thứ ba",
    s4Body:
      "Các công cụ của chúng tôi có thể chứa các liên kết dẫn đến tài liệu bên ngoài (ví dụ: RFC tài liệu chuẩn, kho mã nguồn GitHub, tài liệu Next.js hoặc Flutter). Chúng tôi không chịu trách nhiệm về nội dung hoặc chính sách bảo mật của các trang web bên ngoài này. Vui lòng đọc kỹ chính sách bảo mật của từng trang web bạn truy cập.",
    s5Title: "5. Quyền riêng tư của trẻ em (COPPA)",
    s5Body:
      "Verdbench hướng tới cộng đồng lập trình viên, kỹ sư phần mềm và học viên công nghệ thông tin. Chúng tôi không chủ ý thu thập bất kỳ thông tin nhận dạng cá nhân nào từ trẻ em dưới 13 tuổi.",
    s6Title: "6. Cập nhật và Thay đổi chính sách",
    s6Body:
      "Chúng tôi có thể cập nhật Chính sách bảo mật này theo thời gian để phản ánh các thay đổi trong dịch vụ hoặc yêu cầu pháp lý mới. Mọi cập nhật sẽ được đăng công khai trên trang này cùng ngày sửa đổi mới nhất.",
    s7Title: "7. Thông tin liên hệ về Quyền riêng tư",
    s7Body:
      "Verdbench do Lê Nguyễn An Ninh phát triển và vận hành, và là bên chịu trách nhiệm về chính sách này. Nếu bạn có bất kỳ câu hỏi, thắc mắc hoặc yêu cầu nào liên quan đến Chính sách bảo mật này, xin vui lòng liên hệ qua Telegram:",
    backToDashboard: "← Quay lại Trang chủ Verdbench",
    toTerms: "Xem Điều khoản dịch vụ →",
  },
  {
    backHome: "Back to home",
    topTag: "Verdbench • 100% client-side privacy commitment",
    badge: "Data protection & privacy",
    title: "Privacy Policy",
    updated: "Last updated: October 1, 2026 • Applies to every service and tool on Verdbench.",
    pillarTitle: "Core commitment: a 100% client-side architecture",
    pillarBody:
      "Every tool on **Verdbench** (including the JSON formatter, JWT decoder, cURL converter, Regex tester, UUID generator and hashing tools) runs **100% in your browser's memory**. Your text, source code, API keys and tokens are **never sent to our servers**.",
    s1Title: "1. Data we process and collect",
    s1Intro: "At Verdbench your privacy comes first. When you use our tools:",
    s1Item1Label: "Developer input:",
    s1Item1:
      "JSON strings, JWTs, cURL commands, diff text or HMAC secrets you enter are processed locally with JavaScript and the Web Crypto API. Verdbench has no backend that stores or records this content.",
    s1Item2Label: "Files for checksums:",
    s1Item2:
      "When you drop a file to compute an MD5 or SHA-256 hash, the file is read directly through Web APIs (FileReader / ArrayBuffer) inside your browser and is not uploaded to the Internet.",
    s1Item3Label: "Device information and logs:",
    s1Item3:
      "We do not collect your IP address, browser fingerprint or your activity history for commercial purposes.",
    s2Title: "2. Use of cookies and Local Storage",
    s2Intro: "We use Local Storage and one interface cookie on your device for the sole purpose of improving your experience. There are no advertising or tracking cookies:",
    s2Card1Title: "Interface preferences (theme & language)",
    s2Card1: "Remembers your light/dark mode the language you chose (Vietnamese or English), and whether the sidebar is open (the `sidebar_state` cookie, kept for 1 year, only to remember the layout and never used for tracking).",
    s2Card2Title: "Temporary tool state",
    s2Card2: "Briefly keeps tool options (such as the C# model style or diff mode) for your next session.",
    s2Card3Title: "Last input & favorites",
    s2Card3:
      "What you typed into each tool (except JWTs), plus your favorite and recent tools, are remembered in your browser so they are still there next time. This data never leaves your device; you can delete it at any time with the \"Clear saved data\" button in the sidebar. Each tool also keeps its last 10 inputs (the History menu) so you can bring them back; tools that usually hold secrets, such as HMAC, passwords, PEM and .env, have history off by default, and you can turn it off or clear it at any time.",
    s2Card4Title: "Error log & error reports (optional)",
    s2Card4:
      "When an error occurs, the app writes a few log lines in your browser so you can copy them into a report. If the administrator has configured a report endpoint, you will see a checkbox (off by default) to send an anonymous report containing the error name, stack trace and page path (without query parameters or anything you entered). Nothing is sent unless you agree.",
    s3Title: "3. Advertising and third parties",
    s3Intro:
      "Verdbench currently **shows no ads** and **loads no third-party tracking or analytics code** (no Google AdSense, no Google Analytics, no social-media pixels).",
    s3Item1:
      "• **Check it yourself:** open your browser's Network tab while you use a tool, or see the [privacy verification](/verify-privacy) page. No request goes to an ad or tracking server.",
    s3Item2:
      "• **Exception when you use the in-browser AI tools:** Client-side Image OCR and Local Text Embeddings & Similarity download model files or language data from jsDelivr, projectnaptha.com and Hugging Face when you use them (those hosts see your IP address, as with any file download). What you type or the image you pick is not sent.",
    s3Item3:
      "• **If ads or analytics are added later:** this policy will be updated before they are switched on, together with a consent banner and a way to opt out.",
    s4Title: "4. Links to third-party websites",
    s4Body:
      "Our tools may link to external documentation (for example RFC standards, GitHub repositories, Next.js or Flutter docs). We are not responsible for the content or privacy policies of those websites. Please read the privacy policy of every site you visit.",
    s5Title: "5. Children's privacy (COPPA)",
    s5Body:
      "Verdbench is aimed at developers, software engineers and IT students. We do not knowingly collect personally identifiable information from children under 13.",
    s6Title: "6. Updates and changes to this policy",
    s6Body:
      "We may update this Privacy Policy from time to time to reflect changes in the service or new legal requirements. Every update will be published on this page together with the latest revision date.",
    s7Title: "7. Privacy contact",
    s7Body:
      "Verdbench is built and run by Lê Nguyễn An Ninh, who is responsible for this policy. If you have any questions, concerns or requests about this Privacy Policy, please contact them on Telegram:",
    backToDashboard: "← Back to the Verdbench dashboard",
    toTerms: "View the Terms of Service →",
  }
);
