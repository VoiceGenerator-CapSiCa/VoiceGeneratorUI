import { PageHeader } from "@/components/workspace/page-header";
import { CreateCaptionsForm } from "@/components/captions/create-captions-form";

export default function CreateCaptionsPage() {
  return (
    <div className="page-stack page-narrow">
      <PageHeader eyebrow="01 / Upload" title="Create captions" description="Choose media and a spoken language to start a project." />
      <CreateCaptionsForm />
    </div>
  );
}
