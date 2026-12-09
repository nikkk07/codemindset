import Link from 'next/link';
import type { Job } from '@/lib/cms';

export function JobCard({ job }: { job: Job }) {
  return (
    <li className="job-card">
      <Link href={`/careers/${job.slug}/`} className="job-card__link">
        <span className="job-card__title">{job.title}</span>
        <span className="job-card__meta">
          {[
            job.team,
            job.type,
            job.mode === 'Remote' ? 'Remote' : `${job.mode} · ${job.location}`,
            job.experience,
          ]
            .filter(Boolean)
            .join(' · ')}
        </span>
        {job.summary ? <span className="job-card__summary">{job.summary}</span> : null}
        <span className="job-card__cta">View role and apply →</span>
      </Link>
    </li>
  );
}
