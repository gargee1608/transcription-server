import { useMemo, useState } from 'react'
import { Languages } from 'lucide-react'
import { useDemo } from '../state/DemoStore.tsx'
import { useToast } from '../components/ui/Toast.tsx'
import { EmptyState } from '../components/ui/EmptyState.tsx'
import { PageHeader } from '../components/ui/PageHeader.tsx'
import { SearchField } from '../components/ui/SearchField.tsx'
import { SectionCard } from '../components/ui/SectionCard.tsx'
import { Select } from '../components/ui/Select.tsx'
import { StatusBadge } from '../components/ui/StatusBadge.tsx'
import { TableWrap, Td, Th, THead, Tr } from '../components/ui/Table.tsx'
import { Toggle } from '../components/ui/Toggle.tsx'

export function LanguagesPage() {
  const { languages, toggleLanguage } = useDemo()
  const toast = useToast()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [availability, setAvailability] = useState('all')

  const enabledCount = languages.filter((language) => language.enabled).length

  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return languages.filter((language) => {
      const haystack = `${language.name} ${language.code}`.toLowerCase()
      if (needle && !haystack.includes(needle)) return false
      if (status === 'enabled' && !language.enabled) return false
      if (status === 'disabled' && language.enabled) return false
      if (availability === 'available' && language.availability !== 'Available') return false
      if (availability === 'limited' && language.availability !== 'Limited') return false
      return true
    })
  }, [availability, languages, query, status])

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Configuration"
        title="Language management"
        description="Sixteen languages ship in the sample catalogue. Search, filters, and switches only affect the dropdowns in this browser session."
      />

      <SectionCard
        title="Catalogue"
        description={`${enabledCount} of ${languages.length} enabled`}
        bodyClassName="p-0"
        action={
          <div className="hidden text-xs text-muted sm:block">Availability is a sample capability, not a live probe.</div>
        }
      >
        <div className="grid gap-3 border-b border-line p-4 md:grid-cols-[minmax(0,1fr)_180px_200px] md:items-end">
          <SearchField id="language-search" label="Search" value={query} onChange={setQuery} placeholder="Search name or code" />
          <Select
            label="Status"
            value={status}
            onChange={setStatus}
            options={[
              { value: 'all', label: 'All statuses' },
              { value: 'enabled', label: 'Enabled' },
              { value: 'disabled', label: 'Disabled' },
            ]}
          />
          <Select
            label="Availability"
            value={availability}
            onChange={setAvailability}
            options={[
              { value: 'all', label: 'All availability' },
              { value: 'available', label: 'Available' },
              { value: 'limited', label: 'Limited' },
            ]}
          />
        </div>
        {rows.length === 0 ? (
          <EmptyState
            icon={<Languages className="size-5" />}
            title="No languages match"
            body="Try another name, code, or filter. The catalogue itself is unchanged."
          />
        ) : (
          <TableWrap>
            <THead>
              <tr>
                <Th>Language name</Th>
                <Th>Language code</Th>
                <Th>Supported model</Th>
                <Th>Availability</Th>
                <Th>Status</Th>
              </tr>
            </THead>
            <tbody>
              {rows.map((language) => (
                <Tr key={language.code}>
                  <Td className="font-medium">{language.name}</Td>
                  <Td className="font-mono text-[13px]">{language.code}</Td>
                  <Td>{language.model}</Td>
                  <Td>
                    <StatusBadge status={language.availability} />
                  </Td>
                  <Td>
                    <div className="flex items-center gap-3">
                      <StatusBadge status={language.enabled ? 'Enabled' : 'Disabled'} />
                      <Toggle
                        checked={language.enabled}
                        ariaLabel={`${language.enabled ? 'Disable' : 'Enable'} ${language.name}`}
                        onChange={(enabled) => {
                          toggleLanguage(language.code, enabled)
                          toast.info(
                            enabled ? `${language.name} enabled` : `${language.name} disabled`,
                            'Transcription dropdowns in this session follow this switch.',
                          )
                        }}
                      />
                    </div>
                  </Td>
                </Tr>
              ))}
            </tbody>
          </TableWrap>
        )}
      </SectionCard>
    </div>
  )
}
