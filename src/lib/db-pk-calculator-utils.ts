// Database Primary Key & B-Tree Storage Calculator - Mathematical Model

export type DbEngine = "postgres" | "mysql_innodb";

export interface PkTypeDefinition {
  id: string;
  name: string;
  category: "integer" | "ordered_uuid" | "random_uuid" | "string";
  keyBytes: number; // Raw bytes in binary storage
  textBytes?: number; // Text representation if stored as VARCHAR/CHAR
  isMonotonic: boolean; // Sequential time-based insertion
  isDistributedSafe: boolean; // Unique across multiple database nodes
  avoidsEnumeration: boolean; // Prevents sequential ID guessing attacks (/users/1, /users/2)
  descriptionVi: string;
  descriptionEn: string;
}

export const PK_TYPES: PkTypeDefinition[] = [
  {
    id: "bigint",
    name: "BIGINT (AUTO_INCREMENT / IDENTITY)",
    category: "integer",
    keyBytes: 8,
    isMonotonic: true,
    isDistributedSafe: false,
    avoidsEnumeration: false,
    descriptionVi: "8 bytes nguyên bản, tuần tự 100%, kích thước nhỏ gọn nhất nhưng rò rỉ số lượng bản ghi và khó phân tán.",
    descriptionEn: "8 bytes native, 100% sequential, smallest footprint but leaks total row count and hard to distribute.",
  },
  {
    id: "uuid_v7",
    name: "UUID v7 (Time-Ordered 128-bit)",
    category: "ordered_uuid",
    keyBytes: 16,
    textBytes: 36,
    isMonotonic: true,
    isDistributedSafe: true,
    avoidsEnumeration: true,
    descriptionVi: "16 bytes (RFC 9562), 48-bit timestamp Unix epoch miligiây + 74-bit ngẫu nhiên. Chuẩn mực vàng cho kiến trúc hiện đại.",
    descriptionEn: "16 bytes (RFC 9562), 48-bit millisecond timestamp + 74-bit entropy. Gold standard for modern databases.",
  },
  {
    id: "ulid",
    name: "ULID (Universally Unique Lexicographically Sortable)",
    category: "ordered_uuid",
    keyBytes: 16,
    textBytes: 26,
    isMonotonic: true,
    isDistributedSafe: true,
    avoidsEnumeration: true,
    descriptionVi: "16 bytes binary hoặc 26 ký tự Crockford Base32. Sắp xếp theo mili-giây tương tự UUID v7, rất thân thiện URL.",
    descriptionEn: "16 bytes binary or 26 chars Crockford Base32. Monotonic millisecond sorting, URL-safe.",
  },
  {
    id: "uuid_v4_bin",
    name: "UUID v4 (Ngẫu nhiên - 16 bytes Binary / UUID type)",
    category: "random_uuid",
    keyBytes: 16,
    isMonotonic: false,
    isDistributedSafe: true,
    avoidsEnumeration: true,
    descriptionVi: "16 bytes ngẫu nhiên hoàn toàn. Gây phân mảnh B-Tree (Page Splitting) dữ dội và cache miss liên tục khi dữ liệu lớn.",
    descriptionEn: "16 bytes fully random. Severe B-Tree page splitting and cache misses on large datasets.",
  },
  {
    id: "uuid_v4_text",
    name: "UUID v4 (Dạng chuỗi Text / CHAR(36))",
    category: "string",
    keyBytes: 36, // Stored as CHAR(36) string
    isMonotonic: false,
    isDistributedSafe: true,
    avoidsEnumeration: true,
    descriptionVi: "36 bytes chuỗi ASCII (32 hex + 4 gạch nối). Lãng phí dung lượng gấp 2.25 lần so với binary và phân mảnh B-Tree tồi tệ nhất.",
    descriptionEn: "36 bytes ASCII text (32 hex + 4 hyphens). 2.25x larger than binary and worst possible B-Tree fragmentation.",
  },
];

export interface CalculationInput {
  rowCount: number;
  engine: DbEngine;
  avgRowPayloadBytes: number; // size of non-PK columns in table
  secondaryIndexCount: number; // number of secondary indexes on table
  avgSecondaryKeyBytes: number; // avg size of secondary index indexed columns
  storageMode: "native_binary" | "text_string"; // whether UUID/ULID is stored as UUID/BINARY(16) or VARCHAR/CHAR
  userFillFactor: number; // configured fill factor percentage (e.g. 90 or 100)
}

export interface PkCalculationResult {
  pkType: PkTypeDefinition;
  effectiveKeyBytes: number;
  
  // Table Heap / Clustered Data
  tableDataSizeMb: number;
  tablePages: number;

  // Primary Key B-Tree Index
  pkIndexSizeMb: number;
  pkLeafPages: number;
  pkTreeDepth: number; // B-Tree levels
  pkPageFillRatio: number; // effective fill factor (50-69% for random, 90-100% for sequential)
  pageSplitsProbability: "Gần như 0% (Tuần tự)" | "Thấp (< 2%)" | "Cực cao (50-70% Page Splits)";
  pageSplitsProbabilityEn: "Near 0% (Sequential)" | "Low (< 2%)" | "Severe (50-70% Page Splits)";

  // Secondary Indexes (Massive impact on MySQL InnoDB Clustered Index)
  secondaryIndexesTotalSizeMb: number;
  secondaryIndexBloatMultiplier: number; // compared to BIGINT baseline

  // Grand Total
  totalStorageMb: number;
  totalStorageGb: number;
  sizeRatioVsBigint: number; // e.g. 1.0x vs 1.6x vs 2.4x

  // Performance Impact Assessment
  bufferPoolRamNeededMb: number; // Estimated RAM to keep active index in memory
  cacheMissRisk: "Thấp (Hiệu quả RAM tối ưu)" | "Trung bình" | "Cao (Nghẽn Disk I/O)";
  cacheMissRiskEn: "Low (Optimal RAM locality)" | "Moderate" | "High (Disk I/O Thrashing)";
}

export function calculateStorage(input: CalculationInput): PkCalculationResult[] {
  const {
    rowCount,
    engine,
    avgRowPayloadBytes,
    secondaryIndexCount,
    avgSecondaryKeyBytes,
    storageMode,
    userFillFactor,
  } = input;

  // Database Engine Page Specifications
  const isPostgres = engine === "postgres";
  const pageSizeBytes = isPostgres ? 8192 : 16384; // 8KB Postgres vs 16KB InnoDB
  const pageHeaderBytes = isPostgres ? 24 : 120 + 200; // Page header, item pointers, page directory
  const usablePageBytes = pageSizeBytes - pageHeaderBytes;
  const tupleOverhead = isPostgres ? 28 : 13; // HeapTupleHeader / Record header
  const pointerBytes = isPostgres ? 6 : 6; // CTID tuple pointer or node pointer

  // Baseline calculations
  return PK_TYPES.map((pk) => {
    // 1. Determine effective key size based on storage mode
    let effectiveKeyBytes = pk.keyBytes;
    if (storageMode === "text_string") {
      if (pk.id === "uuid_v7" || pk.id === "uuid_v4_bin") {
        effectiveKeyBytes = 36; // CHAR(36)
      } else if (pk.id === "ulid") {
        effectiveKeyBytes = 26; // CHAR(26) Crockford Base32
      }
    }

    // 2. Determine effective Page Fill Factor under write pattern
    // In random insertions (UUID v4), B-Tree page splits cause average page density to drop to ln(2) ≈ 69.3%
    // or ~55-60% under realistic mixed workloads.
    // Monotonic insertions append to the rightmost leaf, achieving 90-99% density.
    let effectiveLeafFillFactor = (userFillFactor / 100);
    let pageSplitsProbability: "Gần như 0% (Tuần tự)" | "Thấp (< 2%)" | "Cực cao (50-70% Page Splits)" = "Gần như 0% (Tuần tự)";
    let pageSplitsProbabilityEn: "Near 0% (Sequential)" | "Low (< 2%)" | "Severe (50-70% Page Splits)" = "Near 0% (Sequential)";

    if (!pk.isMonotonic) {
      // Random insertion causes 50/50 page splits
      effectiveLeafFillFactor = Math.min(effectiveLeafFillFactor, 0.65); // ~65% density due to random split
      pageSplitsProbability = "Cực cao (50-70% Page Splits)";
      pageSplitsProbabilityEn = "Severe (50-70% Page Splits)";
    } else {
      pageSplitsProbability = "Gần như 0% (Tuần tự)";
      pageSplitsProbabilityEn = "Near 0% (Sequential)";
    }

    // 3. Table Data / Clustered Index Size
    let tableRowBytes = 0;
    if (isPostgres) {
      // Postgres Heap: Table stores all columns + PK + HeapTupleHeader (23-28 bytes)
      tableRowBytes = tupleOverhead + effectiveKeyBytes + avgRowPayloadBytes;
    } else {
      // MySQL InnoDB: Clustered Index leaf stores [PK (keyBytes) + DB_TRX_ID (6B) + DB_ROLL_PTR (7B) + payload]
      tableRowBytes = 13 + effectiveKeyBytes + 6 + 7 + avgRowPayloadBytes;
    }

    const rowsPerTablePage = Math.max(1, Math.floor((usablePageBytes * effectiveLeafFillFactor) / tableRowBytes));
    const tablePages = Math.ceil(rowCount / rowsPerTablePage);
    const tableDataSizeMb = Math.round(((tablePages * pageSizeBytes) / (1024 * 1024)) * 10) / 10;

    // 4. Primary Key B-Tree Index Size
    // In Postgres: Standalone B-Tree index with (Key + 6B CTID pointer + 8B IndexTupleHeader)
    // In MySQL: Primary Key IS the clustered index, but there's internal non-leaf node pages
    let pkIndexEntryBytes = 0;
    if (isPostgres) {
      pkIndexEntryBytes = effectiveKeyBytes + pointerBytes + 8; // Index tuple
    } else {
      // InnoDB Non-leaf node entry: Key + 4B Child Page Pointer
      pkIndexEntryBytes = effectiveKeyBytes + 4;
    }

    const entriesPerPkLeafPage = Math.max(1, Math.floor((usablePageBytes * effectiveLeafFillFactor) / (effectiveKeyBytes + pointerBytes + 8)));
    const pkLeafPages = Math.ceil(rowCount / entriesPerPkLeafPage);

    // Calculate B-Tree Depth
    const fanout = Math.max(2, Math.floor(usablePageBytes / pkIndexEntryBytes));
    let pkTreeDepth = 1;
    let nonLeafPages = 0;
    let currentLevelPages = pkLeafPages;

    while (currentLevelPages > 1) {
      pkTreeDepth++;
      currentLevelPages = Math.ceil(currentLevelPages / fanout);
      nonLeafPages += currentLevelPages;
    }

    const totalPkIndexPages = isPostgres ? (pkLeafPages + nonLeafPages) : Math.max(1, nonLeafPages);
    const pkIndexSizeMb = Math.round(((totalPkIndexPages * pageSizeBytes) / (1024 * 1024)) * 10) / 10;

    // 5. Secondary Indexes Size (CRITICAL ARCHITECTURAL DIFFERENCE!)
    // In Postgres: Secondary Index stores [Indexed Columns + 6-byte CTID]. PK size does NOT directly bloat secondary index!
    // In MySQL InnoDB: EVERY Secondary Index stores [Indexed Columns + PRIMARY KEY]!
    // Therefore, wide or text PK in MySQL directly inflates EVERY secondary index on the table!
    let secondaryEntryBytes = 0;
    if (isPostgres) {
      secondaryEntryBytes = avgSecondaryKeyBytes + pointerBytes + 8;
    } else {
      secondaryEntryBytes = avgSecondaryKeyBytes + effectiveKeyBytes + 6; // Includes full copy of PK!
    }

    const entriesPerSecLeafPage = Math.max(1, Math.floor((usablePageBytes * (pk.isMonotonic ? 0.9 : 0.75)) / secondaryEntryBytes));
    const secLeafPagesPerIndex = Math.ceil(rowCount / entriesPerSecLeafPage);
    const secNonLeafPages = Math.ceil(secLeafPagesPerIndex / fanout);
    const totalSecPages = (secLeafPagesPerIndex + secNonLeafPages) * secondaryIndexCount;
    const secondaryIndexesTotalSizeMb = Math.round(((totalSecPages * pageSizeBytes) / (1024 * 1024)) * 10) / 10;

    // 6. Grand Totals
    const totalStorageMb = Math.round((tableDataSizeMb + pkIndexSizeMb + secondaryIndexesTotalSizeMb) * 10) / 10;
    const totalStorageGb = Math.round((totalStorageMb / 1024) * 100) / 100;

    // 7. Buffer Pool Working Set & Cache Miss Risk
    // Active working set: Index pages + ~20% hot data pages
    const bufferPoolRamNeededMb = Math.round(pkIndexSizeMb + secondaryIndexesTotalSizeMb + tableDataSizeMb * 0.2);

    let cacheMissRisk: "Thấp (Hiệu quả RAM tối ưu)" | "Trung bình" | "Cao (Nghẽn Disk I/O)" = "Thấp (Hiệu quả RAM tối ưu)";
    let cacheMissRiskEn: "Low (Optimal RAM locality)" | "Moderate" | "High (Disk I/O Thrashing)" = "Low (Optimal RAM locality)";

    if (!pk.isMonotonic) {
      if (rowCount >= 1000000) {
        cacheMissRisk = "Cao (Nghẽn Disk I/O)";
        cacheMissRiskEn = "High (Disk I/O Thrashing)";
      } else {
        cacheMissRisk = "Trung bình";
        cacheMissRiskEn = "Moderate";
      }
    } else if (effectiveKeyBytes >= 36) {
      cacheMissRisk = "Trung bình";
      cacheMissRiskEn = "Moderate";
    }

    return {
      pkType: pk,
      effectiveKeyBytes,
      tableDataSizeMb,
      tablePages,
      pkIndexSizeMb,
      pkLeafPages,
      pkTreeDepth,
      pkPageFillRatio: Math.round(effectiveLeafFillFactor * 100),
      pageSplitsProbability,
      pageSplitsProbabilityEn,
      secondaryIndexesTotalSizeMb,
      secondaryIndexBloatMultiplier: 1, // will normalize vs bigint
      totalStorageMb,
      totalStorageGb,
      sizeRatioVsBigint: 1, // will normalize vs bigint
      bufferPoolRamNeededMb,
      cacheMissRisk,
      cacheMissRiskEn,
    };
  }).map((res, _, arr) => {
    const bigintBaseline = arr.find((r) => r.pkType.id === "bigint") || arr[0];
    const sizeRatioVsBigint = Math.round((res.totalStorageMb / bigintBaseline.totalStorageMb) * 100) / 100;
    const secondaryIndexBloatMultiplier = bigintBaseline.secondaryIndexesTotalSizeMb > 0
      ? Math.round((res.secondaryIndexesTotalSizeMb / bigintBaseline.secondaryIndexesTotalSizeMb) * 100) / 100
      : 1;

    return {
      ...res,
      sizeRatioVsBigint,
      secondaryIndexBloatMultiplier,
    };
  });
}
