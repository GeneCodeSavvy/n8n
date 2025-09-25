import { Edge, Node } from "@xyflow/react";
import axios from "axios";
import { useCredentialStore } from "@/store/credentials";
import { BACKEND_URL } from "@/constant";

export const saveWorkflow = async (
  workFlowId: string,
  nodes: Node[],
  edges: Edge[],
  name?: string
) => {
  try {
    const credentials = useCredentialStore.getState().credentials;
    const body = {
      id: workFlowId,
      name,
      nodes,
      edges,
    };
    const response = await axios.put(
      `${BACKEND_URL}/workflow/save`,
      body
    );
    await axios.post(`${BACKEND_URL}/credentials/new`, {
      workflowid: workFlowId,
      credentials,
    });
    const data = response.data;
    return data.message as string;
  } catch (e) {
    console.error(e);
    throw new Error("Unable to save WorkFlow");
  }
};

export const renameWorkflow = async (workFlowId: string, name: string) => {
  try {
    const response = await axios.put(
      `${BACKEND_URL}/workflows/${workFlowId}/name`,
      { name }
    );
    const data = response.data;
    return data.message;
  } catch (e) {
    console.error(e);
    throw new Error("Failed to rename workflow");
  }
};

export const getWorkflow = async (workflowid: string) => {
  try {
    const response = await axios.get(
      `${BACKEND_URL}/workflow/${workflowid}`
    );
    const nodesData = response.data;
    const credentialData = await getCredentials(workflowid);
    return { nodesData, credentialData };
  } catch (e) {
    console.error(e);
    throw new Error();
  }
};

const getCredentials = async (workflowid: string) => {
  try {
    const response = await axios.get(
      `${BACKEND_URL}/credentials/${workflowid}`
    );
    const data = response.data;
    return data;
  } catch (e) {
    console.error(e);
    throw new Error("Unable to fetch credentials");
  }
};
