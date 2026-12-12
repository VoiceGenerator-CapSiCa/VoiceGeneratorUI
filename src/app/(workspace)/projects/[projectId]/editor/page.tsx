import { EditorView } from "@/components/editor/editor-view";

export default async function ProjectEditorPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  return <EditorView projectId={projectId} />;
}
