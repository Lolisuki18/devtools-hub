import { ToolPlaceholder } from "@/components/tools/tool-placeholder";
import { toolsRegistry } from "@/lib/tools-registry";

const tool = toolsRegistry.find((t) => t.id === "regex-tester")!;

export default function RegexTesterPage() {
  return (
    <ToolPlaceholder
      title={tool.title}
      description={tool.description}
      icon={tool.icon}
    />
  );
}
