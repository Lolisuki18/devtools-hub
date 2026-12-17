import { defineToolStrings } from "@/lib/i18n/tool-strings";

export const STRINGS = defineToolStrings(
  {
    title: "Đổi màu & Tailwind gần nhất",
    description: "Đổi màu giữa HEX, RGB, HSL, OKLCH và tìm sắc Tailwind v4 gần nhất.",
    input: "Màu cần đổi",
    placeholder: "#3b82f6  ·  rgb(59 130 246)  ·  hsl(217 91% 60%)  ·  oklch(62% 0.19 260)",
    picker: "Chọn màu",
    formats: "Các định dạng",
    nearest: "Sắc Tailwind v4 gần nhất",
    distance: "Chênh lệch {value}",
    exact: "Gần như trùng",
    similar: "Rất giống",
    different: "Khác rõ",
    gamutNote: "Màu OKLCH này nằm ngoài dải sRGB nên đã giảm độ bão hòa (giữ nguyên độ sáng và sắc độ) để hiển thị trên màn hình thường.",
    invalid: "Không đọc được màu. Thử #rrggbb, rgb(…), hsl(…) hoặc oklch(…).",
    copyValue: "Sao chép {value}",
    note: "Khoảng cách tính trong không gian OKLab (deltaE OK x 100): dưới 2 gần như không phân biệt được bằng mắt.",
  },
  {
    title: "Color Converter & Nearest Tailwind",
    description: "Convert colors between HEX, RGB, HSL and OKLCH and find the nearest Tailwind v4 shade.",
    input: "Color to convert",
    placeholder: "#3b82f6  ·  rgb(59 130 246)  ·  hsl(217 91% 60%)  ·  oklch(62% 0.19 260)",
    picker: "Pick a color",
    formats: "Formats",
    nearest: "Nearest Tailwind v4 shades",
    distance: "Difference {value}",
    exact: "Practically identical",
    similar: "Very close",
    different: "Clearly different",
    gamutNote: "This OKLCH color is outside the sRGB gamut, so its chroma was reduced (lightness and hue kept) to show on a normal display.",
    invalid: "Could not read that color. Try #rrggbb, rgb(…), hsl(…) or oklch(…).",
    copyValue: "Copy {value}",
    note: "Distance is measured in OKLab (deltaE OK x 100): under 2 is hard to tell apart by eye.",
  }
);
