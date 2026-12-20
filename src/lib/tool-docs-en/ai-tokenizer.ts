import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "AI Tokenizer & API Cost Calculator",
  category: "Artificial Intelligence (AI)",
  overview:
    "When you build on large language models (LLMs) such as OpenAI GPT, Anthropic Claude or Google Gemini, knowing how text is split into tokens, and budgeting API spend from that, matters for every AI application. Byte-Pair Encoding (BPE) does not simply split on spaces; it breaks text into the most efficient sub-word pieces. The Verdbench AI Tokenizer counts tokens 100% client-side with the `js-tiktoken` library and supports the 200,000-token vocabulary (`o200k_base`, used by GPT-4o/o1/o3-mini) and the classic 100,000-token one (`cl100k_base`, used by GPT-4 and as an approximation for Claude and Gemini). You can see every token highlighted in its own colour, follow the characters-per-token ratio and compare the cost of the same prompt across models.",
  features: [
    {
      title: "Accurate o200k_base and cl100k_base BPE encoders",
      description:
        "The original Tiktoken algorithm runs in your browser, so token counts for OpenAI models match the OpenAI API exactly.",
    },
    {
      title: "Tokens shown in alternating pastel colours",
      description:
        "Each token has its own colour. Hover to see its token ID, hex bytes and byte length, and copy the ID with one click.",
    },
    {
      title: "Multi-model cost comparison",
      description:
        "Input cost, output cost and the cost of 1,000 API calls are calculated for the same prompt across many models from OpenAI, Anthropic, Google and DeepSeek, with a monthly estimator that includes prompt caching.",
    },
  ],
  cheatsheet: {
    title: "API prices and encoders of popular AI models",
    description: "Reference specs and list prices (per 1 million tokens). The tool itself always holds the latest table:",
    headers: ["AI model", "Encoder", "Input / 1M", "Output / 1M", "Context window"],
  },
  faqs: [
    {
      question: "What is a token in a large language model, and how many characters is it?",
      answer:
        "A token is the basic unit an AI model reads and processes. It is not necessarily a whole word: it can be a short word ('cat'), a piece of a longer word ('token' and 'ization'), or even a single character or space. As a rule of thumb for English, 1 token is about 4 characters or 0.75 words. For source code or languages with tone marks such as Vietnamese, the figure can drop to 1.5 to 3 characters per token.",
    },
    {
      question: "Why is GPT-4o's o200k_base cheaper to use than cl100k_base?",
      answer:
        "OpenAI doubled the vocabulary from 100,000 tokens (cl100k_base in GPT-4) to 200,000 (o200k_base in GPT-4o). With a richer dictionary, compound words, common phrases and especially non-Latin languages (Vietnamese, Japanese, Chinese) fit into 15% to 30% fewer tokens. Fewer tokens mean faster replies and a smaller API bill.",
    },
    {
      question: "What is the difference between input and output token costs?",
      answer:
        "Input tokens are the tokens in what you send (prompt, system message, chat history). Output (completion) tokens are what the model generates. Output usually costs 3 to 5 times more because autoregressive generation runs the model one token at a time, which uses far more GPU time than reading the input in parallel.",
    },
    {
      question: "How does prompt caching work and how much does it save?",
      answer:
        "Most providers, including OpenAI, Anthropic and DeepSeek, support prompt caching. When you resend the same long system prompt or reference document across turns, the server reads it from cache instead of recomputing it. Cached input tokens are billed at a discount of roughly 50% to 90% off the normal input price.",
    },
    {
      question: "Is my text or source code sent to a server when I count tokens?",
      answer:
        "No. All BPE tokenization and cost maths run as plain JavaScript in your browser through 'js-tiktoken'. No text, API key or private information is sent over the internet.",
    },
  ],
};
