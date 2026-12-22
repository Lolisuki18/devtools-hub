"use client";

import { useState } from "react";
import { ChevronRight, ChevronDown } from "lucide-react";

import { useLanguage } from "@/components/language-provider";
import { rawNumber, type JsonValue, type JsonArray, type JsonObject } from "@/lib/json-utils";

interface JsonTreeProps {
  data: JsonValue;
  name?: string | null;
  isLast?: boolean;
  level?: number;
}

export function JsonTree({ data, name, isLast = true, level = 0 }: JsonTreeProps) {
  const { language } = useLanguage();
  // Auto-collapse if nesting is deeper than 3 levels to save DOM rendering
  const [isExpanded, setIsExpanded] = useState(level < 3);

  const isArray = Array.isArray(data);
  const isObject = data !== null && typeof data === "object" && !isArray;
  const isComplex = isArray || isObject;

  const toggle = () => setIsExpanded(!isExpanded);

  const getValueColor = (val: JsonValue) => {
    if (val === null) return "text-muted-foreground";
    if (typeof val === "number" || rawNumber(val) !== null) return "text-orange-700 dark:text-orange-400";
    if (typeof val === "string") return "text-green-700 dark:text-green-400";
    if (typeof val === "boolean") return "text-purple-700 dark:text-purple-400";
    return "text-foreground";
  };

  const renderPrimitive = (val: JsonValue) => {
    if (val === null) return "null";
    if (typeof val === "string") return rawNumber(val) ?? `"${val}"`;
    return String(val);
  };

  if (!isComplex) {
    return (
      <div className="font-mono text-sm leading-6 flex flex-wrap">
        {name && <span className="text-blue-700 dark:text-blue-400 mr-1">&quot;{name}&quot;:</span>}
        <span className={getValueColor(data)}>{renderPrimitive(data)}</span>
        {!isLast && <span className="text-foreground">,</span>}
      </div>
    );
  }

  const keys = isObject ? Object.keys(data as JsonObject) : [];
  const items = isArray ? (data as JsonArray) : keys;
  const isEmpty = items.length === 0;
  const openBracket = isArray ? "[" : "{";
  const closeBracket = isArray ? "]" : "}";

  return (
    <div className="font-mono text-sm leading-6">
      <div className="flex items-center group">
        {!isEmpty && (
          <button
            onClick={toggle}
            className="w-4 h-4 flex items-center justify-center text-muted-foreground hover:bg-accent rounded mr-1 -ml-5 transition-colors"
            aria-label="Toggle node"
          >
            {isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
          </button>
        )}
        {isEmpty && <span className="w-4 mr-1 -ml-5 inline-block" />}

        {name && <span className="text-blue-700 dark:text-blue-400 mr-1">&quot;{name}&quot;:</span>}
        <span className="text-foreground">{openBracket}</span>

        {!isExpanded && !isEmpty && (
          <button
            onClick={toggle}
            className="px-1 text-muted-foreground hover:text-foreground mx-1 bg-accent/50 hover:bg-accent rounded text-xs cursor-pointer"
          >
            {items.length} {language === "vi" ? "mục" : items.length === 1 ? "item" : "items"}
          </button>
        )}
        {!isExpanded && (
          <span>
            <span className="text-foreground">{closeBracket}</span>
            {!isLast && <span className="text-foreground">,</span>}
          </span>
        )}
      </div>

      {isExpanded && !isEmpty && (
        <div className="pl-4 border-l border-border ml-2 flex flex-col">
          {isArray
            ? (data as JsonArray).map((item, index) => (
                <JsonTree
                  key={index}
                  data={item}
                  isLast={index === (data as JsonArray).length - 1}
                  level={level + 1}
                />
              ))
            : keys.map((key, index) => (
                <JsonTree
                  key={key}
                  name={key}
                  data={(data as JsonObject)[key]}
                  isLast={index === keys.length - 1}
                  level={level + 1}
                />
              ))}
        </div>
      )}

      {isExpanded && !isEmpty && (
        <div>
          <span className="text-foreground">{closeBracket}</span>
          {!isLast && <span className="text-foreground">,</span>}
        </div>
      )}
    </div>
  );
}
