import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
    toolName: "Máy tính quyền chmod (chmod Calculator)",
    category: "Nhóm Bảo mật (Security)",
    overview:
      "Quyền tệp Unix gồm ba nhóm (chủ sở hữu, nhóm, người khác) và ba quyền (đọc, ghi, thực thi), thường được viết ở dạng bát phân như `755` hoặc ký hiệu như `rwxr-xr-x`. Việc quy đổi trong đầu rất dễ sai, và một con số sai (nổi tiếng là `chmod 777`) có thể mở toang lỗ hổng bảo mật. Công cụ này cho bạn tick ô quyền, đổi qua lại hai dạng biểu diễn theo cả hai chiều, hỗ trợ các bit đặc biệt setuid/setgid/sticky, sinh sẵn lệnh `chmod` và cảnh báo khi cấu hình có rủi ro.",
    features: [
      {
        title: "Đồng bộ hai chiều giữa ô tick, bát phân và ký hiệu",
        description:
          "Sửa bất kỳ ô nào — tick, số `755` hay chuỗi `rwxr-xr-x` (có hoặc không ký tự loại tệp đứng đầu như trong `ls -l`) — hai ô còn lại cập nhật theo ngay lập tức.",
      },
      {
        title: "Bit đặc biệt setuid, setgid, sticky",
        description:
          "Hiển thị đúng dạng bốn chữ số (`4755`, `1777`) và ký hiệu `s`, `S`, `t`, `T` theo quy ước của `ls`, phân biệt trường hợp có và không có quyền thực thi.",
      },
      {
        title: "Lệnh sẵn dùng và cảnh báo an toàn",
        description:
          "Sinh `chmod 755 file.txt` (có tuỳ chọn `-R`, tự đặt dấu nháy khi đường dẫn có ký tự đặc biệt) và nhắc khi người khác có quyền ghi, khi dùng setuid/setgid hay sticky bit.",
      },
    ],
    cheatsheet: {
      title: "Các mức quyền thường dùng",
      description: "Mỗi chữ số bát phân là tổng của đọc (4) + ghi (2) + thực thi (1):",
      headers: ["Bát phân", "Ký hiệu", "Dùng cho"],
      rows: [
        ["644", "rw-r--r--", "Tệp thường: chủ ghi được, mọi người đọc được"],
        ["755", "rwxr-xr-x", "Thư mục và script thực thi"],
        ["600", "rw-------", "Khoá riêng tư SSH, tệp bí mật"],
        ["700", "rwx------", "Thư mục chỉ chủ sở hữu được truy cập (~/.ssh)"],
        ["1777", "rwxrwxrwt", "Thư mục dùng chung như /tmp (sticky bit)"],
      ],
    },
    faqs: [
      {
        question: "Vì sao không nên dùng chmod 777?",
        answer:
          "777 cấp quyền đọc, ghi và thực thi cho mọi người dùng trên máy. Một tiến trình hoặc tài khoản khác bị chiếm quyền có thể sửa hoặc thay thế tệp của bạn. Hầu như luôn có giải pháp an toàn hơn: đặt đúng chủ sở hữu/nhóm bằng `chown` và dùng 644/755 (hoặc 664/775 khi cần nhóm cùng ghi).",
      },
      {
        question: "Quyền thực thi (x) trên thư mục nghĩa là gì?",
        answer:
          "Với thư mục, `x` là quyền \"đi vào\" (truy cập các mục bên trong và `cd`), còn `r` là quyền liệt kê nội dung. Một thư mục có `r` mà thiếu `x` cho phép xem tên tệp nhưng không truy cập được tệp; vì vậy thư mục thường dùng 755 chứ không phải 644.",
      },
      {
        question: "Sticky bit, setuid và setgid dùng khi nào?",
        answer:
          "Sticky bit trên thư mục (như /tmp) chỉ cho chủ tệp xoá hoặc đổi tên tệp của mình. setuid/setgid trên tệp thực thi chạy chương trình với quyền của chủ sở hữu/nhóm (ví dụ `passwd`); chúng rất nhạy cảm về bảo mật nên chỉ dùng khi thật cần và với chương trình được kiểm chứng.",
      },
    ],
  };
