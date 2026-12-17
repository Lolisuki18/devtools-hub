import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
  toolName: "Máy tính CIDR / Subnet (CIDR Calculator)",
  category: "Nhóm Dữ liệu (Data)",
  overview:
    "Nhập một địa chỉ hoặc dải CIDR (IPv4 hay IPv6), công cụ cho biết địa chỉ mạng, broadcast, mặt nạ, wildcard, host đầu và cuối, tổng số địa chỉ, số host dùng được và loại dải (riêng tư, loopback, link-local, tài liệu…). Có thêm ô kiểm tra một IP có nằm trong dải không và chia dải thành các subnet nhỏ hơn. Mọi tính toán chạy trong trình duyệt bằng số nguyên lớn, không gửi gì ra ngoài.",
  features: [
    {
      title: "IPv4 và IPv6",
      description: "Nhận 10.0.0.0/16, địa chỉ đơn (hiểu là /32 hoặc /128), cặp địa chỉ và mặt nạ dạng chấm (192.168.1.0 255.255.255.0) và IPv6 rút gọn hay đầy đủ, kể cả dạng nhúng IPv4. Địa chỉ IPv6 xuất ra theo quy tắc rút gọn RFC 5952.",
    },
    {
      title: "Quy ước host đúng chuẩn",
      description: "Với IPv4 từ /30 trở lên, địa chỉ mạng và broadcast không tính là host. /31 dùng cả hai địa chỉ cho liên kết điểm-điểm (RFC 3021) và /32 là một host duy nhất. IPv6 không có broadcast.",
    },
    {
      title: "Kiểm tra IP trong dải và chia subnet",
      description: "Dán một IP để biết nó nằm trong dải hay không; chọn prefix dài hơn để chia thành các subnet đều nhau. Danh sách hiện tối đa 256 subnet đầu nhưng vẫn cho biết tổng số.",
    },
  ],
  cheatsheet: {
    title: "Prefix IPv4 thường gặp",
    description: "Số host dùng được theo độ dài prefix.",
    headers: ["Prefix", "Mặt nạ", "Host dùng được"],
    rows: [
      ["/8", "255.0.0.0", "16.777.214"],
      ["/16", "255.255.0.0", "65.534"],
      ["/24", "255.255.255.0", "254"],
      ["/26", "255.255.255.192", "62"],
      ["/30", "255.255.255.252", "2"],
      ["/31", "255.255.255.254", "2 (điểm-điểm)"],
      ["/32", "255.255.255.255", "1"],
    ],
  },
  faqs: [
    {
      question: "Vì sao công cụ báo bit host khác 0?",
      answer: "Nếu bạn nhập 192.168.1.77/24, phần .77 thuộc phần host của dải nên không phải địa chỉ mạng. Công cụ vẫn tính đúng theo địa chỉ mạng 192.168.1.0/24 và nhắc bạn điều này, vì nhiều cấu hình tường lửa hoặc bảng định tuyến từ chối dạng đó.",
    },
    {
      question: "Dải 100.64.0.0/10 là gì?",
      answer: "Đó là không gian dùng chung cho CGNAT (RFC 6598) của nhà mạng. Nó không phải riêng tư theo RFC 1918 và cũng không định tuyến được trên Internet công cộng nên công cụ gắn nhãn riêng.",
    },
    {
      question: "IPv6 /64 có bao nhiêu địa chỉ?",
      answer: "2 mũ 64, khoảng 1,8 x 10^19. Đây là kích thước subnet chuẩn cho một mạng LAN IPv6 vì SLAAC cần 64 bit cho phần định danh giao diện.",
    },
  ],
};
