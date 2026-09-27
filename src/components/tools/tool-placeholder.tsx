import { Construction, type LucideIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ToolPlaceholderProps {
  title: string;
  description: string;
  icon: LucideIcon;
}

export function ToolPlaceholder({
  title,
  description,
  icon: Icon,
}: ToolPlaceholderProps) {
  return (
    <div className="flex h-full items-center justify-center p-6">
      <Card className="max-w-md text-center">
        <CardHeader className="items-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Icon className="size-6" />
          </div>
          <CardTitle className="pt-2">{title}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-3 text-muted-foreground">
          <p>{description}</p>
          <Badge variant="secondary" className="gap-1">
            <Construction className="size-3" />
            Coming soon
          </Badge>
        </CardContent>
      </Card>
    </div>
  );
}
