import { useMemo, useState } from 'react'
import { Ban, Eye, Inbox, RotateCcw } from 'lucide-react'
import type { JobStatus, QueueJob } from '../data/sampleData.ts'
import { useDemo } from '../state/DemoStore.tsx'
import { useToast } from '../components/ui/Toast.tsx'
import { Button, IconButton } from '../components/ui/Button.tsx'
import { EmptyState } from '../components/ui/EmptyState.tsx'
import { Modal } from '../components/ui/Modal.tsx'
import { PageHeader } from '../components/ui/PageHeader.tsx'
import { SearchField } from '../components/ui/SearchField.tsx'
import { SectionCard } from '../components/ui/SectionCard.tsx'
import { StatusBadge } from '../components/ui/StatusBadge.tsx'
import { TableWrap, Td, Th, THead, Tr } from '../components/ui/Table.tsx'
import { Tabs } from '../components/ui/Tabs.tsx'

type Filter = 'All' | JobStatus

const FILTERS: Filter[] = ['All', 'Waiting', 'Processing', 'Completed', 'Failed']

export function QueuePage() {
  const { jobs, retryJob, cancelJob } = useDemo()
  const toast = useToast()
  const [filter, setFilter] = useState<Filter>('All')
  const [query, setQuery] = useState('')
  const [viewId, setViewId] = useState<string | null>(null)

  const counts = {
    All: jobs.length,
    Waiting: jobs.filter((job) => job.status === 'Waiting').length,
    Processing: jobs.filter((job) => job.status === 'Processing').length,
    Completed: jobs.filter((job) => job.status === 'Completed').length,
    Failed: jobs.filter((job) => job.status === 'Failed').length,
  }

  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return jobs.filter((job) => {
      if (filter !== 'All' && job.status !== filter) return false
      if (!needle) return true
      const haystack = `${job.id} ${job.audioName} ${job.sourceLanguage} ${job.targetLanguage} ${job.model}`.toLowerCase()
      return haystack.includes(needle)
    })
  }, [filter, jobs, query])

  const viewed = jobs.find((job) => job.id === viewId) ?? null

  function onRetry(job: QueueJob) {
    const result = retryJob(job.id)
    if (result === 'not-failed') {
      toast.info('Retry is for failed jobs', `${job.id} is ${job.status.toLowerCase()}.`)
      return
    }
    toast.success('Job requeued', `${job.id} is waiting again in this sample queue.`)
  }

  function onCancel(job: QueueJob) {
    const result = cancelJob(job.id)
    if (result === 'not-active') {
      toast.info('Nothing to cancel', `${job.id} is already ${job.status.toLowerCase()}.`)
      return
    }
    toast.info('Job cancelled', `${job.id} is marked failed in the sample queue. No audio was stored.`)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Operations"
        title="Processing queue"
        description="A fixed set of sample jobs. View, retry, and cancel update this table only. There is no transcript history behind these rows."
      />

      <SectionCard title="Jobs" description={`Showing ${rows.length} of ${jobs.length}`} bodyClassName="p-0">
        <div className="flex flex-col gap-3 border-b border-line p-4 lg:flex-row lg:items-center lg:justify-between">
          <Tabs
            label="Filter by status"
            value={filter}
            onChange={(id) => setFilter(id as Filter)}
            tabs={FILTERS.map((id) => ({ id, label: id, count: counts[id] }))}
          />
          <div className="w-full lg:max-w-xs">
            <SearchField value={query} onChange={setQuery} placeholder="Search id, file, or language" />
          </div>
        </div>
        {rows.length === 0 ? (
          <EmptyState
            icon={<Inbox className="size-5" />}
            title="No jobs in this view"
            body="Clear the search or pick another status. The sample queue is still there."
          />
        ) : (
          <TableWrap>
            <THead>
              <tr>
                <Th>Request ID</Th>
                <Th>Audio name</Th>
                <Th>Source language</Th>
                <Th>Target language</Th>
                <Th>Model</Th>
                <Th>Processing status</Th>
                <Th>Duration</Th>
                <Th>Actions</Th>
              </tr>
            </THead>
            <tbody>
              {rows.map((job) => (
                <Tr key={job.id}>
                  <Td className="font-mono text-[13px]">{job.id}</Td>
                  <Td className="max-w-[220px] truncate">{job.audioName}</Td>
                  <Td>{job.sourceLanguage}</Td>
                  <Td>{job.targetLanguage}</Td>
                  <Td className="font-mono text-[13px]">{job.model}</Td>
                  <Td>
                    <StatusBadge status={job.status} />
                  </Td>
                  <Td className="tabular-nums">{job.duration}</Td>
                  <Td>
                    <div className="flex items-center gap-1">
                      <IconButton label={`View ${job.id}`} onClick={() => setViewId(job.id)}>
                        <Eye className="size-4" />
                      </IconButton>
                      <IconButton label={`Retry ${job.id}`} disabled={job.status !== 'Failed'} onClick={() => onRetry(job)}>
                        <RotateCcw className="size-4" />
                      </IconButton>
                      <IconButton
                        label={`Cancel ${job.id}`}
                        disabled={job.status !== 'Waiting' && job.status !== 'Processing'}
                        onClick={() => onCancel(job)}
                      >
                        <Ban className="size-4" />
                      </IconButton>
                    </div>
                  </Td>
                </Tr>
              ))}
            </tbody>
          </TableWrap>
        )}
      </SectionCard>

      <Modal
        open={viewed != null}
        title={viewed?.id ?? 'Job'}
        description="Sample queue entry. No audio is stored."
        onClose={() => setViewId(null)}
        footer={
          viewed && (
            <>
              <Button variant="secondary" onClick={() => setViewId(null)}>
                Close
              </Button>
              <Button variant="secondary" disabled={viewed.status !== 'Failed'} onClick={() => onRetry(viewed)}>
                Retry
              </Button>
              <Button
                variant="danger"
                disabled={viewed.status !== 'Waiting' && viewed.status !== 'Processing'}
                onClick={() => onCancel(viewed)}
              >
                Cancel
              </Button>
            </>
          )
        }
      >
        {viewed && (
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <Field label="Audio name" value={viewed.audioName} />
            <Field label="Size" value={viewed.size} />
            <Field label="Source language" value={viewed.sourceLanguage} />
            <Field label="Target language" value={viewed.targetLanguage} />
            <Field label="Model" value={viewed.model} />
            <Field label="Submitted" value={viewed.submitted} />
            <Field label="Duration" value={viewed.duration} />
            <div>
              <dt className="text-[11px] font-semibold tracking-wide text-muted uppercase">Status</dt>
              <dd className="mt-1">
                <StatusBadge status={viewed.status} />
              </dd>
            </div>
            <div className="col-span-2 rounded-xl bg-canvas px-3 py-3">
              <dt className="text-[11px] font-semibold tracking-wide text-muted uppercase">Note</dt>
              <dd className="mt-1 leading-6 text-ink">{viewed.note}</dd>
            </div>
          </dl>
        )}
      </Modal>
    </div>
  )
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[11px] font-semibold tracking-wide text-muted uppercase">{label}</dt>
      <dd className="mt-1 text-ink">{value}</dd>
    </div>
  )
}
