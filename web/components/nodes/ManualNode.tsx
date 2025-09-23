"use client";

import { Handle, NodeToolbar, Position } from "@xyflow/react";
import { CircleX, Play } from "lucide-react";
import { Badge } from "../ui/badge";
import { TaskNodeData } from "@/lib/types";
import { NodeStatusUpdate } from "@/hooks/useWebSocket";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface ManualNodeData extends TaskNodeData {
  executeFlow: () => void;
}

interface ManualNodeProps {
  data: ManualNodeData;
  nodeStatus?: NodeStatusUpdate;
  selected?: boolean;
}

export const ManualNode = ({ data, nodeStatus, selected }: ManualNodeProps) => {
  const getStatusStyles = () => {
    switch (nodeStatus?.status) {
      case "processing":
        return "ring-2 ring-yellow-400 shadow-lg shadow-yellow-400/20";
      case "completed":
        return "ring-2 ring-green-400 shadow-lg shadow-green-400/20";
      case "error":
        return "ring-2 ring-red-400 shadow-lg shadow-red-400/20";
      default:
        return "";
    }
  };

  return (
    <div className="group relative">
      <div
        className={cn(
          "relative bg-card border rounded-xl p-5 transition-all duration-200",
          "hover:shadow-lg hover:shadow-primary/5",
          "min-w-[120px]",
          selected && "ring-2 ring-primary",
          getStatusStyles()
        )}
      >
        <NodeToolbar isVisible={true} position={Position.Top}>
          <div className="flex items-center gap-1">
            <button
              onClick={() => data.executeFlow()}
              className="p-1.5 rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
              title="Execute Workflow"
            >
              <Play className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => data.deleteNode(data.id)}
              className="p-1.5 rounded-md bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-colors"
              title="Delete Node"
            >
              <CircleX className="h-3.5 w-3.5" />
            </button>
          </div>
        </NodeToolbar>

        <div className="flex flex-col items-center gap-3">
          <Handle
            type="source"
            position={Position.Right}
            className="!w-3 !h-3 !bg-primary !border-2 !border-background"
          />

          <div className="relative flex items-center justify-center">
            <Image
              src={`/icons/${data.type}.svg`}
              alt={data.type}
              width={40}
              height={40}
              className="opacity-90"
            />
            {nodeStatus?.status === "processing" && (
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-yellow-500"></span>
              </span>
            )}
          </div>
          <Badge variant="secondary" className="text-xs">
            Trigger
          </Badge>

          {data.count !== 1 && (
            <Handle
              type="target"
              isConnectableStart={false}
              position={Position.Left}
              className="!w-3 !h-3 !bg-muted-foreground !border-2 !border-background"
            />
          )}
        </div>
      </div>
    </div>
  );
};
