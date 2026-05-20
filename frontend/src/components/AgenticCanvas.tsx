import React, { forwardRef, useImperativeHandle, useState } from 'react'
import {
  ReactFlow,
  Background,
  Controls,
  Handle,
  Position,
  MarkerType,
  ConnectionMode,
  BaseEdge,
  EdgeLabelRenderer,
  getSmoothStepPath,
  type Node,
  type Edge,
  type NodeTypes,
  type NodeProps,
  type EdgeProps,
  type EdgeTypes,
  type ReactFlowInstance,
} from '@xyflow/react'
import type { AgenticNode, NodeCategory } from '../data/agenticLevels'

// ─── Props ──────────────────────────────────────────────────────────────────

interface Props {
  currentLevel: number
  placed: Record<string, AgenticNode>
  selected: AgenticNode | null
  wrongSlot: string | null
  onSlotTap: (slotId: string) => void
  readOnly?: boolean
}

// ─── Category colors ─────────────────────────────────────────────────────────

const CAT: Record<NodeCategory, { bg: string; border: string; text: string }> = {
  reasoning: { bg: '#1E1C3A', border: 'border-[#AFA9EC]', text: 'text-[#C4BFEE]' },
  tool:      { bg: '#122A1E', border: 'border-[#5DCAA5]', text: 'text-[#5DCAA5]' },
  memory:    { bg: '#2A1F0A', border: 'border-[#EF9F27]', text: 'text-[#EF9F27]' },
  io:        { bg: '#1C1C1C', border: 'border-[#B4B2A9]', text: 'text-[#B4B2A9]' },
  adapter:   { bg: '#2A1612', border: 'border-[#F0997B]', text: 'text-[#F0997B]' },
}

// ─── Node data interfaces ─────────────────────────────────────────────────────

interface AgenticRFNodeData {
  label: string
  category: NodeCategory
  locked?: boolean
  isDiamond?: boolean
  slotId?: string
  hint?: string
  hasSelected?: boolean
  isWrong?: boolean
  [key: string]: unknown
}

// ─── AgenticNodeComp ─────────────────────────────────────────────────────────

function AgenticNodeComp({ data }: NodeProps) {
  const d = data as AgenticRFNodeData
  const cat = CAT[d.category]
  const label = d.isDiamond ? `◆ ${d.label}` : d.label

  return (
    <div
      className={`border-2 ${cat.border} rounded-xl px-4 py-3 min-w-[130px] text-center select-none shadow-lg ${
        d.locked ? 'opacity-60 pointer-events-none' : ''
      }`}
      style={{ background: cat.bg }}
    >
      <Handle id="top-t"          type="target" position={Position.Top}    style={{ opacity: 0, pointerEvents: 'none' }} />
      <Handle id="top-left-t"    type="target" position={Position.Top}    style={{ opacity: 0, pointerEvents: 'none', left: '25%' }} />
      <Handle id="top-right-t"   type="target" position={Position.Top}    style={{ opacity: 0, pointerEvents: 'none', left: '75%' }} />
      <Handle id="left-t"        type="target" position={Position.Left}   style={{ opacity: 0, pointerEvents: 'none' }} />
      <Handle id="right-t"       type="target" position={Position.Right}  style={{ opacity: 0, pointerEvents: 'none' }} />
      <Handle id="bottom-t"      type="target" position={Position.Bottom} style={{ opacity: 0, pointerEvents: 'none' }} />
      <Handle id="bottom-left-t" type="target" position={Position.Bottom} style={{ opacity: 0, pointerEvents: 'none', left: '25%' }} />
      <Handle id="bottom-right-t" type="target" position={Position.Bottom} style={{ opacity: 0, pointerEvents: 'none', left: '75%' }} />
      <Handle id="top-s"          type="source" position={Position.Top}    style={{ opacity: 0, pointerEvents: 'none' }} />
      <Handle id="top-left-s"    type="source" position={Position.Top}    style={{ opacity: 0, pointerEvents: 'none', left: '25%' }} />
      <Handle id="top-right-s"   type="source" position={Position.Top}    style={{ opacity: 0, pointerEvents: 'none', left: '75%' }} />
      <Handle id="left-s"        type="source" position={Position.Left}   style={{ opacity: 0, pointerEvents: 'none' }} />
      <Handle id="right-s"       type="source" position={Position.Right}  style={{ opacity: 0, pointerEvents: 'none' }} />
      <Handle id="bottom-s"      type="source" position={Position.Bottom} style={{ opacity: 0, pointerEvents: 'none' }} />
      <Handle id="bottom-left-s" type="source" position={Position.Bottom} style={{ opacity: 0, pointerEvents: 'none', left: '25%' }} />
      <Handle id="bottom-right-s" type="source" position={Position.Bottom} style={{ opacity: 0, pointerEvents: 'none', left: '75%' }} />
      <div className={`text-sm font-semibold ${cat.text} leading-tight`}>{label}</div>
    </div>
  )
}

// ─── SlotNodeComp ────────────────────────────────────────────────────────────

function SlotNodeComp({ data }: NodeProps) {
  const d = data as AgenticRFNodeData

  const borderClass = d.isWrong
    ? 'border-red-600'
    : d.hasSelected
    ? 'border-purple-600 hover:border-purple-400'
    : 'border-purple-600'

  const bgClass = d.isWrong
    ? 'bg-red-950/30'
    : d.hasSelected
    ? 'hover:bg-purple-950/30 bg-[#120d1e]'
    : 'bg-[#120d1e]'

  const pulseClass = !d.hasSelected && !d.isWrong ? 'animate-pulse' : ''
  const cursorClass = d.hasSelected ? 'cursor-pointer' : 'cursor-default'

  return (
    <div
      className={`border-dashed border-2 ${borderClass} ${bgClass} ${pulseClass} ${cursorClass} rounded-xl px-4 py-3 min-w-[130px] text-center select-none`}
    >
      <Handle id="top-t"          type="target" position={Position.Top}    style={{ opacity: 0, pointerEvents: 'none' }} />
      <Handle id="top-left-t"    type="target" position={Position.Top}    style={{ opacity: 0, pointerEvents: 'none', left: '25%' }} />
      <Handle id="top-right-t"   type="target" position={Position.Top}    style={{ opacity: 0, pointerEvents: 'none', left: '75%' }} />
      <Handle id="left-t"        type="target" position={Position.Left}   style={{ opacity: 0, pointerEvents: 'none' }} />
      <Handle id="right-t"       type="target" position={Position.Right}  style={{ opacity: 0, pointerEvents: 'none' }} />
      <Handle id="bottom-t"      type="target" position={Position.Bottom} style={{ opacity: 0, pointerEvents: 'none' }} />
      <Handle id="bottom-left-t" type="target" position={Position.Bottom} style={{ opacity: 0, pointerEvents: 'none', left: '25%' }} />
      <Handle id="bottom-right-t" type="target" position={Position.Bottom} style={{ opacity: 0, pointerEvents: 'none', left: '75%' }} />
      <Handle id="top-s"          type="source" position={Position.Top}    style={{ opacity: 0, pointerEvents: 'none' }} />
      <Handle id="top-left-s"    type="source" position={Position.Top}    style={{ opacity: 0, pointerEvents: 'none', left: '25%' }} />
      <Handle id="top-right-s"   type="source" position={Position.Top}    style={{ opacity: 0, pointerEvents: 'none', left: '75%' }} />
      <Handle id="left-s"        type="source" position={Position.Left}   style={{ opacity: 0, pointerEvents: 'none' }} />
      <Handle id="right-s"       type="source" position={Position.Right}  style={{ opacity: 0, pointerEvents: 'none' }} />
      <Handle id="bottom-s"      type="source" position={Position.Bottom} style={{ opacity: 0, pointerEvents: 'none' }} />
      <Handle id="bottom-left-s" type="source" position={Position.Bottom} style={{ opacity: 0, pointerEvents: 'none', left: '25%' }} />
      <Handle id="bottom-right-s" type="source" position={Position.Bottom} style={{ opacity: 0, pointerEvents: 'none', left: '75%' }} />
      <div className="text-xs text-purple-400">+ place here</div>
      <div className="text-[10px] text-gray-600">({d.hint})</div>
    </div>
  )
}

// ─── Node type registry ───────────────────────────────────────────────────────

const nodeTypes: NodeTypes = {
  agenticNode: AgenticNodeComp,
  slotNode: SlotNodeComp,
}

// ─── Custom edges ─────────────────────────────────────────────────────────────

// Smoothstep path with the label pinned near the source handle instead of the midpoint
function SourceLabelEdge({ sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, markerEnd, style, label }: EdgeProps) {
  const [path] = getSmoothStepPath({ sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition })
  let labelX = sourceX
  let labelY = sourceY
  if (sourcePosition === Position.Right)       { labelX = sourceX + 8;  labelY = sourceY - 14 }
  else if (sourcePosition === Position.Left)   { labelX = sourceX - 8;  labelY = sourceY - 14 }
  else if (sourcePosition === Position.Bottom) { labelX = sourceX + 10; labelY = sourceY + 10 }
  else if (sourcePosition === Position.Top)    { labelX = sourceX + 10; labelY = sourceY - 10 }
  return (
    <>
      <BaseEdge path={path} markerEnd={markerEnd} style={style} />
      {label && (
        <EdgeLabelRenderer>
          <div
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
              fontSize: 10,
              color: '#777',
              background: '#111827',
              padding: '2px 4px',
              borderRadius: 3,
              pointerEvents: 'none',
            }}
            className="nodrag nopan"
          >
            {String(label)}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  )
}

// Explicit orthogonal path: down → left past search-tools → up → right into target
function RetryEdge({ sourceX, sourceY, targetX, targetY, markerEnd }: EdgeProps) {
  const bottomY = sourceY + 60
  const leftX   = -110
  const d = `M ${sourceX},${sourceY} L ${sourceX},${bottomY} L ${leftX},${bottomY} L ${leftX},${targetY} L ${targetX},${targetY}`
  const labelX = sourceX + 15
  const labelY = sourceY + 15
  return (
    <>
      <BaseEdge path={d} markerEnd={markerEnd} style={{ stroke: '#555', strokeWidth: 1.5 }} />
      <EdgeLabelRenderer>
        <div
          style={{
            position: 'absolute',
            transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            fontSize: 10,
            color: '#666',
            background: '#111827',
            padding: '2px 4px',
            borderRadius: 3,
            pointerEvents: 'none',
          }}
          className="nodrag nopan"
        >
          NO → retry
        </div>
      </EdgeLabelRenderer>
    </>
  )
}

const edgeTypes: EdgeTypes = {
  sourceLabelEdge: SourceLabelEdge,
  retryEdge: RetryEdge,
}

// ─── Positions ───────────────────────────────────────────────────────────────

type PosMap = Record<string, { x: number; y: number }>

const POS_L1: PosMap = {
  'user-query': { x: 20,  y: 80 },
  'slot-1':     { x: 240, y: 80 },
  'response':   { x: 460, y: 80 },
}

const POS_L2: PosMap = {
  'user-query': { x: 20,  y: 20  },
  'slot-2a':    { x: 220, y: 20  },
  'gen-resp':   { x: 450, y: 20  },
  'response':   { x: 680, y: 20  },
  'slot-2b':    { x: 220, y: -140 },
}

const POS_L3: PosMap = {
  ...POS_L2,
  'add-info':      { x: 220, y: 180 },
  'slot-3c':       { x: 220, y: 330 },
  'for-each':      { x: 220, y: 470 },
  'search-tools':  { x: -80, y: 600 },
  'query-routing': { x: 220, y: 600 },
}

const POS_L4: PosMap = {
  ...POS_L3,
  'slot-4e':    { x: 450, y: 600 },
}

// ─── buildNodes ──────────────────────────────────────────────────────────────

function makeAgenticNode(
  id: string,
  pos: { x: number; y: number },
  label: string,
  category: NodeCategory,
  opts: Partial<AgenticRFNodeData> = {}
): Node {
  return {
    id,
    type: 'agenticNode',
    position: pos,
    data: { label, category, ...opts } as AgenticRFNodeData,
  }
}

function makeSlotNode(
  id: string,
  pos: { x: number; y: number },
  hint: string,
  extraData: Partial<AgenticRFNodeData> = {}
): Node {
  return {
    id,
    type: 'slotNode',
    position: pos,
    data: { label: '', category: 'reasoning' as NodeCategory, hint, slotId: id, ...extraData } as AgenticRFNodeData,
  }
}

function placedOrSlot(
  id: string,
  pos: { x: number; y: number },
  hint: string,
  placed: Record<string, AgenticNode>,
  wrongSlot: string | null,
  hasSelected: boolean
): Node {
  const p = placed[id]
  if (p) {
    return makeAgenticNode(id, pos, p.label, p.category, { isDiamond: p.isDiamond })
  }
  return makeSlotNode(id, pos, hint, {
    isWrong: wrongSlot === id,
    hasSelected,
    slotId: id,
  })
}

function buildNodes(
  currentLevel: number,
  placed: Record<string, AgenticNode>,
  wrongSlot: string | null,
  hasSelected: boolean,
  readOnly?: boolean
): Node[] {
  const nodes: Node[] = []

  // ── Level 1 ──
  if (currentLevel === 0) {
    const p = POS_L1
    nodes.push(makeAgenticNode('user-query', p['user-query'], 'user query', 'io', { locked: true }))
    nodes.push(
      readOnly
        ? makeAgenticNode('slot-1', p['slot-1'], 'generate response', 'tool', { locked: true })
        : placedOrSlot('slot-1', p['slot-1'], 'generation step', placed, wrongSlot, hasSelected)
    )
    nodes.push(makeAgenticNode('response', p['response'], 'response', 'io', { locked: true }))
    return nodes
  }

  // ── Level 2+ ──
  const pos = currentLevel >= 3 ? POS_L4 : currentLevel >= 2 ? POS_L3 : POS_L2

  nodes.push(makeAgenticNode('user-query', pos['user-query'], 'user query', 'io', { locked: true }))

  // slot-2a
  if (currentLevel === 1) {
    nodes.push(
      readOnly
        ? makeAgenticNode('slot-2a', pos['slot-2a'], 'answered before?', 'reasoning', { locked: true, isDiamond: true })
        : placedOrSlot('slot-2a', pos['slot-2a'], 'decision gate', placed, wrongSlot, hasSelected)
    )
  } else {
    nodes.push(makeAgenticNode('slot-2a', pos['slot-2a'], 'answered before?', 'reasoning', { locked: true, isDiamond: true }))
  }

  // gen-resp — always present from level 2+
  nodes.push(makeAgenticNode('gen-resp', pos['gen-resp'], 'generate response', 'tool', { locked: currentLevel > 1 }))

  nodes.push(makeAgenticNode('response', pos['response'], 'response', 'io', { locked: true }))

  // slot-2b
  if (currentLevel === 1) {
    nodes.push(
      readOnly
        ? makeAgenticNode('slot-2b', pos['slot-2b'], 'memory', 'memory', { locked: true })
        : placedOrSlot('slot-2b', pos['slot-2b'], 'memory store', placed, wrongSlot, hasSelected)
    )
  } else {
    nodes.push(makeAgenticNode('slot-2b', pos['slot-2b'], 'memory', 'memory', { locked: true }))
  }

  // ── Level 3+ ──
  if (currentLevel >= 2) {
    nodes.push(makeAgenticNode('add-info', pos['add-info'], 'additional info needed?', 'reasoning', { locked: true, isDiamond: true }))

    // slot-3c
    if (currentLevel === 2) {
      nodes.push(
        readOnly
          ? makeAgenticNode('slot-3c', pos['slot-3c'], 'decompose query into sub-queries', 'tool', { locked: true })
          : placedOrSlot('slot-3c', pos['slot-3c'], 'query decomposition', placed, wrongSlot, hasSelected)
      )
    } else {
      nodes.push(makeAgenticNode('slot-3c', pos['slot-3c'], 'decompose query into sub-queries', 'tool', { locked: true }))
    }

    nodes.push(makeAgenticNode('for-each',      pos['for-each'],      'for each sub-query',          'reasoning', { locked: true, isDiamond: true }))
    nodes.push(makeAgenticNode('search-tools',  pos['search-tools'],  'search tools',                'tool',      { locked: true }))
    nodes.push(makeAgenticNode('query-routing', pos['query-routing'], 'query routing & processing',  'reasoning', { locked: true }))
  }

  // ── Level 4+ ──
  if (currentLevel >= 3) {
    nodes.push(
      readOnly
        ? makeAgenticNode('slot-4e', pos['slot-4e'], 'retrieved info relevant?', 'reasoning', { locked: true, isDiamond: true })
        : placedOrSlot('slot-4e', pos['slot-4e'], 'relevance gate', placed, wrongSlot, hasSelected)
    )
  }

  return nodes
}

// ─── buildEdges ──────────────────────────────────────────────────────────────

function edgeStyle(color: string, dashed?: boolean) {
  return {
    style: {
      stroke: color,
      strokeWidth: 1.5,
      ...(dashed ? { strokeDasharray: '5 5' } : {}),
    },
    markerEnd: { type: MarkerType.ArrowClosed, color },
    type: 'smoothstep' as const,
    animated: false,
    labelStyle: { fontSize: 10, fill: color, fontFamily: 'system-ui,sans-serif' },
    labelShowBg: true,
    labelBgStyle: { fill: '#111827', fillOpacity: 1 },
    labelBgPadding: [3, 4] as [number, number],
    labelBgBorderRadius: 3,
  }
}

function buildEdges(currentLevel: number, placed: Record<string, AgenticNode>): Edge[] {
  const edges: Edge[] = []

  // ── Level 1 ──
  if (currentLevel === 0) {
    edges.push({ id: 'e-uq-s1', source: 'user-query', target: 'slot-1',   sourceHandle: 'right-s', targetHandle: 'left-t',  ...edgeStyle('#555') })
    edges.push({ id: 'e-s1-r',  source: 'slot-1',     target: 'response', sourceHandle: 'right-s', targetHandle: 'left-t',  ...edgeStyle('#555') })
    return edges
  }

  // ── Level 2+ ──
  edges.push({ id: 'e-uq-2a',       source: 'user-query', target: 'slot-2a',  sourceHandle: 'right-s',  targetHandle: 'left-t',   ...edgeStyle('#555') })
  edges.push({ id: 'e-2a-gr-yes',   source: 'slot-2a',    target: 'gen-resp', sourceHandle: 'right-s',  targetHandle: 'left-t',   label: 'YES', ...edgeStyle('#555'), type: 'sourceLabelEdge' })
  edges.push({ id: 'e-gr-resp',     source: 'gen-resp',   target: 'response', sourceHandle: 'right-s',  targetHandle: 'left-t',   ...edgeStyle('#555') })
  edges.push({ id: 'e-2b-2a-reads', source: 'slot-2b',    target: 'slot-2a',  sourceHandle: 'bottom-s',  targetHandle: 'top-t',     label: 'reads embeddings', markerStart: { type: MarkerType.ArrowClosed, color: '#EF9F27' }, ...edgeStyle('#EF9F27', true) })
  edges.push({ id: 'e-resp-2b-wb',  source: 'response',   target: 'slot-2b',  sourceHandle: 'top-s',    targetHandle: 'right-t',  label: 'write-back', ...edgeStyle('#EF9F27', true) })

  // ── Level 3+ ──
  if (currentLevel >= 2) {
    edges.push({ id: 'e-2a-ai-no',  source: 'slot-2a',  target: 'add-info', sourceHandle: 'bottom-s', targetHandle: 'top-t',    label: 'NO',  ...edgeStyle('#555'), type: 'sourceLabelEdge' })
    edges.push({ id: 'e-ai-3c-yes', source: 'add-info', target: 'slot-3c',  sourceHandle: 'bottom-s', targetHandle: 'top-t',    label: 'YES', ...edgeStyle('#555'), type: 'sourceLabelEdge' })
    edges.push({ id: 'e-ai-gr-no',  source: 'add-info', target: 'gen-resp', sourceHandle: 'right-s',  targetHandle: 'bottom-t', label: 'NO',  ...edgeStyle('#555'), type: 'sourceLabelEdge' })
    edges.push({ id: 'e-3c-fe',  source: 'slot-3c',     target: 'for-each',      sourceHandle: 'bottom-s', targetHandle: 'top-t',   ...edgeStyle('#555') })
    edges.push({ id: 'e-fe-qr', source: 'for-each',    target: 'query-routing', sourceHandle: 'bottom-s', targetHandle: 'top-t',   ...edgeStyle('#555') })
    edges.push({ id: 'e-st-qr', source: 'search-tools', target: 'query-routing', sourceHandle: 'right-s', targetHandle: 'left-t',
      markerStart: { type: MarkerType.ArrowClosed, color: '#5DCAA5' },
      ...edgeStyle('#5DCAA5'),
    })

    if (currentLevel < 3) {
      edges.push({ id: 'e-qr-gr', source: 'query-routing', target: 'gen-resp', sourceHandle: 'right-s', targetHandle: 'bottom-t', ...edgeStyle('#555') })
    }
  }

  // ── Level 4+ ──
  if (currentLevel >= 3) {
    edges.push({ id: 'e-qr-4e',     source: 'query-routing', target: 'slot-4e',  sourceHandle: 'right-s', targetHandle: 'left-t',   ...edgeStyle('#555') })
    edges.push({ id: 'e-4e-gr-yes', source: 'slot-4e',       target: 'gen-resp', sourceHandle: 'top-s',   targetHandle: 'bottom-t', label: 'YES', ...edgeStyle('#555'), type: 'sourceLabelEdge' })
    edges.push({ id: 'e-4e-3c-no', source: 'slot-4e', target: 'slot-3c', sourceHandle: 'bottom-s', targetHandle: 'left-t',
      type: 'retryEdge',
      markerEnd: { type: MarkerType.ArrowClosed, color: '#555' },
    } as Edge)
  }

  return edges
}

// ─── Main export ──────────────────────────────────────────────────────────────

export type AgenticCanvasHandle = { fitView: () => void }

export const AgenticFlowCanvas = forwardRef<AgenticCanvasHandle, Props>(
  function AgenticFlowCanvas({ currentLevel, placed, selected, wrongSlot, onSlotTap, readOnly }, ref) {
    const [rfInstance, setRfInstance] = useState<ReactFlowInstance | null>(null)

    useImperativeHandle(ref, () => ({
      fitView: () => { rfInstance?.fitView() },
    }), [rfInstance])

    const hasSelected = !!selected
    const nodes = buildNodes(currentLevel, placed, wrongSlot, hasSelected, readOnly)
    const edges = buildEdges(currentLevel, placed)

    function handleNodeClick(_: React.MouseEvent, node: Node) {
      if (readOnly) return
      const d = node.data as AgenticRFNodeData
      if (d.slotId) onSlotTap(d.slotId as string)
    }

    return (
      <div className="w-full h-full">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          onNodeClick={handleNodeClick}
          onInit={setRfInstance}
          nodesDraggable={false}
          nodesConnectable={false}
          nodesFocusable={false}
          connectionMode={ConnectionMode.Loose}
          fitView
          className="bg-gray-900"
        >
          <Background color="#374151" gap={24} />
          <Controls className="!bg-gray-800 !border-gray-700 !rounded-lg" />
        </ReactFlow>
      </div>
    )
  }
)

export { AgenticFlowCanvas as AgenticCanvas }
