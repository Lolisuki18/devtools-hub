import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
    toolName: "Sân chơi Mật mã Kháng Lượng tử (Post-Quantum Cryptography Playground)",
    category: "Nhóm Bảo mật (Security)",
    overview:
      "Sự phát triển nhanh chóng của Máy tính Lượng tử có liên quan mật mã (Cryptographically Relevant Quantum Computer - CRQC) đang đe dọa phá hủy hoàn toàn nền tảng an ninh thông tin toàn cầu. Với thuật toán Shor, các thuật toán khóa công khai kinh điển như RSA, Diffie-Hellman và Elliptic Curve Cryptography (ECC) sẽ bị bẻ gãy trong thời gian đa thức. Nhằm đối phó với cuộc khủng hoảng này, Viện Tiêu chuẩn và Công nghệ Quốc gia Hoa Kỳ (NIST) đã chính thức chuẩn hóa bộ tiêu chuẩn Mật mã Kháng Lượng tử (PQC) vào năm 2024: FIPS 203 (ML-KEM / Kyber), FIPS 204 (ML-DSA / Dilithium) và FIPS 205 (SLH-DSA). Công cụ này cung cấp môi trường thực nghiệm tương tác 100% trên trình duyệt, cho phép kỹ sư bảo mật và lập trình viên tạo khóa, đóng gói khóa bí mật, ký số và phân tích tác động phân mảnh gói tin TCP MTU trong thế giới hậu lượng tử.",
    features: [
      {
        title: "Cơ chế Đóng gói Khóa NIST FIPS 203 (ML-KEM-768 / Kyber)",
        description:
          "Trực tiếp tạo cặp khóa dựa trên cấu trúc mạng lưới (Module-LWE), thực thi quy trình Encapsulate và Decapsulate để thỏa thuận khóa đối xứng 256-bit an toàn mà không cần truyền khóa thô qua mạng.",
      },
      {
        title: "Chữ ký Số Kháng Lượng tử NIST FIPS 204 (ML-DSA-65 / Dilithium)",
        description:
          "Tạo chữ ký số kháng lượng tử cho dữ liệu văn bản hoặc token xác thực, kiểm tra tính toàn vẹn và mô phỏng tấn công chỉnh sửa nội dung (Tampering attack) để kiểm chứng cơ chế xác minh mật mã.",
      },
      {
        title: "Ma trận So sánh Kích thước: Cổ điển vs Kháng Lượng tử",
        description:
          "Biểu đồ trực quan so sánh kích thước khóa và bản mã/chữ ký giữa RSA-2048, ECC P-256 và ML-KEM/ML-DSA, làm rõ sự đánh đổi kỹ thuật giữa độ an toàn lượng tử và dung lượng băng thông.",
      },
      {
        title: "Mô phỏng Phân mảnh Gói tin TCP MTU (1500 Bytes Limit)",
        description:
          "Mô hình hóa quá trình truyền tải khóa PQC qua giao thức mạng, trực quan hóa việc khóa PQC tràn qua 2-3 gói tin TCP và phân tích rủi ro độ trễ bắt tay TLS 1.3 cũng như hiện tượng rớt gói trên UDP/QUIC.",
      },
      {
        title: "Cảnh báo Mối đe dọa 'Harvest Now, Decrypt Later' (HNDL)",
        description:
          "Giải thích nguy cơ các tác nhân đe dọa thu thập lưu lượng truy cập mã hóa hiện tại để giải mã hồi tố trong tương lai, cùng lộ trình di chuyển sang mật mã hậu lượng tử từ nay đến năm 2035.",
      },
    ],
    cheatsheet: {
      title: "Bảng tra cứu Đặc tả Thuật toán Mật mã Cổ điển và Kháng Lượng tử",
      description:
        "So sánh các tham số cốt lõi giữa hệ thống mật mã trước và sau kỷ nguyên máy tính lượng tử:",
      headers: [
        "Thuật toán",
        "Tiêu chuẩn",
        "Bài toán Nền tảng",
        "Public Key",
        "Ciphertext / Sig",
        "Độ an toàn Lượng tử",
      ],
      rows: [
        [
          "RSA-2048",
          "PKCS #1 / RFC 8017",
          "Phân tích thừa số nguyên (Integer Factorization)",
          "256 bytes",
          "256 bytes",
          "Bị bẻ gãy hoàn toàn bởi Shor (0-bit)",
        ],
        [
          "ECC P-256",
          "SEC 2 / FIPS 186-4",
          "Logarit rời rạc đường cong Elliptic (ECDLP)",
          "65 bytes",
          "64 bytes",
          "Bị bẻ gãy hoàn toàn bởi Shor (0-bit)",
        ],
        [
          "ML-KEM-768 (Kyber)",
          "NIST FIPS 203 (2024)",
          "Module Learning with Errors (M-LWE trên Lattice)",
          "1,184 bytes",
          "1,088 bytes",
          "NIST Level 3 (Kháng lượng tử tuyệt đối)",
        ],
        [
          "ML-DSA-65 (Dilithium)",
          "NIST FIPS 204 (2024)",
          "Module Short Integer Solution (M-SIS trên Lattice)",
          "1,952 bytes",
          "3,309 bytes",
          "NIST Level 3 (Kháng lượng tử tuyệt đối)",
        ],
        [
          "SLH-DSA-SHA2-128f (SPHINCS+)",
          "NIST FIPS 205 (2024)",
          "Chữ ký dựa trên hàm băm (Stateless Hash-based)",
          "32 bytes",
          "~17,088 bytes",
          "NIST Level 1 (Bảo thủ, không phụ thuộc Lattice)",
        ],
      ],
    },
    faqs: [
      {
        question: "Mối đe dọa 'Harvest Now, Decrypt Later' (HNDL) nguy hiểm như thế nào?",
        answer:
          "HNDL là chiến lược mà nhiều chuyên gia cho rằng các tổ chức tình báo và tin tặc đã và đang thực hiện: họ chặn bắt và lưu trữ toàn bộ lưu lượng mạng được mã hóa (dữ liệu quân sự, tài chính, hồ sơ y tế, bí mật thương mại). Dù hiện tại các khóa RSA-2048 hay ECC chưa thể bị bẻ gãy bằng máy tính cổ điển, nhưng trong 10-15 năm tới khi máy tính lượng tử đạt đủ số lượng Qubit cần thiết, toàn bộ dữ liệu lưu trữ này sẽ bị giải mã hàng loạt. Những dữ liệu có thời hạn bảo mật dài (20-50 năm) đang đứng trước nguy cơ bị phơi bày nếu không được bảo vệ bằng PQC ngay từ bây giờ.",
      },
      {
        question: "Thuật toán Shor bẻ gãy RSA và ECC bằng cách nào?",
        answer:
          "Thuật toán Shor (được Peter Shor phát minh năm 1994) tận dụng hiện tượng biến đổi Fourier lượng tử (Quantum Fourier Transform) để tìm chu kỳ của một hàm số trong thời gian đa thức O(log³ N). Độ an toàn của RSA dựa trên độ khó của việc phân tích một số nguyên cực lớn thành tích 2 số nguyên tố, còn ECC dựa trên bài toán logarit rời rạc trên đường cong elliptic. Máy tính cổ điển cần một khoảng thời gian không khả thi để giải các bài toán này, còn máy tính lượng tử đủ lớn chạy thuật toán Shor có thể giải chúng trong thời gian đa thức.",
      },
      {
        question: "Tại sao Mật mã Mạng lưới (Lattice-based Cryptography) lại an toàn trước máy tính lượng tử?",
        answer:
          "Mật mã mạng lưới dựa trên các bài toán hình học trong không gian nhiều chiều (hàng trăm đến hàng nghìn chiều), tiêu biểu là bài toán Vector ngắn nhất (Shortest Vector Problem - SVP) và Learning With Errors (LWE). Trong không gian nhiều chiều này, cấu trúc toán học không có tính chu kỳ đơn giản như các nhóm hữu hạn hay đường cong elliptic, do đó thuật toán Shor hoàn toàn bất lực. Hiện nay chưa có bất kỳ thuật toán lượng tử nào có khả năng giải các bài toán mạng lưới này trong thời gian đa thức.",
      },
      {
        question: "Kích thước khóa PQC lớn ảnh hưởng như thế nào đến mạng máy tính và giao thức TLS 1.3?",
        answer:
          "Kích thước khóa công khai và bản mã của ML-KEM-768 lần lượt là 1,184 bytes và 1,088 bytes, lớn hơn gấp 18 lần so với ECC P-256 (65 bytes). Khi cộng thêm tiêu đề gói tin và các tiện ích mở rộng của TLS 1.3, gói tin ClientHello sẽ vượt quá kích thước MTU tiêu chuẩn của Ethernet (1,500 bytes) và TCP MSS (1,460 bytes). Điều này có thể buộc gói tin phải phân mảnh thành 2 hoặc 3 gói TCP, làm tăng nguy cơ bị rớt gói trên đường truyền UDP (như giao thức QUIC / HTTP/3), tăng độ trễ bắt tay mạng (Handshake latency) và có thể bị các thiết bị mạng trung gian (Middleboxes) lỗi thời chặn lại.",
      },
      {
        question: "Chế độ lai (Hybrid Key Exchange) là gì và tại sao Chrome/Firefox đang sử dụng?",
        answer:
          "Trong giai đoạn chuyển giao hiện nay, các chuyên gia mật mã áp dụng cơ chế lai (Hybrid), tiêu biểu là 'X25519 + ML-KEM-768'. Trong cơ chế này, hai bên sẽ thỏa thuận khóa bằng cả hai thuật toán song song và kết hợp hai khóa bí mật lại với nhau bằng hàm băm KDF (Key Derivation Function). Nhờ đó, nếu một trong hai thuật toán bị phát hiện có lỗ hổng toán học trong tương lai, kết nối vẫn được bảo vệ an toàn bởi thuật toán còn lại, mang lại sự kết hợp hoàn hảo giữa độ tin cậy đã qua kiểm chứng của mật mã cổ điển và khả năng phòng thủ lượng tử của PQC.",
      },
    ],
  };
