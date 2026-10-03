import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
  toolName: "Trình xem trước Open Graph & SEO (Open Graph & SEO Previewer)",
  category: "Nhóm Văn bản (Text)",
  overview:
    'Một trang web được chia sẻ trên Facebook, Twitter hay xuất hiện trên kết quả tìm kiếm Google không hiển thị y hệt giao diện thật của nó - các nền tảng này đọc riêng các thẻ `<meta>` (thẻ Open Graph `og:*`, thẻ Twitter Card, thẻ `description`) để dựng "thẻ xem trước" (preview card) của riêng mình. Sai sót phổ biến nhất là viết title/description quá dài (bị cắt cụt giữa chừng), quên khai báo `og:image` đúng kích thước, hoặc không biết chính xác mã Next.js Metadata API cần viết thế nào. Trình xem trước Open Graph & SEO của DevForge giải quyết cả ba vấn đề: nhập metadata một lần, xem ngay mô phỏng chính xác bằng CSS trên cả ba nền tảng, kèm bộ đếm ký tự cảnh báo màu khi vượt giới hạn khuyến nghị, và xuất sẵn cả hai dạng code (HTML `<meta>` tags thuần và object `metadata` của Next.js App Router) để dán thẳng vào dự án.',
  features: [
    {
      title: "Mô phỏng chính xác 3 nền tảng bằng CSS thuần",
      description:
        "Thẻ xem trước Google Search (tiêu đề xanh, breadcrumb domain, mô tả xám), Facebook/LinkedIn (card ảnh lớn og:image) và Twitter (summary_large_image) được dựng bằng Tailwind CSS theo đúng tỷ lệ, màu sắc và kiểu chữ thật của từng nền tảng - không phải ảnh chụp màn hình tĩnh.",
    },
    {
      title: "Bộ đếm ký tự cảnh báo màu theo thời gian thực",
      description:
        "Title và Description được đếm ký tự liên tục với 3 mức màu (xanh lá: an toàn, vàng: gần giới hạn, đỏ: sẽ bị cắt cụt) dựa trên giới hạn hiển thị phổ biến của Google (60 ký tự cho tiêu đề, 160 ký tự cho mô tả).",
    },
    {
      title: "Tự phát hiện ảnh lỗi & xuất 2 định dạng code",
      description:
        "Nếu Image URL không tải được, khung ảnh tự chuyển sang trạng thái skeleton rõ ràng thay vì để trống hoặc vỡ layout. Phần code sinh sẵn gồm 2 tab: thẻ `<meta>` HTML thuần và object `export const metadata: Metadata` chuẩn Next.js App Router.",
    },
  ],
  cheatsheet: {
    title: "Giới hạn ký tự khuyến nghị & vai trò từng thẻ meta",
    description:
      'Vượt quá các giới hạn này không gây lỗi kỹ thuật, nhưng Google/mạng xã hội sẽ cắt cụt nội dung bằng dấu "...", làm mất thông tin quan trọng ở cuối câu:',
    headers: ["Thẻ meta", "Vai trò", "Giới hạn khuyến nghị"],
    rows: [
      [
        "title / og:title",
        "Tiêu đề hiển thị trên tab trình duyệt, kết quả tìm kiếm, link chia sẻ",
        "~60 ký tự",
      ],
      [
        "description / og:description",
        "Đoạn mô tả ngắn bên dưới tiêu đề",
        "~155-160 ký tự",
      ],
      [
        "og:image",
        "Ảnh đại diện hiển thị trên Facebook, LinkedIn, Twitter",
        "Khuyến nghị 1200×630px (tỷ lệ 1.91:1)",
      ],
      [
        "twitter:card",
        "Kiểu card Twitter - summary_large_image cho ảnh lớn",
        "Giá trị cố định, không đếm ký tự",
      ],
      [
        "canonical / og:url",
        "URL chuẩn của trang, tránh trùng lặp nội dung khi có nhiều URL trỏ cùng 1 trang",
        "Không giới hạn ký tự",
      ],
    ],
  },
  faqs: [
    {
      question:
        "Tại sao Google không hiển thị ảnh og:image trong bản xem trước Google Search?",
      answer:
        "Vì kết quả tìm kiếm tự nhiên (organic search result) tiêu chuẩn của Google không hiển thị ảnh trừ khi trang có structured data (schema.org) đặc biệt hoặc được Google Images/Discover thu thập riêng. og:image chủ yếu phục vụ việc chia sẻ trên mạng xã hội (Facebook, Twitter, LinkedIn, Zalo, Messenger...), không ảnh hưởng đến giao diện kết quả tìm kiếm thông thường - đây là lý do công cụ tách riêng tab Google Search không có ảnh.",
    },
    {
      question:
        "Vì sao cần cả hai bộ code HTML `<meta>` lẫn Next.js Metadata, dùng một trong hai không đủ sao?",
      answer:
        "Chúng phục vụ hai ngữ cảnh khác nhau: bộ thẻ HTML `<meta>` dùng khi bạn cần dán trực tiếp vào `<head>` của một trang tĩnh, CMS, hoặc framework không phải Next.js. Object `metadata` là API riêng của Next.js App Router (từ phiên bản 13+) - Next.js tự động sinh ra các thẻ `<meta>` tương ứng từ object này tại thời điểm build/render, đồng thời hỗ trợ thêm các tính năng như `metadataBase` để tự động ghép URL tương đối. Dùng đúng định dạng theo framework bạn đang chạy sẽ tránh được việc khai báo trùng lặp hoặc xung đột.",
    },
    {
      question:
        "Vì sao Facebook/LinkedIn đôi khi không cập nhật ảnh preview dù tôi đã đổi og:image?",
      answer:
        "Facebook và LinkedIn cache (lưu đệm) dữ liệu Open Graph của mỗi URL trong một khoảng thời gian để tránh phải tải lại metadata mỗi lần có người chia sẻ link. Sau khi đổi og:image hoặc title/description, bạn cần dùng công cụ debug chính thức của từng nền tảng (Facebook Sharing Debugger, LinkedIn Post Inspector) để buộc họ crawl lại - công cụ xem trước này mô phỏng kết quả DỰA TRÊN metadata bạn nhập, không phản ánh cache thực tế đang tồn tại trên các nền tảng đó.",
    },
    {
      question:
        "Khung ảnh hiện skeleton dù tôi chắc chắn URL ảnh đúng, vì sao?",
      answer:
        "Nhiều khả năng do CORS hoặc do server lưu trữ ảnh chặn hotlink (không cho phép tải ảnh từ domain khác ngoài domain gốc) - trình duyệt sẽ không hiển thị được ảnh đó trên bất kỳ trang nào khác domain gốc, kể cả khi URL hoàn toàn hợp lệ. Hãy thử mở trực tiếp URL ảnh trong một tab mới để xác nhận; nếu ảnh tải được khi mở trực tiếp nhưng không hiện trong công cụ, đó gần như chắc chắn là do chính sách CORS/hotlink-protection của nơi lưu trữ ảnh.",
    },
  ],
};
