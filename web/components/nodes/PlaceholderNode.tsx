"use client";

import { useSheetStore } from "@/store/sheetStore";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export const PlaceholderNode = () => {
  const { openSheet } = useSheetStore();

  return (
    <button
      onClick={openSheet}
      className={cn(
        "group relative flex flex-col items-center justify-center gap-3",
        "h-28 w-44 bg-card border-2 border-dashed border-primary/40 rounded-xl",
        "cursor-pointer transition-all duration-200",
        "hover:border-primary hover:bg-primary/5 hover:shadow-lg hover:shadow-primary/10"
      )}
    >
      <div className={cn(
        "flex items-center justify-center h-10 w-10 rounded-full",
        "bg-primary/10 text-primary transition-all duration-200",
        "group-hover:bg-primary group-hover:text-primary-foreground"
      )}>
        <Plus className="h-5 w-5" />
      </div>
      <span className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors">
        Add first node
      </span>
    </button>
  );
};
