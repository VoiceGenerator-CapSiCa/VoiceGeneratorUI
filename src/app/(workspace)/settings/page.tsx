import { PageHeader } from "@/components/workspace/page-header";
import { SettingsForm } from "@/components/settings/settings-form";

export default function SettingsPage() {
  return (
    <div className="page-stack page-narrow">
      <PageHeader title="Settings" />
      <SettingsForm />
    </div>
  );
}
