import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { kinds, loadPipeline, type Kind, type Step, type Timeline } from '../lib/pipeline'

const stages = ['Fetch', 'Decode', 'Execute', 'Memory', 'Write back']
const step = (kind: Kind, needsPrevious = false): Step => ({ kind, needsPrevious })
const programs = {
  'Straight line': [step('Integer'), step('Float'), step('Integer'), step('Float'), step('Integer'), step('Float'), step('Integer'), step('Float')],
  'Waiting on memory': [step('Load'), step('Integer', true), step('Load'), step('Integer', true), step('Store', true), step('Load'), step('Float', true), step('Store', true)],
  'Lots of branches': [step('Integer'), step('Branch', true), step('Integer'), step('Branch', true), step('Integer'), step('Branch', true), step('Integer'), step('Store')],
} as const
type ProgramName = keyof typeof programs

export function PipelineDemo() {
  const root = useRef<HTMLDivElement>(null)
  const [program, setProgram] = useState<Step[]>([...programs['Waiting on memory']])
  const [picked, setPicked] = useState<ProgramName | null>('Waiting on memory')
  const [width, setWidth] = useState(1)
  const [simulate, setSimulate] = useState<((program: Step[], width: number) => Timeline) | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      watch.disconnect()
      fetch('./wasm/pipeline.wasm')
        .then((response) => response.arrayBuffer())
        .then(loadPipeline)
        .then((run) => setSimulate(() => run))
        .catch(() => setFailed(true))
    }, { rootMargin: '400px' })
    watch.observe(root.current!)
    return () => watch.disconnect()
  }, [])

  const result = simulate?.(program, width)
  const edit = (index: number, change: Partial<Step>) => {
    setPicked(null)
    setProgram(program.map((item, i) => (i === index ? { ...item, ...change } : item)))
  }

  return (
    <div className="pipeline" ref={root}>
      <div className="choices" role="group" aria-label="Example program">
        {(Object.keys(programs) as ProgramName[]).map((name) => (
          <button key={name} type="button" aria-pressed={name === picked} onClick={() => { setPicked(name); setProgram([...programs[name]]) }}>{name}</button>
        ))}
      </div>
      <div className="choices" role="group" aria-label="Instructions each stage can take per cycle">
        {[1, 2, 4].map((value) => (
          <button key={value} type="button" aria-pressed={value === width} onClick={() => setWidth(value)}>{value === 1 ? '1 at a time' : `${value} wide`}</button>
        ))}
      </div>
      <p className="score" role="status">
        {failed && 'This browser blocked WebAssembly, so the simulator can’t run here.'}
        {result && <><b>{result.cycles} cycles</b> for {program.length} instructions. That’s {(program.length / result.cycles).toFixed(2)} per cycle.</>}
      </p>
      <div className="timeline" tabIndex={0} role="group" aria-label="Program and its timeline">
        {program.map((item, i) => (
          <div className="instruction" key={i}>
            <select aria-label={`Instruction ${i + 1}`} value={item.kind} onChange={(event) => edit(i, { kind: event.target.value as Kind })}>
              {kinds.map((kind) => <option key={kind}>{kind}</option>)}
            </select>
            <label title="Needs the result of the instruction above">
              <input type="checkbox" disabled={i === 0} checked={item.needsPrevious} onChange={(event) => edit(i, { needsPrevious: event.target.checked })} />
              <span>waits for {i || 'none'}</span>
            </label>
            <ol style={{ '--cycles': Math.max(result?.cycles ?? 0, 20) } as CSSProperties} aria-label={`Instruction ${i + 1} stages`}>
              {result?.rows[i].map((span) => (
                <li key={`${span.stage}-${span.from}`} data-stage={span.stage} style={{ gridColumn: `${span.from + 1} / ${span.to + 2}` }}>
                  <span>{stages[span.stage - 1]}{span.to > span.from ? `, ${span.to - span.from + 1} cycles` : ''}</span>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
      <p className="drain">The count includes one last cycle that empties the pipeline.</p>
      <ul className="legend">{stages.map((name, i) => <li key={name} data-stage={i + 1}>{name}</li>)}</ul>
    </div>
  )
}
