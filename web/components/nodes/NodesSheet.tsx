import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { newNodeParams } from "@/lib/types";
import { NodeLibrary } from "./NodesLibrary";

export const NodeSheet = ({
  addNewNode,
}: {
  isOpen: boolean;
  openSheet: () => void;
  addNewNode: (data: newNodeParams) => void;
  closeSheet: () => void;
}) => {
  return (
    <aside className="fixed left-0 top-0 h-screen w-72 bg-card border-r border-border z-20 flex flex-col">
      <div className="flex items-center gap-2 p-4 border-b border-border">
        <Button variant="ghost" size="icon" asChild className="h-8 w-8">
          <Link href="/dashboard">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <h2 className="text-lg font-semibold text-foreground">
          Explore all tools
        </h2>
      </div>
      <p className="px-4 py-2 text-sm text-muted-foreground">
        n8n provides various tools for your workflows
      </p>
      <div className="flex-1 overflow-y-auto p-4">
        <NodeLibrary addNode={addNewNode} />
      </div>
    </aside>
  );
};
