'use client';
import { useEffect, useState } from 'react';
import * as Accordion from '@radix-ui/react-accordion';
import { useCompetition } from '@/hooks/useCompetitions';
import { useMyTeam } from '@/hooks/useTeam';
import { useRequirements } from '@/hooks/useRequirements';
import { useErrorHandler } from '@/hooks/useErrorHandler';
import { useDashboardDetailStore } from '@/stores/useDashboardDetailStore';
import { Button } from '@/components/ui/Button';
import { Toast } from '@/components/ui/Toast';
import { CountdownTimer } from '@/components/ui/CountdownTimer';
import { ActivityTeamActions } from './ActivityTeamActions';
import { RequirementCard } from './RequirementCard';
import { CompetitionDetailContactSection } from '@/features/competitions/CompetitionDetailContactSection';
import { discordInviteUrl } from '@/features/competitions/competitionsContent';
import { formatTimelineDate } from '@/utils/formatDate';

const guidebookUrls: Record<string, string> = {
  'business-case-competition': 'https://drive.google.com/file/d/12-Q3lToIjNRoYlvMqVaxMZ8wHJHMH7c0/view?usp=sharing',
  'paper-poster-competition': 'https://drive.google.com/file/d/1Bje8DIHz9SrJ3zhL84MADvnxCc1pJ39m/view?usp=sharing',
  'design-competition': 'https://drive.google.com/file/d/1_BEftXl2AJipiS3xytchfmIIIYMzD4es/view?usp=sharing',
};

const caseUrls: Record<string, string> = {
  'business-case-competition': 'https://drive.google.com/drive/folders/1fdmmeIya4h9Byw2nsk4Bn-IxuKxPLwkU?usp=sharing',
  'paper-poster-competition': 'https://drive.google.com/drive/folders/1ZEidrzYeQTaVtm3eayyooZnScV4TqWJ-?usp=sharing',
  'design-competition': 'https://drive.google.com/drive/folders/1BifC90k8c0ov5CRvQ-8nwLeMlLHfJiUr?usp=sharing',
};

export function DashboardActivityDetail({ slug }: { slug: string }) {
  const close = useDashboardDetailStore((state) => state.close);
  const competition = useCompetition(slug);
  const team = useMyTeam(competition.data?.id, Boolean(competition.data));
  const requirements = useRequirements(competition.data?.id);
  const handleError = useErrorHandler();
  const [message, setMessage] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const error = competition.error ?? team.error ?? requirements.error;

  useEffect(() => {
    if (error) {
      handleError(error, { onToast: setMessage, redirectTo: '/login?redirect=%2Fdashboard' });
      if ('code' in error && error.code === 'NOT_FOUND') close();
    }
  }, [error, handleError, close]);

  const refresh = () => {
    void competition.refetch();
    void team.refetch();
    void requirements.refetch();
  };

  const data = competition.data;
  const canViewCase =
    team.data?.status === 'peserta' ||
    team.data?.status === 'finalis' ||
    team.data?.status === 'verified' ||
    team.data?.qualificationStatus === 'passed';
  return (
    <div className="wrap-anywhere flex min-w-0 flex-col gap-6">
      <Button variant="ghost" size="sm" onClick={close} className="self-start">
        Back
      </Button>
      {message && <Toast status="error" title={message} onDismiss={() => setMessage(null)} />}
      {error ? (
        <Button onClick={refresh} className="self-start">
          Coba lagi
        </Button>
      ) : !data ? (
        <div role="status" className="h-40 animate-pulse rounded-xl bg-neutral-200">
          Memuat aktivitas...
        </div>
      ) : (
        <>
          <section className="flex flex-col gap-4 rounded-xl bg-secondary-1000 p-6 text-neutral-100 md:rounded-[36px] md:p-8">
            <h1 className="text-h5 md:text-h3">{data.name}</h1>
            <p className="text-b3">{data.description}</p>
            <div className="flex flex-wrap gap-3">
              {(data.guidebookUrl || guidebookUrls[slug]) && (
                <a
                  href={data.guidebookUrl || guidebookUrls[slug]}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center rounded-xl bg-primary-100 px-4 py-2 font-ui text-b3 text-secondary-1000"
                >
                  Lihat Guidebook
                </a>
              )}
              {canViewCase ? (
                <a
                  href={caseUrls[slug] || `/api/dashboard/case/${encodeURIComponent(slug)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center rounded-xl bg-primary-100 px-4 py-2 font-ui text-b3 text-secondary-1000"
                >
                  Lihat Case
                </a>
              ) : (
                <Button size="sm" disabled title="Case tersedia setelah tim diverifikasi menjadi Peserta">
                  Lihat Case (Khusus Peserta)
                </Button>
              )}
              <a
                href={discordInviteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-xl bg-primary-100 px-4 py-2 font-ui text-b3 text-secondary-1000"
              >
                Join WhatsApp Group
              </a>
            </div>
            <div className="-mx-6 flex justify-center md:mx-0">
              <CountdownTimer targetDate={new Date(data.deadline)} />
            </div>
          </section>

          <div className="grid min-w-0 gap-6 xl:grid-cols-3">
            <div className="flex min-w-0 flex-col gap-6 xl:col-span-2">
              <section className="flex flex-col gap-3 rounded-xl bg-neutral-100 p-6 shadow-sm md:rounded-[36px]">
                <h2 className="text-h5 text-secondary-1000">Your Team</h2>
                {team.isPending ? (
                  <p role="status">Memuat tim...</p>
                ) : team.data ? (
                  <>
                    <h3 className="font-ui text-b2 font-bold text-secondary-1000">{team.data.teamName}</h3>

                    <div className="flex flex-wrap gap-2 text-b4">
                      {team.data.batch && (
                        <span className="rounded-lg bg-primary-100 px-3 py-2 text-primary-1000">
                          {team.data.batch}
                        </span>
                      )}
                      <span
                        className={`rounded-lg px-3 py-2 font-bold ${
                          team.data.status === 'finalis' || team.data.qualificationStatus === 'passed'
                            ? 'bg-success-500 text-success-1000'
                            : team.data.status === 'peserta' || team.data.status === 'verified'
                            ? 'bg-primary-200 text-secondary-1000'
                            : 'bg-warning-400 text-warning-1000'
                        }`}
                      >
                        {team.data.status === 'finalis' || team.data.qualificationStatus === 'passed'
                          ? 'Finalis'
                          : team.data.status === 'peserta' || team.data.status === 'verified'
                          ? 'Peserta'
                          : 'Pendaftar'}
                      </span>
                    </div>

                    {team.data.isLeader ? (
                      <div className="my-1 flex flex-col gap-2 rounded-2xl border border-primary-300 bg-primary-100/40 p-4">
                        <span className="font-ui text-b4 font-bold text-secondary-1000">
                          Kode Tim (Bagikan ke anggota tim untuk bergabung):
                        </span>
                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-300 bg-neutral-100 p-3">
                          <span className="font-mono text-h5 font-bold tracking-[2px] text-secondary-1000">
                            {team.data.teamCode}
                          </span>
                          <Button
                            type="button"
                            size="sm"
                            variant="secondary"
                            onClick={() => {
                              if (team.data?.teamCode) {
                                void navigator.clipboard.writeText(team.data.teamCode);
                                setCopiedCode(true);
                                setTimeout(() => setCopiedCode(false), 2000);
                              }
                            }}
                          >
                            {copiedCode ? 'Tersalin' : 'Salin Kode'}
                          </Button>
                        </div>
                        <p className="text-b4 text-neutral-700">
                          Anggota tim dapat bergabung dengan memasukkan kode ini melalui menu Join Team pada halaman kompetisi.
                        </p>
                      </div>
                    ) : (
                      <p className="break-words text-b3 text-neutral-700">
                        Kode Tim: <span className="font-mono font-bold">{team.data.teamCode}</span>
                      </p>
                    )}

                    {team.data.leader && (
                      <p className="text-b3 text-neutral-700">Team Leader: {team.data.leader.name}</p>
                    )}
                    <ActivityTeamActions id={data.id} team={team.data} />
                  </>
                ) : (
                  <p className="text-b3 text-neutral-700">Belum ada tim untuk kompetisi ini.</p>
                )}
              </section>

              <section className="flex min-w-0 flex-col gap-4">
                <div className="flex flex-col gap-1">
                  <h2 className="text-h5 text-secondary-1000 md:text-h4">Persyaratan & Submission Lomba</h2>
                  {team.data?.status === 'finalis' || team.data?.qualificationStatus === 'passed' ? (
                    <p className="text-b3 font-semibold text-success-1000">
                      Selamat! Tim Anda lolos sebagai finalis. Silakan lengkapi submission karya final di bawah ini.
                    </p>
                  ) : team.data?.status === 'peserta' || team.data?.status === 'verified' ? (
                    <p className="text-b4 text-neutral-800">
                      Berkas pendaftaran telah diverifikasi. Tim Anda resmi terdaftar sebagai peserta.
                    </p>
                  ) : (
                    <p className="text-b4 text-neutral-600">
                      Status tim saat ini adalah pendaftar. Panitia sedang memeriksa berkas persyaratan pendaftaran satu per satu.
                    </p>
                  )}
                </div>
                {requirements.isPending ? (
                  <p role="status">Memuat persyaratan...</p>
                ) : requirements.data?.length ? (
                  <Accordion.Root type="multiple" className="flex flex-col gap-4">
                    {requirements.data.map((item) => (
                      <RequirementCard key={item.requirementId} competitionId={data.id} item={item} />
                    ))}
                  </Accordion.Root>
                ) : (
                  <p className="text-b3 text-neutral-700">Belum ada persyaratan.</p>
                )}
              </section>
            </div>

            <aside>
              <section className="rounded-xl bg-neutral-100 p-6 shadow-sm md:rounded-[36px]">
                <h2 className="mb-4 text-h5 text-secondary-1000">Timeline</h2>
                <ol className="flex flex-col gap-3 text-b3 text-neutral-700">
                  {data.timeline.map((item, index) => (
                    <li key={index}>
                      <strong>{formatTimelineDate(item.date)}</strong> — {item.label}
                    </li>
                  ))}
                </ol>
              </section>
            </aside>
          </div>
          <CompetitionDetailContactSection />
        </>
      )}
    </div>
  );
}
