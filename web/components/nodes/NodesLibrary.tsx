import { nodeConfigs } from "@/lib/nodes";
import { newNodeParams } from "@/lib/types";
import { Plus } from "lucide-react";
import Image from "next/image";

export const NodeLibrary = ({
  addNode,
}: {
  addNode: (data: newNodeParams) => void;
}) => {
  const nodes = Object.entries(nodeConfigs);

  return (
    <div className="flex flex-col gap-3 mt-4">
      {nodes.map(([key, config]) => (
        <div
          key={key}
          onClick={() =>
            addNode({
              name: config.label,
              type: key,
              variant: config.variant,
            })
          }
          className="p-3 rounded-lg flex items-center gap-3 cursor-pointer border bg-card hover:bg-muted transition-colors group"
        >
          <Image
            src={`/icons/${key}.svg`}
            alt={config.label}
            width={32}
            height={32}
          />
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-foreground">{config.label}</p>
            <p className="text-sm text-muted-foreground truncate">{config.description}</p>
          </div>
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
            <Plus className="w-4 h-4" />
          </div>
        </div>
      ))}
    </div>
  );
};
