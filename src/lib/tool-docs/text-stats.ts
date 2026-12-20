import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
  toolName: "Đếm từ & ký tự (Text Statistics)",
  category: "Nhóm Văn bản (Text)",
  overview:
    "Dán văn bản để biết ngay số ký tự, từ, câu, đoạn, dòng và số byte UTF-8, cùng thời gian đọc và nói ước tính, và các từ xuất hiện nhiều nhất. Hữu ích khi viết mô tả meta, tiêu đề, tweet, thông báo commit, chuỗi có giới hạn độ dài trong cơ sở dữ liệu hoặc API. Có thêm bộ xử lý theo dòng (sắp xếp, loại trùng, bỏ dòng trống…). Mọi thứ chạy trong trình duyệt, văn bản không được gửi đi.",
  features: [
    {
      title: "Đếm ký tự như người nhìn thấy",
      description:
        "Chữ có dấu tổ hợp, emoji kèm màu da hay emoji gia đình được tính là một ký tự (theo ranh giới grapheme của Unicode) thay vì nhiều như `.length` của JavaScript. Số byte UTF-8 hiển thị riêng để đối chiếu với giới hạn cột hoặc kích thước payload.",
    },
    {
      title: "Từ đúng cho tiếng Việt và nhiều ngôn ngữ",
      description:
        "Dùng bộ tách từ của trình duyệt nên dấu câu không bị tính là từ, và `Xin chào các bạn` ra 4 từ. Từ xuất hiện nhiều nhất không phân biệt hoa thường và bỏ các từ một chữ cái.",
    },
    {
      title: "Xử lý theo dòng",
      description:
        "Sắp xếp A→Z hoặc Z→A theo kiểu tự nhiên (`item2` trước `item10`), loại dòng trùng (giữ dòng đầu), bỏ dòng trống, cắt khoảng trắng hoặc đảo thứ tự. Kiểu xuống dòng (LF hay CRLF) được giữ nguyên.",
    },
  ],
  cheatsheet: {
    title: "Giới hạn độ dài thường gặp",
    description: "Một số mốc để đối chiếu (kiểm tra lại với dịch vụ bạn dùng):",
    headers: ["Nơi dùng", "Giới hạn", "Đơn vị"],
    rows: [
      ["Thẻ title (SEO)", "~60", "ký tự (Google cắt theo độ rộng điểm ảnh)"],
      ["Meta description", "~155", "ký tự"],
      ["Dòng đầu thông báo commit", "50 (khuyến nghị)", "ký tự"],
      ["VARCHAR(255) trong MySQL", "255", "ký tự (không phải byte, tùy bộ mã)"],
      ["Tweet / bài đăng ngắn", "280", "ký tự (CJK tính gấp đôi)"],
    ],
  },
  faqs: [
    {
      question: "Vì sao số ký tự ở đây khác `.length` trong JavaScript?",
      answer:
        "`.length` đếm đơn vị UTF-16, nên emoji hay chữ có dấu tổ hợp có thể tính là 2 hoặc hơn. Công cụ này đếm ký tự người dùng nhìn thấy (grapheme). Số byte UTF-8 được hiển thị riêng vì đó mới là thứ tính vào giới hạn lưu trữ.",
    },
    {
      question: "Thời gian đọc được tính thế nào?",
      answer:
        "Lấy số từ chia cho tốc độ trung bình: 200 từ mỗi phút khi đọc thầm và 130 từ mỗi phút khi nói. Đây chỉ là ước lượng, và tiếng Việt hay văn bản kỹ thuật thường đọc chậm hơn.",
    },
    {
      question: "Văn bản tôi dán có bị lưu lại không?",
      answer:
        "Trình duyệt chỉ nhớ nội dung trong máy bạn để lần sau mở lại (có thể xóa bằng nút Xóa dữ liệu lưu ở thanh bên). Không có gì được gửi lên máy chủ.",
    },
  ],
};
