import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PRIVACY_HISTORY_NOTE, PRIVACY_STATEMENT, choiceLabel, providerById } from '../data/providers.ts'
import type { TranslationRequest } from '../data/providers.ts'
import { useDemo } from '../state/DemoStore.tsx'
import { Button } from '../components/ui/Button.tsx'
import { Modal } from '../components/ui/Modal.tsx'
import { PageHeader } from '../components/ui/PageHeader.tsx'
import { SectionCard } from '../components/ui/SectionCard.tsx'
import { StatusBadge } from '../components/ui/StatusBadge.tsx'
import { TableWrap, Td, Th, THead, Tr } from '../components/ui/Table.tsx'

export function RequestHistoryPage() {
  const { translationRequests } = useDemo()
  const [openId, setOpenId] = useState<string | null>(null)
  const selected = translationRequests.find((request) => request.id === openId) ?? null

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Operations"
        title="Translation request history"
        description="Sample requests from this browser session. Audio is not saved, and the text below is not a stored transcript."
        actions={
          <Link to="/requests/new" className="text-sm font-medium text-brand hover:underline">
            New request
          </Link>
        }
      />

      <div className="rounded-2xl border border-line bg-white px-4 py-3">
        <p className="text-sm leading-6 text-ink">{PRIVACY_STATEMENT}</p>
        <p className="mt-2 text-xs leading-5 text-muted">{PRIVACY_HISTORY_NOTE}</p>
      </div>

      <SectionCard title="Requests" description={`${translationRequests.length} sample rows`} bodyClassName="p-0">
        <TableWrap>
          <THead>
            <tr>
              <Th>Request ID</Th>
              <Th>Audio filename</Th>
              <Th>Selected provider</Th>
              <Th>Actual provider used</Th>
              <Th>Source language</Th>
              <Th>Target language</Th>
              <Th>Status</Th>
              <Th>Processing time</Th>
              <Th>Request date</Th>
              <Th> </Th>
            </tr>
          </THead>
          <tbody>
            {translationRequests.map((request) => (
              <Tr key={request.id}>
                <Td className="font-mono text-[13px]">{request.id}</Td>
                <Td className="max-w-[180px] truncate">{request.audioName}</Td>
                <Td>{choiceLabel(request.selectedProvider)}</Td>
                <Td>{request.actualProvider ? providerById(request.actualProvider).name : 'None'}</Td>
                <Td>{request.sourceLanguage}</Td>
                <Td>{request.targetLanguage}</Td>
                <Td>
                  <div className="flex flex-col items-start gap-1">
                    <StatusBadge status={request.status} />
                    {request.actualProvider && (request.status === 'Processing' || request.status === 'Pending') && (
                      <span className="text-[11px] text-muted">
                        {providerById(request.actualProvider).name}
                      </span>
                    )}
                  </div>
                </Td>
                <Td className="tabular-nums">{request.processingTime}</Td>
                <Td className="whitespace-nowrap">{request.requestedAt}</Td>
                <Td>
                  <Button size="sm" variant="secondary" onClick={() => setOpenId(request.id)}>
                    View
                  </Button>
                </Td>
              </Tr>
            ))}
          </tbody>
        </TableWrap>
      </SectionCard>

      <Modal
        open={selected != null}
        title={selected ? selected.id : 'Request'}
        description="Sample result for this session. It expires with the page."
        onClose={() => setOpenId(null)}
        footer={
          <Button variant="secondary" onClick={() => setOpenId(null)}>
            Close
          </Button>
        }
      >
        {selected && <RequestDetail request={selected} />}
      </Modal>
    </div>
  )
}

function RequestDetail({ request }: { request: TranslationRequest }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge status={request.status} />
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
          Temporary processing
        </span>
        <StatusBadge status="Demo" />
      </div>
      <dl className="grid grid-cols-2 gap-3 text-sm">
        <Field label="Audio filename" value={request.audioName} />
        <Field label="Request date" value={request.requestedAt} />
        <Field label="Selected provider" value={choiceLabel(request.selectedProvider)} />
        <Field label="Actual provider used" value={request.actualProvider ? providerById(request.actualProvider).name : 'None'} />
        <Field label="Source language" value={request.sourceLanguage} />
        <Field label="Target language" value={request.targetLanguage} />
        <Field label="Processing time" value={request.processingTime} />
        <Field
          label="Processing with"
          value={
            request.actualProvider && (request.status === 'Processing' || request.status === 'Pending')
              ? providerById(request.actualProvider).name
              : request.actualProvider
                ? providerById(request.actualProvider).name
                : 'No provider'
          }
        />
      </dl>
      {request.error && (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-3 text-sm leading-6 text-rose-800">{request.error}</p>
      )}
      {request.transcript && (
        <article>
          <h3 className="text-[11px] font-semibold tracking-wide text-muted uppercase">Transcription · sample</h3>
          <p lang={request.sourceCode} dir={request.sourceCode === 'ar' ? 'rtl' : 'ltr'} className="mt-2 text-sm leading-6 text-ink">
            {request.transcript}
          </p>
        </article>
      )}
      {request.translation && (
        <article>
          <h3 className="text-[11px] font-semibold tracking-wide text-muted uppercase">Translation · sample</h3>
          <p lang={request.targetCode} dir={request.targetCode === 'ar' ? 'rtl' : 'ltr'} className="mt-2 text-sm leading-6 text-ink">
            {request.translation}
          </p>
        </article>
      )}
      {!request.transcript && !request.error && (
        <p className="text-sm text-muted">No sample text yet. This row is still {request.status.toLowerCase()}.</p>
      )}
      <p className="text-xs leading-5 text-muted">{PRIVACY_HISTORY_NOTE}</p>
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
