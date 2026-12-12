export type JobStatusEvent = {
  jobId: string;
  status: "PENDING" | "QUEUED" | "PROCESSING" | "COMPLETED" | "FAILED" | "RETRYING" | "CANCELLED";
  stage?: string;
  progress?: number;
};

const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3000/api/v1";

export function subscribeToJob(jobId: string, onStatus: (event: JobStatusEvent) => void, onError?: () => void): () => void {
  const source = new EventSource(`${apiBaseUrl}/jobs/${encodeURIComponent(jobId)}/events`, { withCredentials: true });

  source.addEventListener("job.status", (event) => {
    onStatus(JSON.parse((event as MessageEvent<string>).data) as JobStatusEvent);
  });
  source.onerror = () => onError?.();

  return () => source.close();
}
