"use client";
import { useCallback, useEffect, useRef, useState, useMemo } from "react";
import { AiNode } from "@/components/nodes/AiNode";
import { ManualNode } from "@/components/nodes/ManualNode";
import { PlaceholderNode } from "@/components/nodes/PlaceholderNode";
import { TaskNode } from "@/components/nodes/TaskNode";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { newNodeParams } from "@/lib/types";
import "@xyflow/react/dist/style.css";
import { useMutation } from "@tanstack/react-query";
import {
  addEdge,
  Background,
  Connection,
  Controls,
  Edge,
  MiniMap,
  Node,
  NodeTypes,
  ReactFlow,
  useEdgesState,
  useNodesState,
} from "@xyflow/react";
import axios from "axios";
import { toast } from "sonner";
import { embeddNodeData } from "@/helper/embeddFormData";
import { getWorkflow, saveWorkflow, renameWorkflow } from "@/helper/http";
import { ProviderWrapper } from "@/helper/Providers";
import { generateRandomString } from "@/helper/randomUUID";
import { useWebSocket } from "@/hooks/useWebSocket";
import FullScreenLoader from "./extras/FullPageLoader";
import { BACKEND_URL } from "@/constant";
import { Play, Save, Loader2, Settings2 } from "lucide-react";
import { NodeSheet } from "./nodes/NodesSheet";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";

export const WorkFlowEditor = ({ workFlowId }: { workFlowId: string }) => {
  return (
    <ProviderWrapper>
      <WorkFlowArea workFlowId={workFlowId} />
    </ProviderWrapper>
  );
};

function WorkFlowArea({ workFlowId }: { workFlowId: string }) {
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const nodesRef = useRef<Node[]>([]);
  const edgesRef = useRef<Edge[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [workflowName, setWorkflowName] = useState("");
  const [isRenaming, setIsRenaming] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const isInitializingRef = useRef(true);
  const handleExecuteRef = useRef<() => void>(() => {});
  const isExecutingRef = useRef(false);

  const { getNodeStatus, clearNodeStatuses } = useWebSocket(workFlowId);

  const filterEdgesForExistingNodes = useCallback(
    (edgesToFilter: Edge[], nodesToCheck: Node[]) => {
      const validIds = new Set(nodesToCheck.map((n) => n.id));
      return edgesToFilter.filter(
        (e) => validIds.has(e.source as string) && validIds.has(e.target as string)
      );
    },
    []
  );

  const handleDeleteNode = useCallback((id: string) => {
    setNodes((n) => n.filter((node) => node.id !== id));
  }, [setNodes]);

  const handleExecute = useCallback(async () => {
    if (isExecutingRef.current) return;
    isExecutingRef.current = true;
    setIsRunning(true);
    try {
      clearNodeStatuses();
      const response = await axios.post(
        `${BACKEND_URL}/workflow/execute/${workFlowId}`
      );
      if (response.status !== 200) {
        toast.error("Execution Failed");
        return;
      }
      toast.success("Execution Successful");
    } catch {
      toast.error("Execution Failed");
    } finally {
      setIsRunning(false);
      isExecutingRef.current = false;
    }
  }, [workFlowId, clearNodeStatuses]);

  const nodeTypes: NodeTypes = useMemo(() => ({
    manualNode: (props) => (
      <ManualNode {...props} nodeStatus={getNodeStatus(props.data.id)} />
    ),
    taskNode: (props) => (
      <TaskNode {...props} nodeStatus={getNodeStatus(props.data.id)} />
    ),
    aiNode: (props) => (
      <AiNode {...props} nodeStatus={getNodeStatus(props.data.id)} />
    ),
  }), [getNodeStatus]);

  const { mutate: saveMutate } = useMutation({
    mutationFn: async () => {
      const nodesData = embeddNodeData(nodesRef.current);
      const cleanedEdges = filterEdgesForExistingNodes(
        edgesRef.current,
        nodesRef.current
      );
      return saveWorkflow(workFlowId, nodesData, cleanedEdges, workflowName);
    },
    onSuccess: () => {
      setIsSaving(false);
      toast.success("Workflow saved successfully");
    },
    onError: () => {
      setIsSaving(false);
      toast.error("Failed to save workflow");
    },
  });

  const { mutate: renameMutate } = useMutation({
    mutationFn: async (name: string) => {
      return renameWorkflow(workFlowId, name);
    },
    onSuccess: () => {
      setIsRenaming(false);
      setShowSettings(false);
      toast.success("Workflow renamed successfully");
    },
    onError: () => {
      setIsRenaming(false);
      toast.error("Failed to rename workflow");
    },
  });

  useEffect(() => {
    handleExecuteRef.current = handleExecute;
  }, [handleExecute]);

  useEffect(() => {
    getWorkflow(workFlowId)
      .then(({ nodesData }) => {
        if (nodesData?.name) {
          setWorkflowName(nodesData.name);
        }
        if (nodesData?.nodes?.length) {
          const enhancedNodes = nodesData.nodes.map((node: Node) => ({
            ...node,
            data: {
              ...node.data,
              deleteNode: handleDeleteNode,
              ...(node.type === "manualNode" && {
                executeFlow: () => handleExecuteRef.current(),
              }),
            },
            draggable: true,
          }));
          setNodes(enhancedNodes);
          if (nodesData.edges.length > 0) {
            const cleaned = filterEdgesForExistingNodes(
              nodesData.edges,
              enhancedNodes
            );
            setEdges(cleaned);
          }
        }
        setTimeout(() => {
          setLoading(false);
        }, 2500);
      })
      .catch((e) => {
        console.error("Failed to load workflow:", e);
        setLoading(false);
      })
      .finally(() => {
        isInitializingRef.current = false;
      });
  }, [
    workFlowId,
    filterEdgesForExistingNodes,
    handleDeleteNode,
    setNodes,
    setEdges,
  ]);

  useEffect(() => {
    nodesRef.current = nodes;
  }, [nodes]);

  useEffect(() => {
    edgesRef.current = edges;
  }, [edges]);

  const handleAddNode = useCallback(
    ({ name, type, variant }: newNodeParams) => {
      const newNodeId = generateRandomString(10);
      const newNode: Node = {
        id: newNodeId,
        type: variant,
        position: { x: 500 + nodes.length * 50, y: 200 },
        data: {
          name: name || `Node ${nodes.length + 1}`,
          id: newNodeId,
          type: type,
          deleteNode: handleDeleteNode,
          count: nodes.length + 1,
          ...(variant === "manualNode" && {
            executeFlow: () => handleExecuteRef.current(),
          }),
        },
        draggable: true,
      };

      setNodes((nds) => [...nds, newNode]);
    },
    [nodes.length, handleDeleteNode, setNodes]
  );

  const onConnect = useCallback(
    (params: Edge | Connection) => {
      setEdges((eds) => addEdge(params, eds));
    },
    [setEdges]
  );

  const handleSaveWorkflow = useCallback(() => {
    setIsSaving(true);
    saveMutate();
  }, [saveMutate]);

  const handleRenameWorkflow = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    setIsRenaming(true);
    renameMutate(workflowName);
  }, [renameMutate, workflowName]);

  if (loading) {
    return (
      <div className="relative h-screen w-full">
        <FullScreenLoader />
      </div>
    );
  }

  return (
    <div className="flex h-screen">
      <NodeSheet
        addNewNode={handleAddNode}
      />

      <div className="flex-1 ml-72 relative">
        <ReactFlow
          style={{ height: "100%" }}
          minZoom={0.8}
          fitView={false}
          deleteKeyCode={null}
          nodeTypes={nodeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodes={nodes}
          edges={edges}
          defaultViewport={{ x: 0, y: 0, zoom: 1 }}
        >
          <div className="absolute bottom-4 right-4 z-10 flex flex-col gap-2">
            <Controls
              showInteractive={false}
              position="bottom-right"
              style={{ position: 'relative', marginBottom: 0 }}
              className="!flex !flex-row"
            />
            <MiniMap
              position="bottom-right"
              style={{ position: 'relative' }}
              nodeColor="#ff6d5a"
              maskColor="rgba(0, 0, 0, 0.1)"
            />
          </div>
          <Background gap={10} size={0.5} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 cursor-pointer">
            {nodes.length === 0 && <PlaceholderNode />}
          </div>

          {nodes.length > 0 && (
            <div className="z-10 absolute left-1/2 top-10 -translate-x-1/2 flex gap-2">
              <Button
                variant="outline"
                onClick={handleSaveWorkflow}
                disabled={isSaving}
                className="gap-2"
              >
                {isSaving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                {isSaving ? "Saving..." : "Save"}
              </Button>
              <Button
                variant="default"
                onClick={handleExecute}
                disabled={isRunning}
                className="gap-2"
              >
                {isRunning ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Play className="h-4 w-4" />
                )}
                {isRunning ? "Running..." : "Run"}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowSettings(!showSettings)}
              >
                <Settings2 className="h-4 w-4" />
              </Button>
            </div>
          )}

          {showSettings && (
            <Card className="absolute top-16 right-4 z-20 w-72 shadow-lg">
              <CardHeader>
                <CardTitle>Workflow Settings</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleRenameWorkflow} className="flex flex-col gap-4">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="workflowName">Workflow Name</Label>
                    <Input
                      id="workflowName"
                      value={workflowName}
                      onChange={(e) => setWorkflowName(e.target.value)}
                      placeholder="Enter workflow name"
                      required
                      disabled={isRenaming}
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setShowSettings(false);
                        setIsRenaming(false);
                      }}
                      disabled={isRenaming}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" variant="default" disabled={isRenaming}>
                      {isRenaming ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        "Rename"
                      )}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}
        </ReactFlow>
      </div>
    </div>
  );
}
