import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "Text Embeddings & Cosine Similarity (Client-Side AI)",
  category: "Artificial Intelligence (AI)",
  overview:
    "In the era of AI and large language models (LLMs), vector embeddings are the foundation of every semantic search system, RAG (Retrieval-Augmented Generation) pipeline and similar-content detector. Instead of crude string matching (Levenshtein distance or regex), embeddings map a sentence to a point in a multi-dimensional vector space (384 dimensions for the all-MiniLM-L6-v2 model), where related concepts sit close together. The Verdbench Local Text Embeddings tool uses Transformers.js and ONNX Runtime Web to run a Transformer neural network right in the browser through WebAssembly and a Web Worker. You can compare any two texts, compute the cosine similarity precisely and inspect the vector array, with no call to the OpenAI API, no token cost and fully private data.",
  features: [
    {
      title: "all-MiniLM-L6-v2 Transformer, 100% client-side",
      description:
        "Runs a leading Hugging Face / Sentence Transformers model directly through WebAssembly (ONNX Runtime Web), without sending a single character to an external server.",
    },
    {
      title: "Web Worker for smooth performance",
      description:
        "Downloading the model weights (~22MB, cached after the first load) and the vector maths run in the background on a Web Worker, keeping the React interface smooth at 60 FPS.",
    },
    {
      title: "Cosine similarity visualisation and vector inspector",
      description:
        "Shows the similarity score with a percentage bar and a semantic confidence band, and lets you expand and copy the full 384-value L2-normalised array.",
    },
  ],
  cheatsheet: {
    title: "Cosine similarity scale and practical uses",
    description:
      "What the cosine similarity score (cos θ) means in embedding space:",
    headers: ["Cosine range", "Similarity", "Semantic meaning", "Use in AI / search"],
    rows: [
      [
        "0.80 – 1.00",
        "Very high",
        "[check] Express the same core idea, differing only in synonyms or grammar.",
        "Deduplication (removing repeated articles) and exact FAQ question matching.",
      ],
      [
        "0.60 – 0.79",
        "Fairly high (moderate)",
        "[check] Same field of knowledge, sharing many related concepts (for example a question and its answer).",
        "RAG context retrieval (selecting context for an LLM prompt) and semantic search.",
      ],
      [
        "0.35 – 0.59",
        "Low",
        "[check] Different topics that may share some secondary keywords or a broad category.",
        "Suggesting loosely related reading and coarse text clustering.",
      ],
      [
        "0.00 – 0.34",
        "Unrelated",
        "[check] Two texts in entirely separate contexts; the vectors are almost perpendicular.",
        "Drop them from search results entirely to avoid hallucination.",
      ],
      [
        "< 0.00",
        "Opposite (negative)",
        "[check] The vectors point in opposing directions in the multi-dimensional space.",
        "Detecting strong semantic opposition or sentiment polarity (contrastive learning).",
      ],
    ],
  },
  faqs: [
    {
      question: "What is a vector embedding and why does the model use 384 dimensions?",
      answer:
        "A vector embedding is a mathematical representation of text as an array of real numbers (for example [-0.0421, 0.0812, ...]). The 'all-MiniLM-L6-v2' model compresses the meaning of a sentence into 384 dimensions. 384 is a sweet spot between semantic accuracy and a tiny model (~22MB), so it runs fast on any personal device while scoring close to server models that weigh gigabytes.",
    },
    {
      question: "How does cosine similarity differ from traditional keyword search?",
      answer:
        "Traditional keyword search (SQL LIKE, regex or Elasticsearch BM25) only counts matching characters. If you search for 'car' and the document says 'automobile', keyword search fails. Cosine similarity measures the angle between two meaning vectors: 'car' and 'automobile' point in the same direction, so they score above 90% without sharing a single character.",
    },
    {
      question: "Where does the browser store the AI model, and is it downloaded every time?",
      answer:
        "Transformers.js uses the browser's Cache API (or IndexedDB). The first time you run the tool, the browser downloads the ONNX model weights (~22MB) and keeps them in local cache. On later visits the model loads from disk within a few tens of milliseconds, using no extra network traffic.",
    },
    {
      question: "Why must the computation run inside a Web Worker?",
      answer:
        "Extracting an embedding involves tokenization and millions of neural-weight matrix multiplications. Running that on React's main thread would freeze the browser, make the interface stutter and leave buttons unresponsive. Moving the whole pipeline to a separate Web Worker keeps your interface at a smooth 60 FPS.",
    },
    {
      question: "Is my text collected or used to train AI?",
      answer:
        "No. The 'all-MiniLM-L6-v2' model is already pre-trained and only performs inference inside your browser's WebAssembly environment. No data is sent to Verdbench servers or any third party such as OpenAI or Google.",
    },
  ],
};
