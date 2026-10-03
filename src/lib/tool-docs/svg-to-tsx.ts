import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
  toolName: "Chuyển đổi SVG sang React Component (SVG to TSX)",
  category: "Nhóm Thiết kế (Design)",
  overview:
    "Khi dán trực tiếp một file SVG (xuất từ Figma, Illustrator hoặc tải từ thư viện icon) vào JSX, trình biên dịch sẽ báo lỗi ngay vì SVG dùng cú pháp HTML/XML thuần (`class`, `stroke-width`, `fill-rule`...) trong khi JSX bắt buộc camelCase (`className`, `strokeWidth`, `fillRule`). Việc tự tay đổi từng thuộc tính, bọc component, thêm kiểu dữ liệu props và loại bỏ `xmlns` thừa là thao tác lặp đi lặp lại trong mọi dự án React. Công cụ Chuyển đổi SVG sang React Component của DevForge tự động hoá toàn bộ quy trình này bằng một trình phân tích XML nhẹ tự viết (không phụ thuộc DOMParser hay @svgr/core bản đầy đủ của Node.js), đảm bảo chạy mượt 100% trên trình duyệt: dán mã SVG, chọn các tuỳ chọn (TypeScript, React Native, tên component), nhận ngay component `.tsx` sẵn sàng dùng, có thể sao chép hoặc tải về.",
  features: [
    {
      title: "Chuyển đổi thuộc tính HTML/XML sang JSX chuẩn",
      description:
        'Tự động đổi hơn 70 thuộc tính SVG kinh điển (class → className, stroke-width → strokeWidth, fill-rule → fillRule, xlink:href → xlinkHref hoặc href...) và chuyển `style="..."` dạng chuỗi CSS sang object literal `style={{ ... }}` hợp lệ trong JSX.',
    },
    {
      title: "Xuất component dùng được ngay, có kiểu dữ liệu",
      description:
        'Tick "TypeScript" để sinh thêm interface props mở rộng từ SVGProps<SVGSVGElement> (hoặc SvgProps nếu chọn React Native), và phần tử gốc luôn được gắn `{...props}` để component nhận mọi prop tuỳ chỉnh từ nơi gọi (ghi đè width, className, onClick...).',
    },
    {
      title: "Hỗ trợ cả web lẫn React Native",
      description:
        'Tick "React Native" để đổi toàn bộ thẻ sang các component tương ứng của react-native-svg (svg→Svg, path→Path, circle→Circle...) và tự sinh đúng câu lệnh import chỉ gồm những thẻ thực sự được dùng trong file SVG đó.',
    },
  ],
  cheatsheet: {
    title: "Bảng quy đổi thuộc tính SVG → JSX thường gặp",
    description:
      'Một số thuộc tính HTML/SVG kinh điển hay gây lỗi "Unknown DOM property" nhất khi dán thẳng vào JSX mà chưa đổi tên:',
    headers: ["Thuộc tính SVG", "Tên JSX tương ứng", "Ghi chú"],
    rows: [
      [
        "class",
        "className",
        "Giống hệt quy tắc chuyển đổi của JSX cho thẻ HTML thường",
      ],
      [
        "stroke-width",
        "strokeWidth",
        "Mọi thuộc tính presentation có dấu gạch ngang đều chuyển thành camelCase",
      ],
      [
        "fill-rule / clip-rule",
        "fillRule / clipRule",
        "Thường gặp ở icon dùng kỹ thuật cắt hình (clip path)",
      ],
      [
        "xlink:href",
        "xlinkHref (hoặc href nếu xoá xmlns)",
        "Thuộc tính có namespace - React map thành một từ camelCase duy nhất",
      ],
      [
        'style="fill:red"',
        'style={{ fill: "red" }}',
        "Chuỗi CSS inline phải chuyển thành object literal, không giữ dạng chuỗi",
      ],
    ],
  },
  faqs: [
    {
      question:
        "Vì sao công cụ không dùng DOMParser của trình duyệt để phân tích SVG?",
      answer:
        "Vì DevForge render trước (pre-render) nhiều trang ở phía server khi build để tối ưu SEO, mà DOMParser chỉ tồn tại trong môi trường trình duyệt - gọi nó lúc build sẽ làm quá trình build thất bại. Công cụ tự viết một trình quét chuỗi (regex-based tokenizer) hoạt động giống nhau ở cả server lẫn trình duyệt, vừa an toàn cho build vừa tránh phải tải thêm thư viện XML parser nặng.",
    },
    {
      question:
        "Vì sao không dùng thẳng @svgr/core - thư viện chuẩn mà nhiều công cụ khác dùng?",
      answer:
        "@svgr/core được thiết kế để chạy trong Node.js (dùng Babel để sinh AST và code), không phải để đóng gói chạy trong trình duyệt - mang nó vào bundle client sẽ kéo theo rất nhiều phụ thuộc không cần thiết, đi ngược lại nguyên tắc 100% client-side nhẹ của DevForge. Một trình phân tích XML tối giản tự viết đủ để xử lý chính xác các file SVG icon thông thường mà không phải đánh đổi kích thước bundle.",
    },
    {
      question:
        "Tại sao phần tử gốc luôn có thêm `{...props}` dù tôi không có thuộc tính nào tên là props?",
      answer:
        "Đây là quy ước chuẩn khi viết component icon tái sử dụng được: `{...props}` cho phép nơi gọi component truyền thêm (hoặc ghi đè) bất kỳ thuộc tính nào - như `width`, `height`, `className`, `onClick`, `aria-label` - mà không cần bạn phải khai báo thủ công từng prop một. Vì nó được đặt ở cuối danh sách thuộc tính, giá trị truyền vào từ bên ngoài sẽ luôn được ưu tiên hơn giá trị mặc định lấy từ SVG gốc.",
    },
    {
      question: "Chế độ React Native có hoạt động với mọi loại SVG không?",
      answer:
        "Công cụ hỗ trợ ánh xạ sẵn khoảng 25 thẻ SVG phổ biến nhất sang đúng component của react-native-svg (Path, Circle, Rect, G, Defs, LinearGradient...). Với các thẻ hiếm gặp hơn (đặc biệt là nhóm bộ lọc fe* như feGaussianBlur, feColorMatrix - vốn react-native-svg hỗ trợ rất hạn chế), công cụ sẽ viết hoa chữ cái đầu làm phỏng đoán hợp lý, nhưng bạn nên kiểm tra lại tài liệu react-native-svg trước khi dùng cho các SVG phức tạp có hiệu ứng lọc.",
    },
  ],
};
