export type RecentJob = {
  jobId: number;
  title: string;
  companyName: string;
  location: string | null;
  careerType: string | null;
  viewedAt: string;
};

const MAX_RECENT_JOBS = 10;

function getStorageKey(userId: number) {
  return `recentJobs:${userId}`;
}

export function getRecentJobs(userId: number): RecentJob[] {
  try {
    const saved = localStorage.getItem(getStorageKey(userId));

    if (!saved) {
      return [];
    }

    const parsed: unknown = JSON.parse(saved);

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(
      (item): item is RecentJob =>
        item !== null &&
        typeof item === "object" &&
        typeof item.jobId === "number" &&
        typeof item.title === "string" &&
        typeof item.companyName === "string",
    );
  } catch {
    return [];
  }
}

export function saveRecentJob(
  userId: number,
  job: Omit<RecentJob, "viewedAt">,
) {
  const previous = getRecentJobs(userId);

  const updated: RecentJob[] = [
    {
      ...job,
      viewedAt: new Date().toISOString(),
    },
    ...previous.filter((item) => item.jobId !== job.jobId),
  ].slice(0, MAX_RECENT_JOBS);

  localStorage.setItem(getStorageKey(userId), JSON.stringify(updated));
}

export function deleteRecentJob(userId: number, jobId: number) {
  const previous = getRecentJobs(userId);

  const updated = previous.filter((item) => item.jobId !== jobId);

  localStorage.setItem(getStorageKey(userId), JSON.stringify(updated));

  return updated;
}

export function clearRecentJobs(userId: number) {
  localStorage.removeItem(getStorageKey(userId));
}
