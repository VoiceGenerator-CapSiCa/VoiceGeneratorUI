import { PageHeader } from "@/components/workspace/page-header";
import { TemplateGrid } from "@/components/templates/template-grid";

export default function TemplatesPage() {
  return (
    <div className="page-stack page-narrow">
      <PageHeader title="Caption templates" description="Choose a preset to start a new caption project." />
      <TemplateGrid />
    </div>
  );
}
