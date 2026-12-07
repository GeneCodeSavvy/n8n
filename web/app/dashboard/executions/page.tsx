"use client";

import { useState, useEffect, useCallback } from "react";
import { History, Clock, CheckCircle, XCircle, RefreshCw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BACKEND_URL } from "@/constant";

interface ExecutionData {
  id: string;
  workflowId: string;
  nodeId: string;
  status: "running" | "completed" | "error";
  startedAt: string;
  completedAt: string | null;
  error: string | null;
}

export default function ExecutionsPage() {
  const [executions, setExecutions] = useState<ExecutionData[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterWorkflowId, setFilterWorkflowId] = useState<string>("");

  const fetchExecutions = useCallback(() => {
    const url = filterWorkflowId
      ? `${BACKEND_URL}/executions/${filterWorkflowId}`
      : `${BACKEND_URL}/executions`;
    return fetch(url)
      .then((response) => response.json())
      .then((data) => setExecutions(data || []))
      .catch((error) => console.error("Failed to fetch executions:", error))
      .finally(() => setLoading(false));
  }, [filterWorkflowId]);

  useEffect(() => {
    fetchExecutions();
  }, [fetchExecutions]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "running":
        return <Clock className="h-4 w-4 text-yellow-500 animate-spin" />;
      case "completed":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "error":
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return null;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "running":
        return "bg-yellow-500/10 text-yellow-700";
      case "completed":
        return "bg-green-500/10 text-green-700";
      case "error":
        return "bg-red-500/10 text-red-700";
      default:
        return "bg-muted";
    }
  };

  const getDuration = (startedAt: string | Date, completedAt: string | Date | null) => {
    if (!completedAt) return null;
    const duration = new Date(completedAt).getTime() - new Date(startedAt).getTime();
    const seconds = Math.floor(duration / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (hours > 0) {
      return `${hours}h ${minutes % 60}m`;
    } else if (minutes > 0) {
      return `${minutes}m`;
    } else {
      return `${seconds}s`;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Executions</h1>
          <p className="text-muted-foreground">
            View history and status of your workflow executions
          </p>
        </div>
        <Button
          variant="outline"
          size="icon"
          onClick={() => {
            setLoading(true);
            void fetchExecutions();
          }}
          disabled={loading}
        >
          <RefreshCw className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex gap-2 mb-4">
          <select
            value={filterWorkflowId}
            onChange={(e) => {
              setLoading(true);
              setFilterWorkflowId(e.target.value);
            }}
            className="flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            <option value="">All Workflows</option>
          </select>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Execution History</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-16 bg-muted rounded animate-pulse" />
                ))}
              </div>
            ) : executions.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <History className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No executions yet</h3>
                <p className="text-muted-foreground text-center max-w-sm mb-4">
                  Run your workflows to see execution history here
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-3 text-sm font-medium text-muted-foreground">Workflow ID</th>
                      <th className="text-left p-3 text-sm font-medium text-muted-foreground">Node ID</th>
                      <th className="text-left p-3 text-sm font-medium text-muted-foreground">Status</th>
                      <th className="text-left p-3 text-sm font-medium text-muted-foreground">Started</th>
                      <th className="text-left p-3 text-sm font-medium text-muted-foreground">Duration</th>
                      <th className="text-left p-3 text-sm font-medium text-muted-foreground">Error</th>
                    </tr>
                  </thead>
                  <tbody>
                    {executions.map((execution) => (
                      <tr key={execution.id} className="border-b last:border-b-0 hover:bg-muted/50">
                        <td className="p-3 text-sm">{execution.workflowId.slice(0, 8)}</td>
                        <td className="p-3 text-sm font-mono">{execution.nodeId.slice(0, 8)}</td>
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <span className={`inline-flex items-center justify-center h-6 w-6 rounded-full ${getStatusBadge(execution.status)}`}>
                              {getStatusIcon(execution.status)}
                            </span>
                            <span className="text-sm font-medium capitalize">{execution.status}</span>
                          </div>
                        </td>
                        <td className="p-3 text-sm text-muted-foreground">
                          {new Date(execution.startedAt).toLocaleString()}
                        </td>
                        <td className="p-3 text-sm font-mono">
                          {getDuration(execution.startedAt, execution.completedAt)}
                        </td>
                        <td className="p-3 text-sm text-destructive max-w-xs truncate">
                          {execution.error || "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
