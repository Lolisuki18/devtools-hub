"use client";

import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLanguage } from "@/components/language-provider";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { dict } = useLanguage();

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex h-full items-center justify-center p-6">
      <Card className="max-w-md text-center">
        <CardHeader className="items-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <AlertTriangle className="size-6" />
          </div>
          <CardTitle className="pt-2">{dict.errorBoundary.title}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4 text-muted-foreground">
          <p>{dict.errorBoundary.description}</p>
          <Button onClick={() => reset()}>{dict.errorBoundary.tryAgain}</Button>
        </CardContent>
      </Card>
    </div>
  );
}
