import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { useApp, useProgress, type MissionStatus } from '../state/AppState'
import { navigate } from '../lib/router'
import type { MissionTrack } from '../data/types'
import { MissionItem, MissionSheet } from '../components/missions/MissionParts'
import { SegmentedControl } from '../components/ui/SegmentedControl'
import { PageHeader } from '../components/ui/shared'
import { Button } from '../components/ui/Button'
import { useToast } from '../components/ui/Toast'

/** Un parcours simple : mission 1, mission 2, mission 3… Le détail s’ouvre au clic. */
export default function Missions() {
  const { config, ps, dispatch } = useApp()
  const { current } = useProgress()
  const toast = useToast()
  const [openId, setOpenId] = useState<string | null>(null)
  const tu = config.address === 'tu'

  const list = config.missions.tracks[ps.track].missions
  const openIndex = list.findIndex((m) => m.id === openId)
  const open = openIndex >= 0 ? list[openIndex] : null

  const setStatus = (id: string, status: MissionStatus, total: number) => {
    const wasDone = ps.missions[id]?.status === 'done'
    dispatch({ type: 'mission', id, status, total })
    if (status === 'done' && !wasDone && current.done + 1 === current.total) {
      toast({ tone: 'success', title: tu ? 'Tout est fait' : 'Tout est fait', text: config.missions.doneAll })
    }
  }

  const nextAfter = (i: number) => [...list.slice(i + 1), ...list.slice(0, i)].find((m) => ps.missions[m.id]?.status !== 'done')

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader eyebrow={`${current.done} sur ${current.total}`} title={config.missions.title} intro={config.missions.intro} squiggle />

      <SegmentedControl<MissionTrack>
        label="Situation"
        value={ps.track}
        onChange={(t) => dispatch({ type: 'track', track: t })}
        options={(Object.keys(config.missions.tracks) as MissionTrack[]).map((k) => ({ value: k, label: config.missions.tracks[k].label }))}
        className="mb-10 flex w-full sm:inline-flex sm:w-auto"
      />

      <ol>
        {list.map((m, i) => (
          <MissionItem key={m.id} mission={m} index={i} progress={ps.missions[m.id]} last={i === list.length - 1} primary={list.findIndex((x) => ps.missions[x.id]?.status !== 'done') === i} onOpen={() => setOpenId(m.id)} />
        ))}
      </ol>

      <div className="mt-12 border-t border-line pt-6">
        <Button size="lg" onClick={() => navigate('message')} iconRight={<ArrowRight className="size-5" aria-hidden />}>
          {tu ? 'Préparer mon message' : 'Préparer le message'}
        </Button>
      </div>

      <MissionSheet
        open={!!open}
        onClose={() => setOpenId(null)}
        mission={open}
        index={openIndex}
        total={list.length}
        progress={open ? ps.missions[open.id] : undefined}
        address={config.address}
        onToggleStep={(i) => open && dispatch({ type: 'step', id: open.id, index: i, total: open.steps.length })}
        onGuide={() => {
          setOpenId(null)
          navigate('guides')
        }}
        onSetStatus={(s) => open && setStatus(open.id, s, open.steps.length)}
        onNext={(() => {
          const n = openIndex >= 0 ? nextAfter(openIndex) : undefined
          return n ? () => setOpenId(n.id) : undefined
        })()}
      />
    </div>
  )
}
