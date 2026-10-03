import { defineToolStrings } from "@/lib/i18n/tool-strings";

export const STRINGS = defineToolStrings(
  {
    tableDataHeapClustered: "Dữ liệu bảng (Heap / Clustered)",
    primaryKeyIndexBTree: "Chỉ mục Primary Key (B-Tree)",
    secondaryIndexes: "Chỉ mục phụ (Secondary Indexes)",
    recommendedGoldStandard: "Khuyên dùng (Gold Standard)",
    baseline: "Mốc chuẩn (Baseline)",
    bTreeLevels: "tầng B-Tree",
    tableData: "Dữ liệu bảng",
    pkIndex: "Chỉ mục Primary Key",
    secondaryIndexes2: "Chỉ mục phụ",
    keySizeTuple: "Kích thước Key / Tuple:",
    pageFillDensity: "Mật độ lấp đầy Page (Density):",
    text35Wasted: "(Lãng phí 35% do Split)",
    secondaryBloat: "Index phụ bị phình (Secondary Bloat):",
    cacheMissRiskRamSet: "Nguy cơ Cache Miss (RAM Working Set):",
  },
  {
    tableDataHeapClustered: "Table Data (Heap / Clustered)",
    primaryKeyIndexBTree: "Primary Key Index (B-Tree)",
    secondaryIndexes: "Secondary Indexes",
    recommendedGoldStandard: "Recommended (Gold Standard)",
    baseline: "Baseline",
    bTreeLevels: "B-Tree levels",
    tableData: "Table Data",
    pkIndex: "PK Index",
    secondaryIndexes2: "Secondary Indexes",
    keySizeTuple: "Key Size / Tuple:",
    pageFillDensity: "Page Fill Density:",
    text35Wasted: "(~35% wasted)",
    secondaryBloat: "Secondary Bloat:",
    cacheMissRiskRamSet: "Cache Miss Risk (RAM Set):",
  }
);
