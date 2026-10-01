// Web Worker for Transformers.js Embeddings & Cosine Similarity
// Runs 100% in browser background thread via WebAssembly

let pipeline = null;
let env = null;

// Initialize Transformers.js
async function loadTransformers() {
  if (pipeline && env) return { pipeline, env };

  let mod;
  try {
    // Try local bundle first (zero CDN lag, offline support)
    mod = await import("/vendor/transformers/transformers.min.js");
  } catch (err) {
    // Fallback to official CDN if local file unavailable
    mod = await import("https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2");
  }

  pipeline = mod.pipeline;
  env = mod.env;

  // Browser WebAssembly optimizations
  env.allowLocalModels = false;
  env.useBrowserCache = true;
  if (env.backends && env.backends.onnx && env.backends.onnx.wasm) {
    env.backends.onnx.wasm.wasmPaths = "/vendor/transformers/";
  }

  return { pipeline, env };
}

class EmbeddingPipelineSingleton {
  static task = "feature-extraction";
  static model = "Xenova/all-MiniLM-L6-v2";
  static instance = null;

  static async getInstance(progress_callback = null) {
    if (this.instance === null) {
      const { pipeline } = await loadTransformers();
      this.instance = await pipeline(this.task, this.model, {
        progress_callback,
      });
    }
    return this.instance;
  }
}

// Calculate Cosine Similarity between two numeric vectors
function calculateCosineSimilarity(vecA, vecB) {
  if (!vecA || !vecB || vecA.length === 0 || vecA.length !== vecB.length) {
    return 0;
  }

  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }

  const denominator = Math.sqrt(normA) * Math.sqrt(normB);
  if (denominator === 0) return 0;

  const score = dotProduct / denominator;
  // Clamp between -1 and 1 to prevent floating point inaccuracies
  return Math.max(-1, Math.min(1, score));
}

// Listen for messages from React UI thread
self.addEventListener("message", async (event) => {
  const { type, textA, textB } = event.data || {};

  if (type === "init") {
    try {
      self.postMessage({ status: "init_start" });
      await EmbeddingPipelineSingleton.getInstance((data) => {
        self.postMessage({ status: "download_progress", data });
      });
      self.postMessage({ status: "ready" });
    } catch (err) {
      self.postMessage({
        status: "error",
        error: err.message || "Failed to initialize AI model.",
      });
    }
    return;
  }

  if (type === "compute") {
    try {
      const startTime = performance.now();

      // Ensure model is ready and forward any initial download progress
      const extractor = await EmbeddingPipelineSingleton.getInstance((data) => {
        self.postMessage({ status: "download_progress", data });
      });

      self.postMessage({ status: "computing" });

      // Run inference on Text A and Text B with mean pooling and L2 normalization
      const [outputA, outputB] = await Promise.all([
        extractor(textA, { pooling: "mean", normalize: true }),
        extractor(textB, { pooling: "mean", normalize: true }),
      ]);

      const vectorA = Array.from(outputA.data);
      const vectorB = Array.from(outputB.data);

      const similarity = calculateCosineSimilarity(vectorA, vectorB);
      const executionTimeMs = Math.round(performance.now() - startTime);

      self.postMessage({
        status: "complete",
        similarity,
        vectorA,
        vectorB,
        dimensions: vectorA.length,
        executionTimeMs,
      });
    } catch (err) {
      self.postMessage({
        status: "error",
        error: err.message || "Lỗi khi xử lý trích xuất vector embeddings.",
      });
    }
  }
});
