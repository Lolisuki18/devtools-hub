import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
    toolName: "Trình xem vật lý Spring (Framer Motion Spring Visualizer)",
    category: "Nhóm Thiết kế (Design)",
    overview:
      "Hệ thống animation `type: \"spring\"` của framer-motion mô phỏng một lò xo vật lý thực thụ thay vì dùng easing curve cố định (ease-in-out, cubic-bezier...). Ba tham số stiffness (độ cứng), damping (độ giảm chấn) và mass (khối lượng) tương tác với nhau theo phương trình dao động điều hòa tắt dần, khiến việc hình dung trước \"cảm giác chuyển động\" chỉ bằng cách đọc số thuần túy gần như bất khả thi — nhà phát triển thường phải sửa số, lưu file, chờ hot-reload, xem lại trên trình duyệt, lặp đi lặp lại hàng chục lần. Trình xem vật lý Spring của Verdbench giải quyết đúng vòng lặp đó: mọi thay đổi trên thanh trượt được áp dụng tức thì lên một khối hộp thử nghiệm thật (dựng bằng chính framer-motion) và một biểu đồ đường cong dao động, đồng thời luôn hiển thị sẵn đoạn mã `<motion.div>` tương ứng để sao chép thẳng vào dự án.",
    features: [
      {
        title: "Mô phỏng vật lý thời gian thực",
        description:
          "Thanh trượt stiffness, damping, mass, velocity cập nhật ngay lập tức cả khối hộp thử nghiệm lẫn đường cong dao động, dựa trên phép tích phân số của phương trình lò xo tắt dần — cùng mô hình vật lý mà framer-motion dùng nội bộ.",
      },
      {
        title: "Ba cách kích hoạt animation",
        description:
          "Có thể nhấn (tap) hoặc di chuột (hover) trực tiếp vào khối hộp, hoặc dùng nút \"Phát / Phát lại\" riêng — mỗi lần kích hoạt đều phát lại animation từ đầu để dễ so sánh các cấu hình khác nhau.",
      },
      {
        title: "Xuất mã React chính xác tức thì",
        description:
          "Khối mã `<motion.div transition={{ type: \"spring\", ... }}>` được sinh ra và tô màu cú pháp theo đúng giá trị hiện tại của các thanh trượt, kèm nút sao chép — dán thẳng vào component React mà không cần chỉnh sửa gì thêm.",
      },
    ],
    cheatsheet: {
      title: "Ý nghĩa các tham số spring của framer-motion",
      description:
        "Bốn tham số điều khiển toàn bộ \"cảm giác\" của chuyển động spring, tương tự như một lò xo vật lý thật ngoài đời:",
      headers: ["Tham số", "Vai trò", "Ảnh hưởng khi tăng giá trị"],
      rows: [
        [
          "stiffness",
          "Độ cứng của lò xo — lực kéo vật thể về vị trí đích",
          "Chuyển động nhanh hơn, dứt khoát hơn, dễ gây nảy (overshoot) nếu damping thấp",
        ],
        [
          "damping",
          "Lực cản/ma sát làm tắt dần dao động",
          "Giảm độ nảy, chuyển động êm và dừng nhanh hơn; quá cao sẽ mất cảm giác lò xo (giống easing thường)",
        ],
        [
          "mass",
          "Khối lượng \"ảo\" của vật thể đang chuyển động",
          "Tăng mass làm chuyển động chậm, nặng nề và dao động lâu tắt hơn dù stiffness/damping không đổi",
        ],
        [
          "velocity",
          "Vận tốc ban đầu khi animation bắt đầu",
          "Giá trị khác 0 khiến vật thể \"xuất phát\" như đã đang chuyển động (hữu ích khi nối tiếp một animation khác)",
        ],
      ],
    },
    faqs: [
      {
        question: "Vì sao cùng một bộ số stiffness/damping/mass nhưng animation lại thấy khác nhau giữa các dự án?",
        answer:
          "Vì thời gian hoàn thành và độ nảy của spring phụ thuộc vào biên độ di chuyển thực tế (ví dụ di chuyển 50px sẽ \"nhanh và dứt khoát\" hơn cảm giác so với di chuyển 500px với cùng một bộ tham số). Công cụ này dùng biên độ cố định (200px) để bạn có một chuẩn tham chiếu nhất quán khi so sánh các cấu hình; khi áp dụng vào dự án thật với biên độ khác, cảm giác có thể cần tinh chỉnh lại đôi chút.",
      },
      {
        question: "Đường cong dao động trong công cụ được tính như thế nào?",
        answer:
          "Bằng tích phân số (numerical integration) phương trình dao động điều hòa tắt dần: gia tốc = (-stiffness × độ lệch - damping × vận tốc) / mass, lặp lại theo từng bước thời gian rất nhỏ (1/120 giây) cho đến khi vật thể ổn định tại vị trí đích. Đây chính là mô hình vật lý nền tảng mà `type: \"spring\"` của framer-motion sử dụng, nên đường cong phản ánh sát với animation thật.",
      },
      {
        question: "Tại sao nên dùng spring thay vì transition duration + easing cố định?",
        answer:
          "Easing cố định (vd. ease-in-out 0.3s) luôn chạy đúng 0.3 giây bất kể vật thể đang ở trạng thái nào, nên khi animation bị ngắt giữa chừng (ví dụ người dùng tương tác lại trước khi animation trước kết thúc) sẽ có cảm giác giật. Spring tính toán dựa trên vận tốc hiện tại, nên có thể mượt mà tiếp nối hoặc đảo chiều animation đang chạy dở — đây là lý do framer-motion khuyến khích dùng spring cho các tương tác người dùng trực tiếp (kéo, thả, vuốt).",
      },
      {
        question: "Giá trị velocity nên để khi nào khác 0?",
        answer:
          "Để mặc định 0 trong hầu hết trường hợp — animation sẽ bắt đầu từ trạng thái đứng yên. Chỉ nên đặt velocity khác 0 khi bạn muốn mô phỏng việc animation này tiếp nối ngay sau một chuyển động khác đang có vận tốc (ví dụ: người dùng vừa kéo-thả (drag) một phần tử rồi thả tay, framer-motion có thể lấy vận tốc kéo thả đó làm velocity ban đầu cho animation \"bay\" tiếp theo).",
      },
    ],
  };
