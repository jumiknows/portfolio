/* Runs the C++ simulator from github.com/jumiknows/Processor-Pipeline-Simulator as
   WebAssembly. The build command and the small bridge are in wasm/pipeline. */

export const kinds = ['Integer', 'Float', 'Branch', 'Load', 'Store'] as const
export type Kind = (typeof kinds)[number]
export interface Step { kind: Kind; needsPrevious: boolean }

export interface Timeline { cycles: number; rows: { stage: number; from: number; to: number }[][] }

interface Exports {
  memory: WebAssembly.Memory
  _initialize(): void
  input_buffer(): number
  cell_buffer(): number
  simulate(count: number, width: number): number
}

const rowLength = 512

/* Nothing here touches files or a clock, so every system call can report "not supported". */
const system = new Proxy({}, { get: () => () => 52, has: () => true })

export async function loadPipeline(bytes: BufferSource): Promise<(program: Step[], width: number) => Timeline> {
  const module = await WebAssembly.compile(bytes)
  const imports: WebAssembly.Imports = {}
  for (const { module: from } of WebAssembly.Module.imports(module)) imports[from] = system as WebAssembly.ModuleImports
  const instance = await WebAssembly.instantiate(module, imports)
  const simulator = instance.exports as unknown as Exports
  simulator._initialize()

  return (program, width) => {
    // Same trace format as the command line tool: address, type, addresses it depends on
    const trace = program.map((step, i) => [(i + 1).toString(16), kinds.indexOf(step.kind) + 1, ...(step.needsPrevious && i ? [i.toString(16)] : [])].join(',')).join('\n') + '\n\0'
    new Uint8Array(simulator.memory.buffer).set(new TextEncoder().encode(trace), simulator.input_buffer())
    const cycles = simulator.simulate(program.length, width)
    const cells = new Uint8Array(simulator.memory.buffer, simulator.cell_buffer(), program.length * rowLength)
    const rows = program.map((_, i) => {
      const spans: { stage: number; from: number; to: number }[] = []
      for (let cycle = 0; cycle < cycles; cycle += 1) {
        const stage = cells[i * rowLength + cycle]
        if (!stage) continue
        const last = spans.at(-1)
        if (last?.stage === stage) last.to = cycle
        else spans.push({ stage, from: cycle, to: cycle })
      }
      return spans
    })
    return { cycles, rows }
  }
}
