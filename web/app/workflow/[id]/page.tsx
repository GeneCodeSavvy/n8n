import { WorkFlowEditor } from "@/components/WorkFlowEditor";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return <WorkFlowEditor workFlowId={id} />;
}
