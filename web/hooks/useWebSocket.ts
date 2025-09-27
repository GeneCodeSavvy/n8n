import { WS_URL } from "@/constant";
import { useEffect, useRef, useState, useCallback } from "react";

export interface NodeStatusUpdate {
	workflowId: string;
	nodeId: string;
	status: "processing" | "completed" | "error";
	timestamp: number;
	error?: string;
}

export const useWebSocket = (workflowId: string) => {
	const [nodeStatuses, setNodeStatuses] = useState<
		Map<string, NodeStatusUpdate>
	>(new Map());
	const [isConnected, setIsConnected] = useState(false);
	const wsRef = useRef<WebSocket | null>(null);

	useEffect(() => {
		if (!workflowId || !WS_URL || WS_URL === "undefined") return;

		let ws: WebSocket;
		try {
			ws = new WebSocket(`${WS_URL}/?workflowId=${workflowId}`);
		} catch {
			return;
		}
		wsRef.current = ws;

		ws.onopen = () => {
			console.log("WebSocket connected");
			setIsConnected(true);
		};

		ws.onmessage = (event) => {
			try {
				const update: NodeStatusUpdate = JSON.parse(event.data);
				setNodeStatuses((prev) => {
					const newMap = new Map(prev);
					newMap.set(update.nodeId, update);
					return newMap;
				});
			} catch {
				//	console.error("Error parsing WebSocket message:", error);
			}
		};

		ws.onclose = () => {
			console.log("WebSocket disconnected");
			setIsConnected(false);
		};

		ws.onerror = (error) => {
			console.error("WebSocket error:", error);
			setIsConnected(false);
		};

		return () => {
			ws!.close();
			wsRef.current = null;
		};
	}, [workflowId]);

	const getNodeStatus = useCallback(
		(nodeId: string): NodeStatusUpdate | undefined => {
			return nodeStatuses.get(nodeId);
		},
		[nodeStatuses]
	);

	const clearNodeStatuses = useCallback(() => {
		setNodeStatuses(new Map());
	}, []);

	return {
		nodeStatuses,
		isConnected,
		getNodeStatus,
		clearNodeStatuses,
	};
};
