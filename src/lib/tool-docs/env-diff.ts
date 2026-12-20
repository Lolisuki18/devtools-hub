import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
  toolName: "So sánh .env (.env Diff)",
  category: "Nhóm Dữ liệu (Data)",
  overview:
    "Khi ứng dụng chạy được ở máy bạn nhưng lỗi ở môi trường khác, nguyên nhân hay nằm ở một biến môi trường thiếu hoặc khác giá trị giữa `.env.example`, `.env.staging` và `.env.production`. Công cụ này đọc hai tệp `.env` theo quy ước dotenv rồi so sánh từng biến: biến nào chỉ có ở một bên, biến nào đổi giá trị, biến nào có giá trị ở bên này nhưng để trống ở bên kia. Vì tệp `.env` thường chứa bí mật, giá trị được che theo mặc định, bảng chỉ hiện tên biến và trạng thái, và bạn có thể chép danh sách tên biến để dán vào ticket mà không lộ giá trị nào. Mọi thứ chạy trong trình duyệt, không lưu và không có liên kết chia sẻ.",
  features: [
    {
      title: "So sánh theo tên biến, không theo thứ tự dòng",
      description:
        "Thứ tự dòng, chú thích, dòng trống, tiền tố `export` và dấu ngoặc kép không làm hai tệp bị coi là khác nhau. Mỗi biến được xếp vào một trong bốn trạng thái: giống, đổi, thêm (chỉ có ở B) hoặc bớt (chỉ có ở A), và có thể lọc theo từng trạng thái.",
    },
    {
      title: "So sánh nhiều môi trường trong một bảng",
      description:
        "Chế độ Nhiều môi trường nhận từ 2 đến 5 tệp (ví dụ dev, staging, production), mỗi cột là một môi trường. Mỗi biến được xếp vào giống, khác nhau hoặc thiếu, và hàng thiếu ghi rõ thiếu ở môi trường nào. Đây là cách nhanh nhất để thấy biến nào mới chỉ được thêm ở một nơi. Mọi ô nhập đều nhận tệp thả vào hoặc chọn bằng nút Mở tệp; tệp được đọc ngay trong trình duyệt và không được tải lên đâu cả.",
    },
    {
      title: "Tạo .env.example từ .env",
      description:
        "Chế độ Tạo .env.example xóa mọi giá trị nhưng giữ tên biến, `export`, chú thích, dòng trống và thứ tự. Giá trị nhiều dòng như khóa riêng tư bị xóa hết, và không phần nào của giá trị lọt vào kết quả. Bạn có thể chép hoặc tải về. Chú thích vẫn được giữ nguyên, nên công cụ quét kết quả và cảnh báo (chỉ báo số dòng và loại) khi còn khóa riêng tư, token, JWT, địa chỉ có mật khẩu hoặc biến bí mật bị comment; hãy đọc lại trước khi commit.",
    },
    {
      title: "Che giá trị theo mặc định",
      description:
        "Cột giá trị hiện dấu chấm giống nhau bất kể độ dài, nên cũng không lộ độ dài bí mật. Chỉ khi bấm Hiện giá trị mới thấy nội dung, kèm một dòng nhắc rằng giá trị đang hiện trên màn hình.",
    },
    {
      title: "Phát hiện bí mật chưa điền",
      description:
        "Biến có giá trị ở một bên nhưng để trống ở bên kia được gom vào một cảnh báo riêng, vì đó thường là khóa API hoặc mật khẩu bị quên khi sao chép từ `.env.example`.",
    },
    {
      title: "Nội suy biến và cảnh báo cú pháp",
      description:
        "Bật nội suy để `${HOST}` được thay bằng giá trị thật trước khi so sánh, nên hai tệp viết khác nhưng cho cùng kết quả sẽ được coi là giống. Dòng sai dạng, chuỗi trong ngoặc không đóng, biến khai báo hai lần hoặc tham chiếu biến chưa định nghĩa được báo kèm số dòng của từng tệp.",
    },
    {
      title: "Chép danh sách biến, không kèm giá trị",
      description:
        "Nút chép tạo một danh sách ngắn các tên biến chỉ có ở A, chỉ có ở B và khác giá trị, an toàn để dán vào chat hoặc ticket.",
    },
  ],
  cheatsheet: {
    title: "Cách đọc kết quả",
    description: "Ý nghĩa của từng trạng thái và việc nên làm tiếp:",
    headers: ["Trạng thái", "Ý nghĩa", "Nên kiểm tra"],
    rows: [
      ["Giống", "Biến có ở cả hai tệp với cùng giá trị", "Thường không cần làm gì; ẩn đi bằng bộ lọc"],
      ["Đổi", "Biến có ở cả hai nhưng giá trị khác", "Với URL, cổng, cờ bật tắt, xem sự khác biệt có chủ ý không"],
      ["Thêm", "Chỉ tệp B có biến này", "Biến mới ở môi trường đích; tệp mẫu có thể thiếu nó"],
      ["Bớt", "Chỉ tệp A có biến này", "Biến bị thiếu ở môi trường đích là nguyên nhân phổ biến của lỗi chỉ xảy ra ở đó"],
      ["Rỗng ở một bên", "Có giá trị ở một tệp, để trống ở tệp kia", "Thường là khóa hoặc mật khẩu chưa được điền"],
    ],
  },
  faqs: [
    {
      question: "Giá trị của tôi có bị gửi đi đâu không?",
      answer:
        "Không. Việc đọc và so sánh chạy hoàn toàn trong trình duyệt, nội dung không được lưu vào bộ nhớ cục bộ và công cụ không có liên kết chia sẻ. Dù vậy hãy ưu tiên dùng giá trị thử nghiệm, và đổi khóa nếu bạn nghi ngờ nó đã bị lộ ở đâu đó.",
    },
    {
      question: "Vì sao hai tệp trông khác nhau mà công cụ báo là giống?",
      answer:
        "Công cụ so sánh theo biến chứ không theo dòng, nên thứ tự, chú thích, dòng trống và dấu ngoặc kép không tạo ra khác biệt. Nếu bạn bật nội suy, các giá trị dùng `${VAR}` cũng được thay trước khi so sánh.",
    },
    {
      question: "Biến khai báo hai lần trong một tệp được xử lý thế nào?",
      answer:
        "Giá trị khai báo sau cùng được dùng, giống phần lớn thư viện dotenv, và công cụ ghi một cảnh báo kèm số dòng để bạn biết.",
    },
    {
      question: "Công cụ có so sánh được tệp JSON hoặc YAML không?",
      answer:
        "Không, chỉ đọc định dạng `KEY=value`. Để so sánh JSON hãy dùng So sánh JSON, hoặc đổi tệp .env sang JSON bằng công cụ .env ↔ JSON.",
    },
  ],
};
