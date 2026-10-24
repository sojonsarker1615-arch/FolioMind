import * as React from "react";
import { CheckCircle2, Loader2, AlertTriangle, Clock } from "lucide-react";
import { DocumentStatus } from "@/types";
import { Badge } from "@/components/ui/badge";

export function StatusBadge({ status }: { status: DocumentStatus }) {
  if (status === "ready") {
    return (
      <Badge variant="success">
        <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span>Ready</span>
      </Badge>
    );
  }

  if (status === "pending") {
    return (
      <Badge variant="info">
        <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span>Uploaded</span>
      </Badge>
    );
  }

  if (status === "processing") {
    return (
      <Badge variant="warning">
        <Loader2 className="h-3 w-3 shrink-0 animate-spin" aria-hidden="true" />
        <span>Processing</span>
      </Badge>
    );
  }

  return (
    <Badge variant="destructive">
      <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>Failed</span>
    </Badge>
  );
}
