import { ProcessingView } from "@/components/processing/processing-view";

export default async function ProjectProcessingPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  return <ProcessingView projectId={projectId} />;
}
