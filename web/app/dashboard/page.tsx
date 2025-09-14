"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BACKEND_URL } from "@/constant";
import { Workflow, Calendar, ArrowRight, MoreHorizontal, Trash2, Copy } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";

interface WorkflowData {
  id: string;
  name?: string;
  nodes: Array<{ id: string; type: string; data: { name?: string } }>;
  edges: Array<{ id: string }>;
  createdAt: Date;
  updatedAt: Date;
}

export default function DashboardPage() {
  const [workflows, setWorkflows] = useState<WorkflowData[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchWorkflows = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/workflows`);
      const data = await response.json();
      setWorkflows(data || []);
    } catch (error) {
      console.error("Failed to fetch workflows:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkflows();
  }, []);

  const handleDeleteWorkflow = async (id: string) => {
    try {
      const response = await fetch(`${BACKEND_URL}/workflows/${id}`, {
        method: "DELETE",
      });
      if (response.ok) {
        setWorkflows((w) => w.filter((wf) => wf.id !== id));
        toast.success("Workflow deleted successfully");
      }
    } catch (error) {
      console.error("Failed to delete workflow:", error);
      toast.error("Failed to delete workflow");
    }
  };

  const handleDuplicateWorkflow = async (workflowId: string, name: string) => {
    try {
      const res = await fetch(`${BACKEND_URL}/workflow/${workflowId}`);
      if (!res.ok) {
        toast.error("Failed to fetch workflow data");
        return;
      }
      const source = await res.json();
      const newId = crypto.randomUUID();
      const response = await fetch(`${BACKEND_URL}/workflow/save`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: newId,
          name: `${name} (Copy)`,
          nodes: source.nodes,
          edges: source.edges,
        }),
      });
      if (response.ok) {
        toast.success("Workflow duplicated successfully");
        fetchWorkflows();
      } else {
        toast.error("Failed to duplicate workflow");
      }
    } catch (error) {
      console.error("Failed to duplicate workflow:", error);
      toast.error("Failed to duplicate workflow");
    }
  };

  const getWorkflowName = (workflow: WorkflowData) => {
    return workflow.name || `Workflow ${workflow.id.slice(0, 8)}`;
  };

  const formatDateTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - new Date(date).getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (days > 0) {
      return `${days}d ago`;
    } else if (hours > 0) {
      return `${hours}h ago`;
    } else if (minutes > 0) {
      return `${minutes}m ago`;
    } else {
      return "Just now";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Workflows</h1>
          <p className="text-muted-foreground">
            Manage and monitor your automation workflows
          </p>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="pb-3">
                <div className="h-5 w-32 bg-muted rounded" />
              </CardHeader>
              <CardContent>
                <div className="h-4 w-24 bg-muted rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : workflows.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Workflow className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No workflows yet</h3>
            <p className="text-muted-foreground text-center max-w-sm mb-4">
              Create your first workflow to start automating your tasks
            </p>
            <Button asChild>
              <Link href={`/workflow/new`}>
                Create Workflow
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {workflows.map((workflow) => (
            <Card
              key={workflow.id}
              className="group hover:shadow-md transition-shadow cursor-pointer"
            >
              <Link href={`/workflow/${workflow.id}`}>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-start gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <Workflow className="h-5 w-5 text-primary" />
                        <span>{getWorkflowName(workflow)}</span>
                      </div>
                      {workflow.createdAt && (
                        <span className="text-xs text-muted-foreground ml-auto">
                          {formatDateTime(workflow.createdAt)}
                        </span>
                      )}
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => handleDuplicateWorkflow(workflow.id, getWorkflowName(workflow))}
                          className="cursor-pointer"
                        >
                          <Copy className="mr-2 h-4 w-4" />
                          Duplicate
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleDeleteWorkflow(workflow.id)}
                          className="cursor-pointer text-destructive"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <div className="flex items-center gap-4">
                      <span>{workflow.nodes?.length || 0} nodes</span>
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {workflow.updatedAt ? formatDateTime(workflow.updatedAt) : "Never edited"}
                      </span>
                    </div>
                    <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </CardContent>
              </Link>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
