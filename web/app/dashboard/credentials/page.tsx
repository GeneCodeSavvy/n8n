"use client";

import { useState, useEffect } from "react";
import { Key, Shield, Plus, Trash2, Edit3, Copy, MoreHorizontal } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BACKEND_URL } from "@/constant";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatDistanceToNow } from "@/lib/utils";

interface CredentialData {
  id: string;
  name: string;
  service: string;
  createdAt: Date;
}

export default function CredentialsPage() {
  const [credentials, setCredentials] = useState<CredentialData[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newCredentialName, setNewCredentialName] = useState("");
  const [newCredentialService, setNewCredentialService] = useState("");
  const [newCredentialValues, setNewCredentialValues] = useState<{ name: string; value: string }[]>([]);
  const [editingCredential, setEditingCredential] = useState<CredentialData | null>(null);
  const [editName, setEditName] = useState("");

  useEffect(() => {
    const fetchCredentials = async () => {
      try {
        const response = await fetch(`${BACKEND_URL}/credentials`);
        const data = await response.json();
        setCredentials(data || []);
      } catch (error) {
        console.error("Failed to fetch credentials:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchCredentials();
  }, []);

  const handleCreateCredential = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch(`${BACKEND_URL}/credentials`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: newCredentialName,
          workflowId: "default",
          service: newCredentialService,
          credentials: newCredentialValues,
        }),
      });

      if (response.ok) {
        const response = await fetch(`${BACKEND_URL}/credentials`);
        const data = await response.json();
        setCredentials(data || []);
        setIsCreateDialogOpen(false);
        setNewCredentialName("");
        setNewCredentialService("");
        setNewCredentialValues([]);
        toast.success("Credential created successfully");
      }
    } catch (error) {
      console.error("Failed to create credential:", error);
      toast.error("Failed to create credential");
    }
  };

  const handleUpdateCredential = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCredential) return;

    try {
      const response = await fetch(`${BACKEND_URL}/credentials/${editingCredential.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: editName,
        }),
      });

      if (response.ok) {
        const response = await fetch(`${BACKEND_URL}/credentials`);
        const data = await response.json();
        setCredentials(data || []);
        setEditingCredential(null);
        setEditName("");
        toast.success("Credential updated successfully");
      }
    } catch (error) {
      console.error("Failed to update credential:", error);
      toast.error("Failed to update credential");
    }
  };

  const handleDeleteCredential = async (id: string) => {
    try {
      const response = await fetch(`${BACKEND_URL}/credentials/${id}`, {
        method: "DELETE",
      });
      if (response.ok) {
        setCredentials((c) => c.filter((cred) => cred.id !== id));
        toast.success("Credential deleted successfully");
      }
    } catch (error) {
      console.error("Failed to delete credential:", error);
      toast.error("Failed to delete credential");
    }
  };

  const handleDuplicateCredential = async (credential: CredentialData) => {
    setNewCredentialName(`${credential.name} (Copy)`);
    setNewCredentialService(credential.service);
    setNewCredentialValues(
      credential.service === "Telegram"
        ? [{ name: "Bot Token", value: "" }]
        : credential.service === "Gmail"
        ? [{ name: "ResendKey", value: "" }]
        : []
    );
    setIsCreateDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Credentials</h1>
        <p className="text-muted-foreground">
          Manage API keys and credentials for your integrations
        </p>
      </div>

      <div className="flex gap-4">
        <div className="flex-1">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Key className="h-5 w-5 text-primary" />
                  <span>All Credentials</span>
                </div>
                <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="default" size="icon" className="h-8 w-8">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </DialogTrigger>
                </Dialog>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-20 bg-muted rounded animate-pulse" />
                  ))}
                </div>
              ) : credentials.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Shield className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">No credentials stored</h3>
                  <p className="text-muted-foreground max-w-sm mb-4">
                    Credentials are configured within each workflow. Use this button to create your first credential.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {credentials.map((credential) => (
                    <div
                      key={credential.id}
                      className="flex items-center justify-between p-4 border-b last:border-b-0 rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <Key className="h-5 w-5 text-primary" />
                        <div>
                          <div className="font-medium text-foreground">{credential.name}</div>
                          <div className="text-sm text-muted-foreground">{credential.service}</div>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {formatDistanceToNow(credential.createdAt)}
                        </span>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => handleDuplicateCredential(credential)}
                            className="cursor-pointer"
                          >
                            <Copy className="mr-2 h-4 w-4" />
                            Duplicate
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              setEditingCredential(credential);
                              setEditName(credential.name);
                            }}
                            className="cursor-pointer"
                          >
                            <Edit3 className="mr-2 h-4 w-4" />
                            Rename
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleDeleteCredential(credential.id)}
                            className="cursor-pointer text-destructive"
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={isCreateDialogOpen || editingCredential !== null} onOpenChange={(open) => {
        if (!open) {
          setIsCreateDialogOpen(false);
          setEditingCredential(null);
          setEditName("");
        }
      }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingCredential ? "Rename Credential" : "Create New Credential"}
            </DialogTitle>
          </DialogHeader>
          <form
            onSubmit={editingCredential ? handleUpdateCredential : handleCreateCredential}
            className="flex flex-col gap-4"
          >
            <div className="flex flex-col gap-2">
              <Label htmlFor="name">Credential Name</Label>
              <Input
                id="name"
                value={editingCredential ? editName : newCredentialName}
                onChange={(e) => editingCredential ? setEditName(e.target.value) : setNewCredentialName(e.target.value)}
                placeholder="Enter credential name"
                required
              />
            </div>
            {editingCredential ? null : (
              <div className="flex flex-col gap-2">
                <Label htmlFor="service">Service</Label>
                <select
                  id="service"
                  value={newCredentialService}
                  onChange={(e) => {
                    setNewCredentialService(e.target.value);
                    if (e.target.value === "Telegram") {
                      setNewCredentialValues([{ name: "Bot Token", value: "" }]);
                    } else if (e.target.value === "Gmail") {
                      setNewCredentialValues([{ name: "ResendKey", value: "" }]);
                    } else {
                      setNewCredentialValues([]);
                    }
                  }}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
                  required
                >
                  <option value="">Select a service</option>
                  <option value="Telegram">Telegram</option>
                  <option value="Gmail">Gmail</option>
                </select>
              </div>
            )}
            {editingCredential === null && newCredentialService === "Telegram" && (
              <div className="flex flex-col gap-2">
                <Label htmlFor="botToken">Bot Token</Label>
                <Input
                  id="botToken"
                  value={newCredentialValues.find((v) => v.name === "Bot Token")?.value || ""}
                  onChange={(e) => {
                    const newValues = newCredentialValues.map((v) =>
                      v.name === "Bot Token" ? { ...v, value: e.target.value } : v
                    );
                    setNewCredentialValues(newValues);
                  }}
                  placeholder="Enter your Telegram bot token"
                  required
                />
              </div>
            )}
            {editingCredential === null && newCredentialService === "Gmail" && (
              <div className="flex flex-col gap-2">
                <Label htmlFor="resendKey">Resend API Key</Label>
                <Input
                  id="resendKey"
                  value={newCredentialValues.find((v) => v.name === "ResendKey")?.value || ""}
                  onChange={(e) => {
                    const newValues = newCredentialValues.map((v) =>
                      v.name === "ResendKey" ? { ...v, value: e.target.value } : v
                    );
                    setNewCredentialValues(newValues);
                  }}
                  placeholder="Enter your Resend API key"
                  required
                />
              </div>
            )}
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => {
                setIsCreateDialogOpen(false);
                setEditingCredential(null);
              }}>
                Cancel
              </Button>
              <Button type="submit" variant="default">
                {editingCredential ? "Update" : "Create"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
