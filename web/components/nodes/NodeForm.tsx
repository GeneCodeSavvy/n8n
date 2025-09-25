"use client";

import { nodeConfigs, type CredentialField } from "@/lib/nodes";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FormEvent, useState } from "react";
import { CredentialModal } from "../CredentialModal";
import { useCredentialStore } from "@/store/credentials";
import { Button } from "../ui/button";
import { useNodeDataStore } from "@/store/nodedata";
import { Loader } from "lucide-react";
import { toast } from "sonner";
import Image from "next/image";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { Badge } from "../ui/badge";
import { cn } from "@/lib/utils";

export default function NodeForm({
  type,
  nodeId,
}: {
  type: string;
  nodeId: string;
}) {
  const config = nodeConfigs[type as keyof typeof nodeConfigs];
  const [credentialModal, setCredentialModal] = useState(false);
  const { credentials } = useCredentialStore();
  const { addNodeData, getNodeData } = useNodeDataStore();
  const [submitting, setSubmitting] = useState(false);
  const savedData = getNodeData(nodeId);
  const [selectedTools, setSelectedTools] = useState<string[]>([]);
  const [selectedCredentials, setSelectedCredentials] = useState("");
  const availableTools = Object.keys(nodeConfigs).filter(
    (k) => k !== "manual" && k !== "ai"
  );
  const [dynamicCredentialFields, setDynamicCredentialFields] = useState<CredentialField[]>([]);

  const handleToolSelection = (tool: string) => {
    const reqCred = nodeConfigs[tool as keyof typeof nodeConfigs].credentials;
    setDynamicCredentialFields((prev) => {
      if (selectedTools.includes(tool)) {
        return prev.filter((f) => !reqCred.find((r) => r.name === f.name));
      }
      return [...prev, ...reqCred];
    });
    setSelectedTools((prev) => {
      if (prev.includes(tool)) {
        return prev.filter((t) => t !== tool);
      } else {
        return [...prev, tool];
      }
    });
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    setSubmitting(true);
    e.preventDefault();
    if (selectedTools.includes("telegram") && !selectedCredentials) {
      toast.error("Please select credentials when using Telegram tool");
      setSubmitting(false);
      return;
    }
    const formData = new FormData(e.currentTarget);
    const nodeFormData = config.formFields.map((f) => ({
      name: f.name,
      value: (formData.get(f.name) as string) ?? "",
    }));
    const selectedMode = formData.get("mode");

    const finalData = [
      ...nodeFormData,
      {
        name: "credentials",
        value: formData.get("credentials") as string,
      },
      {
        name: "producesOutput",
        value: config.modes?.find((m) => m.value === selectedMode)
          ?.producesOutput
          ? "true"
          : "false",
      },
      ...(selectedMode
        ? [{ name: "mode", value: selectedMode as string }]
        : []),
    ];

    if (type === "ai") {
      finalData.push({
        name: "tools",
        value: JSON.stringify(selectedTools),
      });

      if (selectedTools.includes("telegram")) {
        finalData.push({
          name: "chatId",
          value: formData.get("chatId") as string,
        });
      }
    }
    //adds to the zustand
    addNodeData({
      nodeId,
      data: finalData,
    });
    setTimeout(() => {
      setSubmitting(false);
      toast.success("Configuration saved");
    }, 500);
  };

  if (!config) return <p>Unknown node type</p>;

  return (
    <div className="h-full">
      <form onSubmit={handleSubmit} className="flex h-full flex-col gap-5">
        <div className="flex items-center gap-3 pb-2 border-b">
          <Image
            src={`/icons/${type}.svg`}
            alt={config.label}
            width={24}
            height={24}
          />
          <h2 className="text-xl font-semibold text-foreground">
            {config.label}
          </h2>
          <Badge variant="secondary" className="ml-auto">
            {type}
          </Badge>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="credentials">Credentials</Label>
          <Select
            defaultValue={selectedCredentials}
            name="credentials"
            onValueChange={(value) => {
              setSelectedCredentials(value);
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select credentials" />
            </SelectTrigger>
            <SelectContent>
              <div
                className="cursor-pointer px-2 py-1.5 text-sm font-medium hover:bg-accent rounded-sm"
                onClick={() => setCredentialModal(true)}
              >
                + Add Credentials
              </div>
              {credentials.map((c, i) => (
                <SelectItem
                  key={i}
                  value={c.service}
                  className="cursor-pointer"
                >
                  {c.service}-{i + 1}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {config.modes && config.modes.length > 0 && (
          <div className="flex flex-col gap-2">
            <Label htmlFor="mode">Mode</Label>
            <Select name="mode" defaultValue={config.modes[0].value}>
              <SelectTrigger>
                <SelectValue placeholder="Select mode" />
              </SelectTrigger>
              <SelectContent>
                {config.modes.map((m) => (
                  <SelectItem key={m.value} value={m.value}>
                    {m.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {type === "ai" && (
          <div className="flex flex-col gap-2">
            <Label>Tools</Label>
            <div className="flex flex-wrap gap-2">
              {availableTools.map((tool) => (
                <button
                  key={tool}
                  type="button"
                  onClick={() => handleToolSelection(tool)}
                  className={cn(
                    "px-3 py-1.5 rounded-md border text-sm font-medium transition-all",
                    selectedTools.includes(tool)
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-background border-input hover:bg-accent hover:text-accent-foreground"
                  )}
                >
                  {tool}
                </button>
              ))}
            </div>
            {selectedTools.length > 0 && (
              <p className="text-xs text-muted-foreground">
                Selected: {selectedTools.join(", ")}
              </p>
            )}
          </div>
        )}

        {type === "ai" && selectedTools.includes("telegram") && (
          <div className="flex flex-col gap-2">
            <Label htmlFor="chatId">Telegram Chat ID</Label>
            <Input
              type="text"
              name="chatId"
              placeholder="Enter Telegram Chat ID"
              required
            />
          </div>
        )}

        {config.formFields.map((field, i) => (
          <div key={i} className="flex flex-col gap-2">
            <Label htmlFor={field.name}>
              {field.label}
              {field.required && (
                <span className="text-destructive ml-1">*</span>
              )}
            </Label>
            <Input
              type={field.type}
              name={field.name}
              defaultValue={
                savedData?.data?.find((d) => d.name === field.name)?.value ?? ""
              }
              placeholder={field.placeholder}
              required={field.required ?? false}
            />
          </div>
        ))}

        <Button
          className="w-full mt-auto"
          variant="default"
          type="submit"
          disabled={submitting}
        >
          {submitting ? (
            <div className="flex items-center gap-2">
              <Loader className="h-4 w-4 animate-spin" />
              Saving...
            </div>
          ) : (
            "Save Configuration"
          )}
        </Button>
      </form>

      {credentialModal && (
        <CredentialModal
          service={config.label}
          open={credentialModal}
          credentialFields={
            type === "ai"
              ? dynamicCredentialFields || []
              : config.credentials || []
          }
          onOpenChange={setCredentialModal}
        />
      )}
    </div>
  );
}
