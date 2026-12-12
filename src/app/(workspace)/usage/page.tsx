import { Sparkles } from "lucide-react";
import { PageHeader } from "@/components/workspace/page-header";

export default function UsagePage() {
  return (
    <div className="page-stack page-narrow">
      <PageHeader title="Usage & plan" />
      <section className="usage-card">
        <div className="usage-title"><Sparkles size={17} /><h2>Free plan</h2></div>
        <div className="usage-meta"><span>28.6 of 100 demo minutes used</span></div>
        <div className="usage-bar"><span style={{ width: "29%" }} /></div>
        <p>This prototype does not charge for usage or manage subscriptions.</p>
      </section>
    </div>
  );
}
