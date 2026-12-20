import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
  toolName: "Giải mã PEM / chứng chỉ (PEM & Certificate Decoder)",
  category: "Nhóm Bảo mật (Security)",
  overview:
    "Chứng chỉ TLS thường được lưu dưới dạng PEM, một khối base64 nằm giữa `-----BEGIN CERTIFICATE-----` và `-----END CERTIFICATE-----`. Công cụ này đọc cấu trúc ASN.1 DER bên trong và hiển thị những gì lập trình viên hay cần kiểm tra: chủ thể, nhà phát hành, thời hạn, danh sách tên miền (SAN), thuật toán và kích thước khóa, mục đích sử dụng cùng vân tay SHA-256/SHA-1. Mọi thứ xử lý ngay trong trình duyệt bằng Web Crypto, không có gì được gửi đi.",
  features: [
    {
      title: "Mở tệp PKCS#12 (.p12 / .pfx)",
      description:
        "Chọn tệp và nhập mật khẩu, công cụ kiểm tra mã toàn vẹn (MAC) rồi giải mã các chứng chỉ ngay trong trình duyệt, đưa chúng vào ô nhập để xem chi tiết và kiểm tra chuỗi. Khóa riêng tư chỉ được đếm kèm loại khóa, không bao giờ hiển thị, lưu hay đưa vào liên kết chia sẻ; mật khẩu cũng không được lưu. Hỗ trợ mã hóa PBES2 (PBKDF2 + AES) mà OpenSSL 3, Java và Windows hiện đại ghi ra. Tệp cũ dùng 3DES/RC2 không giải mã được trong trình duyệt, công cụ sẽ hướng dẫn lệnh openssl để chuyển đổi.",
    },
    {
      title: "Kiểm tra chuỗi chứng chỉ",
      description:
        "Khi có từ hai chứng chỉ trở lên, công cụ sắp xếp từ lá đến gốc và kiểm tra liên kết tên và mã khóa, hạn dùng, cờ CA, keyCertSign và pathLength. Chữ ký không được xác minh và chứng chỉ trung gian còn thiếu không được tải từ mạng.",
    },
    {
      title: "Thông tin chứng chỉ X.509 đầy đủ",
      description:
        "Hiển thị Subject, Issuer, số serial, phiên bản, thuật toán ký, khoảng thời gian hiệu lực kèm trạng thái còn hạn hay hết hạn và số ngày còn lại, đồng thời đánh dấu chứng chỉ tự ký.",
    },
    {
      title: "Extension quan trọng được giải mã sẵn",
      description:
        "Subject Alternative Names (DNS, IP, email, URI), Basic Constraints (CA và độ sâu chuỗi), Key Usage, Extended Key Usage, Subject/Authority Key ID, cùng tên mọi extension khác có trong chứng chỉ.",
    },
    {
      title: "Khóa công khai và vân tay",
      description: "Cho biết loại khóa (RSA kèm số bit và exponent, EC kèm tên đường cong, Ed25519), và tính vân tay SHA-256, SHA-1 giống lệnh `openssl x509 -fingerprint` để đối chiếu.",
    },
    {
      title: "Nhiều khối PEM và cảnh báo khóa riêng tư",
      description:
        "Dán cả chuỗi chứng chỉ (leaf, intermediate, root) và mỗi cái hiện thành một thẻ. Khối `PRIVATE KEY` không bị giải mã, chỉ cảnh báo, và không bao giờ được lưu hay đưa vào liên kết chia sẻ.",
    },
  ],
  cheatsheet: {
    title: "Nhãn PEM thường gặp",
    description: "Dòng BEGIN cho biết loại dữ liệu bên trong:",
    headers: ["Nhãn", "Nội dung", "Công cụ này"],
    rows: [
      ["CERTIFICATE", "Chứng chỉ X.509", "Giải mã đầy đủ"],
      ["CERTIFICATE REQUEST", "CSR gửi cho CA", "Chủ thể, khóa, thuật toán ký, SAN yêu cầu, vân tay"],
      ["PUBLIC KEY / RSA PUBLIC KEY", "Khóa công khai SPKI hoặc PKCS#1", "Thuật toán, kích thước/đường cong, vân tay (khớp openssl)"],
      ["PRIVATE KEY / RSA PRIVATE KEY / EC PRIVATE KEY", "Khóa riêng tư", "Cảnh báo, không giải mã"],
    ],
  },
  faqs: [
    {
      question: "Dán chứng chỉ vào đây có an toàn không?",
      answer:
        "Chứng chỉ là dữ liệu công khai nên rất an toàn, và công cụ cũng chạy hoàn toàn trong trình duyệt. Ngược lại, tuyệt đối không dán khóa riêng tư thật vào bất kỳ website nào. Nếu vô tình dán, hãy bấm Xóa và tạo lại khóa nếu nghi ngờ bị lộ.",
    },
    {
      question: "Vì sao trạng thái 'hết hạn' lại tính theo giờ máy của tôi?",
      answer:
        "Trình duyệt không có cách nào biết giờ chính xác ngoài đồng hồ hệ thống. Nếu đồng hồ máy lệch, trạng thái hiệu lực có thể sai. Thời hạn hiển thị luôn ở UTC.",
    },
    {
      question: "Có kiểm tra chuỗi tin cậy hay chữ ký không?",
      answer:
        "Không. Công cụ chỉ đọc và hiển thị nội dung chứng chỉ, không xác thực chữ ký, chuỗi CA hay trạng thái thu hồi (CRL/OCSP). Để kiểm tra đầy đủ hãy dùng `openssl verify` hoặc trình duyệt thật.",
    },
  ],
};
