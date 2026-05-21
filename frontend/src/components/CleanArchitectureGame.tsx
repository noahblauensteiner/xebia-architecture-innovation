import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import confetti from 'canvas-confetti'
import {
  ReactFlow, Background, Controls, Handle, Position, MarkerType,
  BaseEdge, EdgeLabelRenderer, getSmoothStepPath,
  type Node, type Edge, type NodeTypes, type EdgeTypes, type NodeProps, type EdgeProps, type ReactFlowInstance,
} from '@xyflow/react'
import xebiaPurple from '../xebia_purple.png'

// ─── Types ────────────────────────────────────────────────────────────────────

type Phase = 'quiz' | 'solution' | 'complete'
type CanvasReveal = 'initial' | 'step1' | 'step2' | 'step3'

// ─── Color palette ────────────────────────────────────────────────────────────

const C = {
  service:   { bg: '#1a1535', border: '#7B73D0', color: '#C4BFEE' },
  iface:     { bg: '#0c2018', border: '#3DB889', color: '#5DCAA5' },
  adapter:   { bg: '#281408', border: '#C96A30', color: '#F0997B' },
  external:  { bg: '#2a0e0e', border: '#C44040', color: '#E27070' },
  violation: { bg: '#2a0e10', border: '#E24B4A', color: '#FF6060' },
  unit:      { bg: '#0a1e0a', border: '#4ade80', color: '#86efac' },
}

// ─── Quiz data ────────────────────────────────────────────────────────────────

interface QuizOption { id: string; text: string; correct: boolean }

const L1_QUIZ: QuizOption[] = [
  { id: 'A', text: 'The core knows about the database and directly depends on it', correct: true },
  { id: 'B', text: 'External JPA and DB dependencies leak into our core module', correct: true },
  { id: 'C', text: 'The service cannot be instantiated without a running database', correct: false },
  { id: 'D', text: 'OrderJpaRepository is too large a class to reference directly', correct: false },
]
const L1_CORRECT = new Set(L1_QUIZ.filter(o => o.correct).map(o => o.id))

const L2_QUIZ: QuizOption[] = [
  { id: 'A', text: 'RestController depends directly on OrderService, coupling the HTTP layer to a concrete business logic class', correct: true },
  { id: 'B', text: 'RestController and OrderService are in different Gradle modules, which will cause circular dependency issues at compile time', correct: false },
  { id: 'C', text: 'OrderService depends directly on OrderJpaRepository, meaning business logic is coupled to a JPA implementation detail', correct: true },
  { id: 'D', text: 'OrderJpaRepository should be inside the hexagon since it\'s the only component that knows the full order data structure', correct: false },
]
const L2_CORRECT = new Set(L2_QUIZ.filter(o => o.correct).map(o => o.id))

const L3_QUIZ: QuizOption[] = [
  { id: 'A', text: 'Integration tests must always live in the same module as the code they test — moving them breaks the test classpath', correct: false },
  { id: 'B', text: 'Spring cannot reuse its context across modules — each starts its own, making the test suite slower', correct: true },
  { id: 'C', text: 'Tests are too close to OrderService — unit and integration tests should live in separate top-level projects', correct: false },
  { id: 'D', text: 'order-core and order-in-rest pull in database dependencies just to run tests, polluting modules that should have zero infrastructure knowledge', correct: true },
]
const L3_CORRECT = new Set(L3_QUIZ.filter(o => o.correct).map(o => o.id))

// ─── HexBgNode ────────────────────────────────────────────────────────────────

const HEX_W = 780, HEX_H = 676

function HexBgNode() {
  const W = HEX_W, H = HEX_H
  const pts = `${W * 0.25},0 ${W * 0.75},0 ${W},${H * 0.5} ${W * 0.75},${H} ${W * 0.25},${H} 0,${H * 0.5}`
  return (
    <div style={{ width: W, height: H, pointerEvents: 'none' }}>
      <svg width={W} height={H} style={{ overflow: 'visible' }}>
        <polygon points={pts} fill="rgba(20,18,40,0.6)" />
        <polygon points={pts} fill="none" stroke="#534AB7" strokeWidth="1.5" />
        <text x={W * 0.5} y={22}
          textAnchor="middle" dominantBaseline="middle"
          fill="rgba(255,255,255,0.40)" fontSize="16" fontWeight="700"
          fontFamily="ui-monospace, monospace" letterSpacing="0.12em">order-core</text>
        {(['INBOUND', 'PORTS'] as const).map((t, i) => (
          <text key={t} x={W * 0.13} y={H * 0.24 + i * 20}
            textAnchor="middle" dominantBaseline="middle"
            fill="rgba(255,255,255,0.45)" fontSize="19" fontWeight="700"
            fontFamily="ui-monospace, monospace" letterSpacing="0.08em">{t}</text>
        ))}
        {(['OUTBOUND', 'PORTS'] as const).map((t, i) => (
          <text key={t + 'r'} x={W * 0.87} y={H * 0.24 + i * 20}
            textAnchor="middle" dominantBaseline="middle"
            fill="rgba(255,255,255,0.45)" fontSize="19" fontWeight="700"
            fontFamily="ui-monospace, monospace" letterSpacing="0.08em">{t}</text>
        ))}
      </svg>
    </div>
  )
}

// ─── ModuleBoxNode ────────────────────────────────────────────────────────────

interface ModuleBoxData { label: string; w: number; h: number; [key: string]: unknown }

function ModuleBoxNode({ data }: NodeProps) {
  const d = data as ModuleBoxData
  return (
    <div style={{
      width: d.w, height: d.h,
      border: '1.5px dashed #2a7cc7',
      borderRadius: 10,
      background: 'transparent',
      pointerEvents: 'none',
      position: 'relative',
    }}>
      <div style={{
        position: 'absolute', top: -9, left: 10,
        background: '#111827', color: '#5ba3e8',
        fontSize: 13, fontWeight: 700,
        fontFamily: 'ui-monospace, monospace',
        padding: '1px 6px', letterSpacing: '0.08em',
        textTransform: 'uppercase', whiteSpace: 'nowrap',
      }}>{d.label}</div>
    </div>
  )
}

// ─── ServiceNode ──────────────────────────────────────────────────────────────

interface ServiceData {
  label: string; sub?: string; bg: string; border: string; color: string
  opacity?: number; showBadge?: boolean; dashed?: boolean
  [key: string]: unknown
}

function ServiceNode({ data }: NodeProps) {
  const d = data as ServiceData
  return (
    <div style={{
      background: d.bg,
      border: `1.5px ${d.dashed ? 'dashed' : 'solid'} ${d.border}`,
      color: d.color, borderRadius: 8, padding: '6px 12px',
      fontSize: 16, fontWeight: 600, lineHeight: 1.3,
      whiteSpace: 'nowrap', userSelect: 'none',
      opacity: d.opacity ?? 1, transition: 'opacity 0.4s',
      position: 'relative',
    }}>
      <Handle id="left-t"   type="target" position={Position.Left}   style={{ opacity: 0, pointerEvents: 'none' }} />
      <Handle id="right-t"  type="target" position={Position.Right}  style={{ opacity: 0, pointerEvents: 'none' }} />
      <Handle id="left-s"   type="source" position={Position.Left}   style={{ opacity: 0, pointerEvents: 'none' }} />
      <Handle id="right-s"  type="source" position={Position.Right}  style={{ opacity: 0, pointerEvents: 'none' }} />
      <Handle id="top-s"    type="source" position={Position.Top}    style={{ opacity: 0, pointerEvents: 'none' }} />
      <Handle id="bottom-s" type="source" position={Position.Bottom} style={{ opacity: 0, pointerEvents: 'none' }} />
      <Handle id="top-t"    type="target" position={Position.Top}    style={{ opacity: 0, pointerEvents: 'none' }} />
      <Handle id="bottom-t" type="target" position={Position.Bottom} style={{ opacity: 0, pointerEvents: 'none' }} />
      {d.label}
      {d.sub && <div style={{ fontSize: 13, fontWeight: 400, opacity: 0.65, marginTop: 2 }}>{d.sub}</div>}
      {d.showBadge && (
        <div style={{
          position: 'absolute', top: -6, right: -6,
          background: '#E24B4A', color: '#fff',
          fontSize: 13, fontWeight: 700, width: 15, height: 15,
          borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>!</div>
      )}
    </div>
  )
}

// ─── DBCylinderNode ───────────────────────────────────────────────────────────

interface DBData { label: string; [key: string]: unknown }

function DBCylinderNode({ data }: NodeProps) {
  const d = data as DBData
  const W = 88, H = 56, RY = 11
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, userSelect: 'none' }}>
      <Handle id="left-t"   type="target" position={Position.Left}   style={{ opacity: 0, pointerEvents: 'none', top: '45%' }} />
      <Handle id="right-s"  type="source" position={Position.Right}  style={{ opacity: 0, pointerEvents: 'none', top: '45%' }} />
      <Handle id="top-t"    type="target" position={Position.Top}    style={{ opacity: 0, pointerEvents: 'none' }} />
      <Handle id="bottom-t" type="target" position={Position.Bottom} style={{ opacity: 0, pointerEvents: 'none' }} />
      <svg width={W} height={H} style={{ overflow: 'visible' }}>
        <ellipse cx={W/2} cy={H-RY} rx={W/2-1} ry={RY} fill={C.external.bg} stroke={C.external.border} strokeWidth="1.5" />
        <rect x={1} y={RY} width={W-2} height={H-2*RY} fill={C.external.bg} />
        <line x1={1} y1={RY} x2={1} y2={H-RY} stroke={C.external.border} strokeWidth="1.5" />
        <line x1={W-1} y1={RY} x2={W-1} y2={H-RY} stroke={C.external.border} strokeWidth="1.5" />
        <ellipse cx={W/2} cy={RY} rx={W/2-1} ry={RY} fill="#3d1414" stroke={C.external.border} strokeWidth="1.5" />
        <line x1={W*0.35} y1={RY} x2={W*0.35} y2={RY+7} stroke="#5a1e1e" strokeWidth="1" />
        <line x1={W*0.5}  y1={RY} x2={W*0.5}  y2={RY+9} stroke="#5a1e1e" strokeWidth="1" />
        <line x1={W*0.65} y1={RY} x2={W*0.65} y2={RY+7} stroke="#5a1e1e" strokeWidth="1" />
      </svg>
      <div style={{ color: C.external.color, fontSize: 14, fontWeight: 600, whiteSpace: 'nowrap' }}>{d.label}</div>
    </div>
  )
}

// ─── ReactUINode ──────────────────────────────────────────────────────────────

function ReactUINode() {
  const S = 54
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, userSelect: 'none' }}>
      <Handle id="bottom-s" type="source" position={Position.Bottom} style={{ opacity: 0, pointerEvents: 'none' }} />
      <svg width={S} height={S} viewBox="-12 -10.5 24 21" style={{ overflow: 'visible' }}>
        <circle cx="0" cy="0" r="2.1" fill="#61DAFB" />
        <g stroke="#61DAFB" strokeWidth="1.1" fill="none">
          <ellipse rx="11" ry="4.1" />
          <ellipse rx="11" ry="4.1" transform="rotate(60)" />
          <ellipse rx="11" ry="4.1" transform="rotate(120)" />
        </g>
      </svg>
      <div style={{ color: '#61DAFB', fontSize: 14, fontWeight: 700, letterSpacing: '0.04em', whiteSpace: 'nowrap' }}>React UI</div>
    </div>
  )
}

// ─── Node type registry ───────────────────────────────────────────────────────

const nodeTypes: NodeTypes = {
  hexBg: HexBgNode, moduleBox: ModuleBoxNode,
  service: ServiceNode, dbCylinder: DBCylinderNode, reactUI: ReactUINode,
}

// ─── Edge defaults ────────────────────────────────────────────────────────────

const ED = {
  type: 'smoothstep' as const,
  labelStyle: { fill: 'rgba(255,255,255,0.70)', fontSize: 16 },
  labelBgStyle: { fill: 'rgba(0,0,0,0.75)', rx: 3 },
  labelBgPadding: [3, 5] as [number, number],
}
const ARROW = (color: string) => ({ type: MarkerType.ArrowClosed, color, width: 18, height: 18 } as const)
const GRAY = '#909090'

// ─── Level 1 canvas ───────────────────────────────────────────────────────────

function HexFlowCanvas({ reveal }: { reveal: CanvasReveal }) {
  const [rfi, setRfi] = useState<ReactFlowInstance | null>(null)
  useEffect(() => {
    if (rfi) setTimeout(() => rfi.fitView({ padding: 0.15 }), 50)
  }, [reveal, rfi])

  const nodes = useMemo<Node[]>(() => [
    {
      id: 'hexbg', type: 'hexBg',
      position: { x: -HEX_W / 2, y: -HEX_H / 2 }, data: {},
      draggable: false, selectable: false, focusable: false,
      zIndex: 1, style: { border: 'none', background: 'transparent', padding: 0 },
    },
    {
      id: 'orderService', type: 'service',
      position: { x: -60, y: -22 },
      data: { label: 'OrderService', sub: 'business logic', ...C.service } satisfies ServiceData,
      draggable: false, selectable: false, zIndex: 2,
    },
    ...(reveal === 'initial' ? [{
      id: 'jpaViolation', type: 'service',
      position: { x: 240, y: -18 },
      data: { label: 'OrderJpaRepository', showBadge: true, ...C.violation } satisfies ServiceData,
      draggable: false, selectable: false, zIndex: 2,
    }] : []),
    ...((reveal === 'step1' || reveal === 'step2') ? [{
      id: 'portNode', type: 'service',
      position: { x: 185, y: -22 },
      data: { label: 'OrderPersistencePort', sub: '«interface»', dashed: true, ...C.iface } satisfies ServiceData,
      draggable: false, selectable: false, zIndex: 2,
    }] : []),
    ...(reveal === 'step2' ? [{
      id: 'jpaOutside', type: 'service',
      position: { x: 420, y: -18 },
      data: { label: 'OrderJpaRepository', ...C.adapter } satisfies ServiceData,
      draggable: false, selectable: false, zIndex: 2,
    }] : []),
    ...(reveal !== 'step1' ? [{
      id: 'orderDb', type: 'dbCylinder',
      position: { x: 420, y: -185 },
      data: { label: 'PostgreSQL' } satisfies DBData,
      draggable: false, selectable: false, zIndex: 2,
    }] : []),
  ], [reveal])

  const edges = useMemo<Edge[]>(() => [
    ...(reveal === 'initial' ? [
      {
        id: 'violation', source: 'orderService', sourceHandle: 'right-s',
        target: 'jpaViolation', targetHandle: 'left-t',
        label: 'depending on', ...ED,
        style: { stroke: '#E24B4A', strokeWidth: 2, strokeDasharray: '6 3' },
        markerEnd: ARROW('#E24B4A'),
      },
      {
        id: 'dbConn', source: 'jpaViolation', sourceHandle: 'top-s',
        target: 'orderDb', targetHandle: 'bottom-t',
        label: 'reading/writing from DB', ...ED,
        style: { stroke: GRAY, strokeWidth: 2 },
        markerEnd: ARROW(GRAY),
      },
    ] : []),
    ...((reveal === 'step1' || reveal === 'step2') ? [{
      id: 'callsPort', source: 'orderService', sourceHandle: 'right-s',
      target: 'portNode', targetHandle: 'left-t',
      label: 'calls', ...ED,
      style: { stroke: C.iface.border, strokeWidth: 2 },
      markerEnd: ARROW(C.iface.border),
    }] : []),
    ...(reveal === 'step2' ? [
      {
        id: 'implPort', source: 'jpaOutside', sourceHandle: 'left-s',
        target: 'portNode', targetHandle: 'right-t',
        label: 'implements', ...ED,
        style: { stroke: C.adapter.border, strokeWidth: 2 },
        markerEnd: ARROW(C.adapter.border),
      },
      {
        id: 'dbConn2', source: 'jpaOutside', sourceHandle: 'top-s',
        target: 'orderDb', targetHandle: 'bottom-t',
        label: 'connects to', ...ED,
        style: { stroke: GRAY, strokeWidth: 2 },
        markerEnd: ARROW(GRAY),
      },
    ] : []),
  ], [reveal])

  return (
    <ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes}
      onNodesChange={() => {}} onEdgesChange={() => {}}
      fitView fitViewOptions={{ padding: 0.15 }} onInit={setRfi}
      nodesDraggable={false} nodesConnectable={false} elementsSelectable={false}
      panOnDrag zoomOnScroll minZoom={0.3} maxZoom={2} className="bg-gray-900">
      <Background color="#374151" gap={24} />
      <Controls showInteractive={false} className="!bg-gray-800 !border-gray-700 !rounded-lg" />
    </ReactFlow>
  )
}

// ─── Level 2 canvas ───────────────────────────────────────────────────────────

function HexFlowCanvas2({ reveal }: { reveal: CanvasReveal }) {
  const [rfi, setRfi] = useState<ReactFlowInstance | null>(null)
  useEffect(() => {
    if (rfi) setTimeout(() => rfi.fitView({ padding: 0.12 }), 50)
  }, [reveal, rfi])

  const nodes = useMemo<Node[]>(() => [
    // ── Module boxes (zIndex 0, behind hexagon) ──
    {
      id: 'modInRest', type: 'moduleBox',
      position: { x: -660, y: -45 },
      data: { label: 'order-in-rest', w: 175, h: 80 } satisfies ModuleBoxData,
      draggable: false, selectable: false, focusable: false,
      zIndex: 0, style: { border: 'none', background: 'transparent', padding: 0 },
    },
    {
      id: 'modOutPersistence', type: 'moduleBox',
      position: { x: 420, y: -45 },
      data: { label: 'order-out-persistence', w: 165, h: 80 } satisfies ModuleBoxData,
      draggable: false, selectable: false, focusable: false,
      zIndex: 0, style: { border: 'none', background: 'transparent', padding: 0 },
    },
    // ── Hexagon (zIndex 1) ──
    {
      id: 'hexbg', type: 'hexBg',
      position: { x: -HEX_W / 2, y: -HEX_H / 2 }, data: {},
      draggable: false, selectable: false, focusable: false,
      zIndex: 1, style: { border: 'none', background: 'transparent', padding: 0 },
    },
    // ── Service nodes (zIndex 2) ──
    {
      id: 'reactUI', type: 'reactUI',
      position: { x: -601, y: -185 },
      data: {},
      draggable: false, selectable: false, zIndex: 2,
      style: { background: 'transparent', border: 'none', padding: 0 },
    },
    {
      id: 'restController', type: 'service',
      position: { x: -630, y: -18 },
      data: reveal === 'initial'
        ? { label: 'RestController', showBadge: true, ...C.violation } satisfies ServiceData
        : { label: 'RestController', ...C.adapter } satisfies ServiceData,
      draggable: false, selectable: false, zIndex: 2,
    },
    ...((reveal === 'step1' || reveal === 'step2') ? [{
      id: 'placeOrderUseCase', type: 'service',
      position: { x: -375, y: -22 },
      data: { label: 'PlaceOrderUseCase', sub: '«interface»', dashed: true, ...C.iface } satisfies ServiceData,
      draggable: false, selectable: false, zIndex: 2,
    }] : []),
    {
      id: 'orderService', type: 'service',
      position: { x: -60, y: -22 },
      data: { label: 'OrderService', sub: 'business logic', ...C.service } satisfies ServiceData,
      draggable: false, selectable: false, zIndex: 2,
    },
    ...(reveal === 'step2' ? [{
      id: 'orderPersistencePort', type: 'service',
      position: { x: 205, y: -22 },
      data: { label: 'OrderPersistencePort', sub: '«interface»', dashed: true, ...C.iface } satisfies ServiceData,
      draggable: false, selectable: false, zIndex: 2,
    }] : []),
    {
      id: 'jpaRepo', type: 'service',
      position: { x: 430, y: -18 },
      data: { label: 'OrderJpaRepository', ...C.adapter } satisfies ServiceData,
      draggable: false, selectable: false, zIndex: 2,
    },
    {
      id: 'postgreSQL', type: 'dbCylinder',
      position: { x: 430, y: -185 },
      data: { label: 'PostgreSQL' } satisfies DBData,
      draggable: false, selectable: false, zIndex: 2,
    },
  ], [reveal])

  const edges = useMemo<Edge[]>(() => [
    // ── ReactUI → RestController (all states) ──
    {
      id: 'uiToRc', source: 'reactUI', sourceHandle: 'bottom-s',
      target: 'restController', targetHandle: 'top-t',
      label: 'HTTP request', ...ED,
      style: { stroke: GRAY, strokeWidth: 2 },
      markerEnd: ARROW(GRAY),
    },
    // ── Initial: direct violations ──
    ...(reveal === 'initial' ? [
      {
        id: 'rcViolation', source: 'restController', sourceHandle: 'right-s',
        target: 'orderService', targetHandle: 'left-t',
        label: 'depending on', ...ED,
        style: { stroke: '#E24B4A', strokeWidth: 2, strokeDasharray: '6 3' },
        markerEnd: ARROW('#E24B4A'),
      },
      {
        id: 'svcToJpa', source: 'orderService', sourceHandle: 'right-s',
        target: 'jpaRepo', targetHandle: 'left-t',
        label: 'depending on', ...ED,
        style: { stroke: GRAY, strokeWidth: 2, strokeDasharray: '6 3' },
        markerEnd: ARROW(GRAY),
      },
    ] : []),
    // ── PostgreSQL: initial + step1 direct, step2 via port ──
    ...(reveal !== 'step2' ? [{
      id: 'jpaToDb', source: 'jpaRepo', sourceHandle: 'top-s',
      target: 'postgreSQL', targetHandle: 'bottom-t',
      label: reveal === 'initial' ? 'reading/writing from DB' : '', ...ED,
      style: { stroke: GRAY, strokeWidth: 2 },
      markerEnd: ARROW(GRAY),
    }] : []),
    // ── Step1+: RC calls inbound port ──
    ...((reveal === 'step1' || reveal === 'step2') ? [
      {
        id: 'rcCallsPort', source: 'restController', sourceHandle: 'right-s',
        target: 'placeOrderUseCase', targetHandle: 'left-t',
        label: 'calls', ...ED,
        style: { stroke: C.adapter.border, strokeWidth: 2 },
        markerEnd: ARROW(C.adapter.border),
      },
      {
        id: 'svcImplements', source: 'orderService', sourceHandle: 'left-s',
        target: 'placeOrderUseCase', targetHandle: 'right-t',
        label: 'implements', ...ED,
        style: { stroke: C.service.border, strokeWidth: 2 },
        markerEnd: ARROW(C.service.border),
      },
    ] : []),
    // step1: outbound still direct
    ...(reveal === 'step1' ? [{
      id: 'svcToJpaStep1', source: 'orderService', sourceHandle: 'right-s',
      target: 'jpaRepo', targetHandle: 'left-t',
      label: 'depending on', ...ED,
      style: { stroke: GRAY, strokeWidth: 2, strokeDasharray: '6 3' },
      markerEnd: ARROW(GRAY),
    }] : []),
    // ── Step2: full clean architecture ──
    ...(reveal === 'step2' ? [
      {
        id: 'svcCallsOutPort', source: 'orderService', sourceHandle: 'right-s',
        target: 'orderPersistencePort', targetHandle: 'left-t',
        label: 'calls', ...ED,
        style: { stroke: C.iface.border, strokeWidth: 2 },
        markerEnd: ARROW(C.iface.border),
      },
      {
        id: 'jpaImplPort', source: 'jpaRepo', sourceHandle: 'left-s',
        target: 'orderPersistencePort', targetHandle: 'right-t',
        label: 'implements', ...ED,
        style: { stroke: C.adapter.border, strokeWidth: 2 },
        markerEnd: ARROW(C.adapter.border),
      },
      {
        id: 'jpaToDb2', source: 'jpaRepo', sourceHandle: 'top-s',
        target: 'postgreSQL', targetHandle: 'bottom-t',
        label: 'connects to', ...ED,
        style: { stroke: GRAY, strokeWidth: 2 },
        markerEnd: ARROW(GRAY),
      },
    ] : []),
  ], [reveal])

  return (
    <ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes}
      onNodesChange={() => {}} onEdgesChange={() => {}}
      fitView fitViewOptions={{ padding: 0.12 }} onInit={setRfi}
      nodesDraggable={false} nodesConnectable={false} elementsSelectable={false}
      panOnDrag zoomOnScroll minZoom={0.2} maxZoom={2} className="bg-gray-900">
      <Background color="#374151" gap={24} />
      <Controls showInteractive={false} className="!bg-gray-800 !border-gray-700 !rounded-lg" />
    </ReactFlow>
  )
}

// ─── Above-label edge (label floats above the midpoint) ──────────────────────

function AboveLabelEdge({ sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, markerEnd, style, label }: EdgeProps) {
  const [path, labelX, labelY] = getSmoothStepPath({ sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition })
  return (
    <>
      <BaseEdge path={path} markerEnd={markerEnd} style={style} />
      {label && (
        <EdgeLabelRenderer>
          <div style={{
            position: 'absolute',
            transform: `translate(-50%,-120%) translate(${labelX}px,${labelY}px)`,
            background: 'rgba(0,0,0,0.75)', color: 'rgba(255,255,255,0.70)',
            fontSize: 13, padding: '2px 5px', borderRadius: 3, pointerEvents: 'none',
            whiteSpace: 'nowrap',
          }} className="nodrag nopan">
            {String(label)}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  )
}

const edgeTypes: EdgeTypes = { aboveLabel: AboveLabelEdge }

// ─── Level 3 canvas ───────────────────────────────────────────────────────────

const MOD_INT_TESTS_X = -250
const MOD_INT_TESTS_Y = 380

function HexFlowCanvas3({ reveal }: { reveal: CanvasReveal }) {
  const [rfi, setRfi] = useState<ReactFlowInstance | null>(null)
  useEffect(() => {
    if (rfi) setTimeout(() => rfi.fitView({ padding: 0.13 }), 50)
  }, [reveal, rfi])

  const nodes = useMemo<Node[]>(() => [
    // ── Module boxes (zIndex 0) ──
    {
      id: 'modInRest3', type: 'moduleBox',
      position: { x: -660, y: -45 },
      data: { label: 'order-in-rest', w: 175, h: reveal === 'initial' ? 160 : 80 } satisfies ModuleBoxData,
      draggable: false, selectable: false, focusable: false,
      zIndex: 0, style: { border: 'none', background: 'transparent', padding: 0 },
    },
    {
      id: 'modOutPersistence3', type: 'moduleBox',
      position: { x: 490, y: -45 },
      data: { label: 'order-out-persistence', w: 165, h: 80 } satisfies ModuleBoxData,
      draggable: false, selectable: false, focusable: false,
      zIndex: 0, style: { border: 'none', background: 'transparent', padding: 0 },
    },
    ...(reveal === 'step1' || reveal === 'step2' || reveal === 'step3' ? [{
      id: 'modOrderIntTests', type: 'moduleBox',
      position: { x: MOD_INT_TESTS_X, y: MOD_INT_TESTS_Y },
      data: { label: 'order-integration-tests', w: 520, h: 130 } satisfies ModuleBoxData,
      draggable: false, selectable: false, focusable: false,
      zIndex: 0, style: { border: 'none', background: 'transparent', padding: 0 },
    }] : []),
    // ── Hexagon (zIndex 1) ──
    {
      id: 'hexbg', type: 'hexBg',
      position: { x: -HEX_W / 2, y: -HEX_H / 2 }, data: {},
      draggable: false, selectable: false, focusable: false,
      zIndex: 1, style: { border: 'none', background: 'transparent', padding: 0 },
    },
    // ── L2 final-state service nodes (zIndex 2) ──
    {
      id: 'reactUI3', type: 'reactUI',
      position: { x: -601, y: -185 }, data: {},
      draggable: false, selectable: false, zIndex: 2,
      style: { background: 'transparent', border: 'none', padding: 0 },
    },
    {
      id: 'restController3', type: 'service',
      position: { x: -630, y: -18 },
      data: { label: 'RestController', ...C.adapter } satisfies ServiceData,
      draggable: false, selectable: false, zIndex: 2,
    },
    {
      id: 'placeOrderUseCase3', type: 'service',
      position: { x: -375, y: -22 },
      data: { label: 'PlaceOrderUseCase', sub: '«interface»', dashed: true, ...C.iface } satisfies ServiceData,
      draggable: false, selectable: false, zIndex: 2,
    },
    {
      id: 'orderService3', type: 'service',
      position: { x: -60, y: -22 },
      data: { label: 'OrderService', sub: 'business logic', ...C.service } satisfies ServiceData,
      draggable: false, selectable: false, zIndex: 2,
    },
    {
      id: 'orderPersistencePort3', type: 'service',
      position: { x: 205, y: -22 },
      data: { label: 'OrderPersistencePort', sub: '«interface»', dashed: true, ...C.iface } satisfies ServiceData,
      draggable: false, selectable: false, zIndex: 2,
    },
    {
      id: 'jpaRepo3', type: 'service',
      position: { x: 500, y: -18 },
      data: { label: 'OrderJpaRepository', ...C.adapter } satisfies ServiceData,
      draggable: false, selectable: false, zIndex: 2,
    },
    {
      id: 'postgreSQL3', type: 'dbCylinder',
      position: { x: 500, y: -185 },
      data: { label: 'PostgreSQL' } satisfies DBData,
      draggable: false, selectable: false, zIndex: 2,
    },
    // ── Violation: IntegrationTest inside order-in-rest (initial only) ──
    ...(reveal === 'initial' ? [{
      id: 'integTestRest', type: 'service',
      position: { x: -635, y: 58 },
      data: { label: 'IntegrationTest', showBadge: true, ...C.violation } satisfies ServiceData,
      draggable: false, selectable: false, zIndex: 2,
    }] : []),
    // ── Violation: OrderServiceIntegrationTest inside hexagon (initial + step1) ──
    ...(reveal === 'initial' || reveal === 'step1' ? [{
      id: 'orderSvcIntTest', type: 'service',
      position: { x: -55, y: 160 },
      data: { label: 'OrderServiceIntegrationTest', showBadge: true, ...C.violation } satisfies ServiceData,
      draggable: false, selectable: false, zIndex: 2,
    }] : []),
    // ── IntegrationTest in order-integration-tests (step1+) ──
    ...(reveal === 'step1' || reveal === 'step2' || reveal === 'step3' ? [{
      id: 'integTestInModule', type: 'service',
      position: { x: MOD_INT_TESTS_X + 20, y: MOD_INT_TESTS_Y + 42 },
      data: { label: 'IntegrationTest', ...C.adapter } satisfies ServiceData,
      draggable: false, selectable: false, zIndex: 2,
    }] : []),
    // ── OrderServiceIntegrationTest in order-integration-tests (step2+) ──
    ...(reveal === 'step2' || reveal === 'step3' ? [{
      id: 'orderSvcIntTestInModule', type: 'service',
      position: { x: MOD_INT_TESTS_X + 270, y: MOD_INT_TESTS_Y + 42 },
      data: { label: 'OrderServiceIntegrationTest', ...C.adapter } satisfies ServiceData,
      draggable: false, selectable: false, zIndex: 2,
    }] : []),
    // ── OrderServiceTest unit test inside hexagon (step2+) ──
    ...(reveal === 'step2' || reveal === 'step3' ? [{
      id: 'orderServiceTest', type: 'service',
      position: { x: -55, y: -155 },
      data: { label: 'OrderServiceTest', ...C.unit } satisfies ServiceData,
      draggable: false, selectable: false, zIndex: 2,
    }] : []),
  ], [reveal])

  const edges = useMemo<Edge[]>(() => [
    // ── L2 final-state edges (all reveals) ──
    {
      id: 'uiToRc3', source: 'reactUI3', sourceHandle: 'bottom-s',
      target: 'restController3', targetHandle: 'top-t',
      label: 'HTTP request', ...ED,
      style: { stroke: GRAY, strokeWidth: 2 }, markerEnd: ARROW(GRAY),
    },
    {
      id: 'rcCallsPort3', source: 'restController3', sourceHandle: 'right-s',
      target: 'placeOrderUseCase3', targetHandle: 'left-t',
      label: 'calls', ...ED,
      style: { stroke: C.adapter.border, strokeWidth: 2 }, markerEnd: ARROW(C.adapter.border),
    },
    {
      id: 'svcImplements3', source: 'orderService3', sourceHandle: 'left-s',
      target: 'placeOrderUseCase3', targetHandle: 'right-t',
      label: 'implements', ...ED,
      style: { stroke: C.service.border, strokeWidth: 2 }, markerEnd: ARROW(C.service.border),
    },
    {
      id: 'svcCallsOutPort3', source: 'orderService3', sourceHandle: 'right-s',
      target: 'orderPersistencePort3', targetHandle: 'left-t',
      label: 'calls', ...ED,
      style: { stroke: C.iface.border, strokeWidth: 2 }, markerEnd: ARROW(C.iface.border),
    },
    {
      id: 'jpaImplPort3', source: 'jpaRepo3', sourceHandle: 'left-s',
      target: 'orderPersistencePort3', targetHandle: 'right-t',
      label: 'implements', ...ED, type: 'aboveLabel',
      style: { stroke: GRAY, strokeWidth: 2 }, markerEnd: ARROW(GRAY),
    },
    {
      id: 'jpaToDb3', source: 'jpaRepo3', sourceHandle: 'top-s',
      target: 'postgreSQL3', targetHandle: 'bottom-t',
      label: 'connects to', ...ED,
      style: { stroke: GRAY, strokeWidth: 2 }, markerEnd: ARROW(GRAY),
    },
    // ── Violation: IntegrationTest in order-in-rest → orderService (initial only) ──
    ...(reveal === 'initial' ? [{
      id: 'integTestToSvc', source: 'integTestRest', sourceHandle: 'right-s',
      target: 'orderService3', targetHandle: 'left-t',
      label: 'needs Spring context', ...ED,
      style: { stroke: '#E24B4A', strokeWidth: 2, strokeDasharray: '6 3' },
      markerEnd: ARROW('#E24B4A'),
    }] : []),
    // ── Violation: OrderServiceIntTest edges (initial + step1) ──
    ...(reveal === 'initial' || reveal === 'step1' ? [{
      id: 'orderSvcIntTestToSvc', source: 'orderSvcIntTest', sourceHandle: 'top-s',
      target: 'orderService3', targetHandle: 'bottom-t',
      label: 'tests correct business logic flow', ...ED,
      style: { stroke: '#E24B4A', strokeWidth: 2, strokeDasharray: '6 3' },
      markerEnd: ARROW('#E24B4A'),
    }] : []),
    // ── IntegrationTest depends on order-in-rest (step1+) ──
    ...(reveal === 'step1' || reveal === 'step2' || reveal === 'step3' ? [{
      id: 'integTestDependsOnRest', source: 'integTestInModule', sourceHandle: 'left-s',
      target: 'restController3', targetHandle: 'bottom-t',
      label: 'tests', ...ED,
      style: { stroke: GRAY, strokeWidth: 2 }, markerEnd: ARROW(GRAY),
    }] : []),
    // ── OrderServiceIntTest depends on order-core (step2+) ──
    ...(reveal === 'step2' || reveal === 'step3' ? [{
      id: 'orderSvcIntTestDependsOnCore', source: 'orderSvcIntTestInModule', sourceHandle: 'top-s',
      target: 'orderService3', targetHandle: 'bottom-t',
      label: 'tests', ...ED,
      style: { stroke: GRAY, strokeWidth: 2 }, markerEnd: ARROW(GRAY),
    }] : []),
    // ── OrderServiceTest validates OrderService (step2+, highlighted in step3) ──
    ...(reveal === 'step2' || reveal === 'step3' ? [{
      id: 'validatesEdge', source: 'orderServiceTest', sourceHandle: 'bottom-s',
      target: 'orderService3', targetHandle: 'top-t',
      label: 'validates', ...ED,
      style: { stroke: C.unit.border, strokeWidth: reveal === 'step3' ? 3 : 2 },
      markerEnd: ARROW(C.unit.border),
    }] : []),
  ], [reveal])

  return (
    <ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes} edgeTypes={edgeTypes}
      onNodesChange={() => {}} onEdgesChange={() => {}}
      fitView fitViewOptions={{ padding: 0.13 }} onInit={setRfi}
      nodesDraggable={false} nodesConnectable={false} elementsSelectable={false}
      panOnDrag zoomOnScroll minZoom={0.2} maxZoom={2} className="bg-gray-900">
      <Background color="#374151" gap={24} />
      <Controls showInteractive={false} className="!bg-gray-800 !border-gray-700 !rounded-lg" />
    </ReactFlow>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────

export function CleanArchitectureGame() {
  const navigate = useNavigate()
  const [level, setLevel] = useState<1 | 2 | 3>(1)
  const [phase, setPhase] = useState<Phase>('quiz')
  const [canvasReveal, setCanvasReveal] = useState<CanvasReveal>('initial')
  const [answeredIds, setAnsweredIds] = useState<Set<string>>(new Set())
  const [wrongId, setWrongId] = useState<string | null>(null)
  const [step1Applied, setStep1Applied] = useState(false)
  const [step2Applied, setStep2Applied] = useState(false)
  const [finished, setFinished] = useState(false)

  const quizOptions = level === 1 ? L1_QUIZ : level === 2 ? L2_QUIZ : L3_QUIZ
  const correctIds  = level === 1 ? L1_CORRECT : level === 2 ? L2_CORRECT : L3_CORRECT

  function advanceLevel(next: 1 | 2 | 3) {
    setLevel(next); setPhase('quiz'); setCanvasReveal('initial')
    setAnsweredIds(new Set()); setWrongId(null); setStep1Applied(false); setStep2Applied(false)
  }

  useEffect(() => {
    if (phase !== 'quiz') return
    if (correctIds.size === [...correctIds].filter(id => answeredIds.has(id)).length) {
      const t = setTimeout(() => setPhase('solution'), 600)
      return () => clearTimeout(t)
    }
  }, [answeredIds, phase, correctIds])

  function handleAnswer(id: string) {
    if (phase !== 'quiz') return
    const opt = quizOptions.find(o => o.id === id)
    if (!opt || answeredIds.has(id)) return
    if (opt.correct) setAnsweredIds(prev => new Set([...prev, id]))
    else { setWrongId(id); setTimeout(() => setWrongId(null), 1500) }
  }

  function handleStep1() { setCanvasReveal('step1'); setStep1Applied(true) }
  function handleStep2() {
    if (level === 3) {
      setCanvasReveal('step2'); setStep2Applied(true)
    } else {
      setCanvasReveal('step2')
      confetti({ particleCount: 120, spread: 70, origin: { y: 0.6 } })
      setTimeout(() => setPhase('complete'), 350)
    }
  }
  function handleStep3() {
    setCanvasReveal('step3')
    confetti({ particleCount: 120, spread: 70, origin: { y: 0.6 } })
    setTimeout(() => setPhase('complete'), 350)
  }
  function handleRestart() {
    setPhase('quiz'); setCanvasReveal('initial')
    setAnsweredIds(new Set()); setWrongId(null); setStep1Applied(false); setStep2Applied(false)
  }

  const dots = [1, 2, 3].map(n =>
    n < level ? 'done' : n === level ? (phase === 'complete' ? 'done' : 'active') : 'future'
  )

  if (finished) {
    return (
      <div className="flex flex-col h-screen bg-gray-900">
        <header className="flex items-center gap-4 px-5 py-4 bg-gray-950 border-b border-gray-800 flex-shrink-0">
          <button onClick={() => navigate('/')} className="hover:opacity-80 transition-opacity cursor-pointer">
            <img src={xebiaPurple} alt="Xebia" className="h-6" />
          </button>
          <h1 className="text-white font-bold text-xl flex-1 text-center">Clean Software Architecture</h1>
        </header>
        <div className="flex flex-1 overflow-hidden">
          <div className="flex-1 overflow-hidden relative">
            <HexFlowCanvas3 reveal="step3" />
          </div>
          <div className="flex flex-col h-full bg-gray-950 border-l border-gray-800 w-80 flex-shrink-0">
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800 flex-shrink-0">
              <span className="text-base font-bold text-white tracking-wide">You built it.</span>
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-[#5DCAA5]" />
                <div className="w-2.5 h-2.5 rounded-full bg-[#5DCAA5]" />
                <div className="w-2.5 h-2.5 rounded-full bg-[#5DCAA5]" />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
              <p className="text-gray-300 text-sm leading-relaxed font-semibold">
                The core is clean. Nothing leaks in, nothing bleeds out.
              </p>
              <p className="text-xs text-gray-400 leading-relaxed">
                Every dependency now points <em>inward</em>. The hexagon owns its interfaces — no adapter, no framework, no database can touch the business logic directly.
                Swap PostgreSQL for MongoDB. Replace Spring MVC with a CLI. The core doesn't even notice.
              </p>
              <p className="text-xs text-gray-400 leading-relaxed">
                That's ports & adapters: the core defines the contracts, the outside world implements them.
                Your tests are faster, your modules are honest, and your architecture communicates its own rules.
              </p>
              <img
                src="https://media.giphy.com/media/l0MYt5jPR6QX5pnqM/giphy.gif"
                alt="Celebration"
                className="w-full rounded-xl"
              />
              <div className="flex gap-2 mt-2">
                <button onClick={() => { advanceLevel(1); setFinished(false) }}
                  className="flex-1 border border-gray-700 hover:border-gray-500 text-gray-400 hover:text-gray-200 font-bold px-4 py-3 rounded-xl text-sm transition-colors">
                  ↺ Restart
                </button>
                <button onClick={() => navigate('/')}
                  className="flex-1 bg-xavi hover:bg-[#7a2d72] text-white font-bold px-4 py-3 rounded-xl text-sm transition-colors">
                  ← Home
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ── Level-specific content ──
  const isL1 = level === 1
  const isL2 = level === 2

  const levelSubtitle = isL1
    ? 'Extract the repository dependency'
    : isL2
    ? 'Decouple the controller'
    : 'Consolidate integration tests'

  const quizPreamble = isL1
    ? <><code style={{ color: C.service.color }}>OrderService</code> has a direct dependency on <code style={{ color: C.violation.color }}>OrderJpaRepository</code>. Look at the diagram — select every problem you spot.</>
    : isL2
    ? <><code style={{ color: C.violation.color }}>RestController</code> directly depends on <code style={{ color: C.service.color }}>OrderService</code>. Look at the diagram — select every problem you spot.</>
    : <>Two integration tests have crept into feature modules. Where your tests live determines what your modules depend on. Select every problem you spot.</>


  const step1Title = isL1 ? 'Define an outbound port' : isL2 ? 'Define an inbound port' : 'Create order-integration-tests'
  const step1Body = isL1
    ? <p className="text-xs text-gray-400 leading-relaxed">
        Create <code style={{ color: C.iface.color }}>OrderPersistencePort</code> — an interface inside the core that describes what it needs from persistence. The core owns this contract; it knows nothing about JPA or SQL.
      </p>
    : isL2
    ? <p className="text-xs text-gray-400 leading-relaxed">
        Create <code style={{ color: C.iface.color }}>PlaceOrderUseCase</code> — an interface inside order-core that describes what callers can trigger. The core owns this contract.{' '}
        <code style={{ color: C.adapter.color }}>RestController</code> now depends only on the interface, never on <code style={{ color: C.service.color }}>OrderService</code> directly.
      </p>
    : <p className="text-xs text-gray-400 leading-relaxed">
        Extract <code style={{ color: C.adapter.color }}>IntegrationTest</code> from <code style={{ color: C.adapter.color }}>order-in-rest</code> into a new <code style={{ color: '#5ba3e8' }}>order-integration-tests</code> module. It depends on all other modules — one home for integration tests, one shared context.
      </p>

  const step2Title = isL1 ? 'Implement from a separate module' : isL2 ? 'Lock down both ports' : 'Move the second test — and add a unit test'
  const step2Body = isL1
    ? <p className="text-xs text-gray-400 leading-relaxed">
        Move <code style={{ color: C.adapter.color }}>OrderJpaRepository</code> into its own Gradle module that depends on core — not the other way around. It implements <code style={{ color: C.iface.color }}>OrderPersistencePort</code>. DB libs stay outside the core.
      </p>
    : isL2
    ? <p className="text-xs text-gray-400 leading-relaxed">
        Add <code style={{ color: C.iface.color }}>OrderPersistencePort</code> on the outbound side too. Both adapters (<code style={{ color: C.adapter.color }}>RestController</code> and <code style={{ color: C.adapter.color }}>OrderJpaRepository</code>) now live outside the core in their own Gradle modules.
      </p>
    : <p className="text-xs text-gray-400 leading-relaxed">
        Extract <code style={{ color: C.adapter.color }}>OrderServiceIntegrationTest</code> from order-core into <code style={{ color: '#5ba3e8' }}>order-integration-tests</code> too. Replace it with an <code style={{ color: C.unit.border }}>OrderServiceTest</code> unit test — no database, no infrastructure. Fast builds, nothing to spin up.
      </p>

  const step3Title = 'Anchor the business logic'
  const step3Body = (
    <p className="text-xs text-gray-400 leading-relaxed">
      <code style={{ color: C.unit.border }}>OrderServiceTest</code> calls <code style={{ color: C.service.color }}>OrderService</code> with a mocked <code style={{ color: C.iface.color }}>OrderPersistencePort</code> — no real database. Verifies business rules hold regardless of which adapter is wired at runtime.
    </p>
  )

  const completeMessage = isL1
    ? <span>
        The core no longer knows about PostgreSQL.{' '}
        <code style={{ color: C.service.color }}>OrderService</code> calls{' '}
        <code style={{ color: C.iface.color }}>OrderPersistencePort</code> — an interface it owns.{' '}
        <code style={{ color: C.adapter.color }}>OrderJpaRepository</code> fulfils that contract from outside.
        Swap the database without touching a single line of business logic.
      </span>
    : isL2
    ? <span>
        The web layer can no longer see <code style={{ color: C.service.color }}>OrderService</code>.{' '}
        <code style={{ color: C.adapter.color }}>RestController</code> calls{' '}
        <code style={{ color: C.iface.color }}>PlaceOrderUseCase</code> — an interface owned by the core.{' '}
        <code style={{ color: C.service.color }}>OrderService</code> implements that contract from inside.
        Swap the web framework without touching a single line of business logic.
      </span>
    : <span>
        <code style={{ color: C.unit.border }}>OrderServiceTest</code> lives inside the core — no Spring context, no database.{' '}
        Both integration tests live in <code style={{ color: '#5ba3e8' }}>order-integration-tests</code>: one module, one shared context, fast builds.
        The architecture enforces its own boundaries.
      </span>

  return (
    <div className="flex flex-col h-screen bg-gray-900">
      <header className="flex items-center gap-4 px-5 py-4 bg-gray-950 border-b border-gray-800 flex-shrink-0">
        <button onClick={() => navigate('/')} className="hover:opacity-80 transition-opacity cursor-pointer">
          <img src={xebiaPurple} alt="Xebia" className="h-6" />
        </button>
        <h1 className="text-white font-bold text-xl flex-1 text-center">Clean Software Architecture</h1>
      </header>

      <div className="flex flex-1 overflow-hidden">

        {/* ── Canvas ── */}
        <div className="flex-1 overflow-hidden relative">
          {level === 1 ? <HexFlowCanvas reveal={canvasReveal} /> : level === 2 ? <HexFlowCanvas2 reveal={canvasReveal} /> : <HexFlowCanvas3 reveal={canvasReveal} />}

          {/* ── Floating legend ── */}
          <div className="absolute top-3 left-3 z-10 flex flex-col gap-2 p-3 bg-gray-950/90 backdrop-blur-sm border border-gray-800 rounded-xl pointer-events-none">
            <div className="text-[9px] text-gray-500 uppercase tracking-widest">Legend</div>
            {([
              { color: C.service.border,  label: 'business service' },
              { color: C.iface.border,    label: 'interface / port' },
              { color: C.adapter.border,  label: 'adapter' },
              { color: C.external.border, label: 'external system' },
            ] as const).map(item => (
              <div key={item.label} className="flex items-center gap-2">
                <div style={{ width: 9, height: 9, borderRadius: '50%', background: item.color, flexShrink: 0 }} />
                <span className="text-[11px] text-gray-400 leading-tight">{item.label}</span>
              </div>
            ))}
            <div className="flex items-center gap-2">
              <div style={{ width: 9, height: 9, borderRadius: 2, border: '1.5px dashed #2a7cc7', flexShrink: 0 }} />
              <span className="text-[11px] text-gray-400 leading-tight">gradle module</span>
            </div>
          </div>
        </div>

        {/* ── Right panel ── */}
        <div className="flex flex-col h-full bg-gray-950 border-l border-gray-800 w-80 flex-shrink-0">
          <div className="px-4 py-3 border-b border-gray-800 flex-shrink-0">
            <p className="text-[10px] font-mono text-gray-500 mb-1">{levelSubtitle}</p>
            <div className="flex items-center justify-between">
              <span className="text-xl font-bold text-white">Level {level} of 3</span>
              <div className="flex gap-1.5 items-center">
                {dots.map((d, i) => (
                  <div key={i} className={`rounded-full transition-colors ${
                    d === 'done'   ? 'w-2.5 h-2.5 bg-[#5DCAA5]' :
                    d === 'active' ? 'w-2.5 h-2.5 bg-[#AFA9EC]' :
                                     'w-2.5 h-2.5 bg-gray-700'
                  }`} />
                ))}
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 animate-fade-in-up">
            {phase === 'quiz' && (
              <>
                <div>
                  <p className="text-sm font-bold text-white mb-1">What is the problem?</p>
                  <p className="text-xs text-gray-400 leading-relaxed">{quizPreamble}</p>
                </div>
                <div className="flex flex-col gap-2">
                  {quizOptions.map(opt => {
                    const isLocked = answeredIds.has(opt.id)
                    const isWrong  = wrongId === opt.id
                    let cls = 'border-gray-700 text-gray-300 bg-transparent hover:border-gray-500 cursor-pointer'
                    if (isLocked) cls = 'border-green-500 bg-green-950/40 text-green-300 cursor-default'
                    if (isWrong)  cls = 'border-red-700 bg-red-950/40 text-red-300 cursor-pointer'
                    return (
                      <button key={opt.id} onClick={() => handleAnswer(opt.id)} disabled={isLocked}
                        className={`w-full text-left px-3 py-2.5 rounded-lg border text-xs leading-relaxed transition-all ${cls}`}>
                        <span className="font-bold mr-2 opacity-60">{opt.id}</span>
                        {opt.text}
                        {isLocked && <span className="ml-2 text-green-400">✓</span>}
                      </button>
                    )
                  })}
                </div>
                <p className="text-[10px] text-gray-600">Select all that apply — there may be more than one correct answer.</p>
              </>
            )}

            {phase === 'solution' && (
              <>
                <p className="text-sm text-gray-300 leading-relaxed">
                  {level === 3
                    ? <>Here's how to fix it — <span className="text-white font-semibold">extract and consolidate</span>.</>
                    : <>Here's how to fix it — <span className="text-white font-semibold">dependency inversion</span>.</>
                  }
                </p>
                <div className="rounded-lg border border-gray-700 bg-gray-900/60 p-3 flex flex-col gap-2">
                  <div className="text-[10px] uppercase tracking-widest text-[#AFA9EC] font-bold">Step 1</div>
                  <p className="text-xs text-white font-semibold leading-tight">{step1Title}</p>
                  {step1Body}
                  {!step1Applied && (
                    <button onClick={handleStep1} className="mt-1 w-full bg-[#1E1C3A] hover:bg-[#2a2850] border border-[#534AB7] text-[#AFA9EC] text-xs font-semibold px-3 py-2 rounded-lg transition-colors">
                      Let's see it →
                    </button>
                  )}
                </div>
                <div className={`rounded-lg border p-3 flex flex-col gap-2 transition-opacity ${step1Applied ? 'border-gray-700 bg-gray-900/60 opacity-100' : 'border-gray-800 bg-gray-900/30 opacity-40 pointer-events-none'}`}>
                  <div className="text-[10px] uppercase tracking-widest text-[#AFA9EC] font-bold">Step 2</div>
                  <p className="text-xs text-white font-semibold leading-tight">{step2Title}</p>
                  {step2Body}
                  {!(level === 3 && step2Applied) && (
                    <button onClick={handleStep2} className="mt-1 w-full bg-[#1E1C3A] hover:bg-[#2a2850] border border-[#534AB7] text-[#AFA9EC] text-xs font-semibold px-3 py-2 rounded-lg transition-colors">
                      Let's see it →
                    </button>
                  )}
                </div>
                {level === 3 && (
                  <div className={`rounded-lg border p-3 flex flex-col gap-2 transition-opacity ${step2Applied ? 'border-gray-700 bg-gray-900/60 opacity-100' : 'border-gray-800 bg-gray-900/30 opacity-40 pointer-events-none'}`}>
                    <div className="text-[10px] uppercase tracking-widest text-[#AFA9EC] font-bold">Step 3</div>
                    <p className="text-xs text-white font-semibold leading-tight">{step3Title}</p>
                    {step3Body}
                    <button onClick={handleStep3} className="mt-1 w-full bg-[#1E1C3A] hover:bg-[#2a2850] border border-[#534AB7] text-[#AFA9EC] text-xs font-semibold px-3 py-2 rounded-lg transition-colors">
                      Let's see it →
                    </button>
                  </div>
                )}
              </>
            )}

            {phase === 'complete' && (
              <div className="flex flex-col gap-4">
                <div className="px-3 py-3 rounded-lg bg-[#1A3D2B] border border-[#5DCAA5]/30 text-[#5DCAA5] text-xs leading-relaxed">
                  {completeMessage}
                </div>
                <button onClick={() => isL1 ? advanceLevel(2) : isL2 ? advanceLevel(3) : setFinished(true)}
                  className="w-full bg-xavi hover:bg-[#7a2d72] text-white font-bold px-6 py-3 rounded-xl text-sm transition-colors">
                  {isL1 ? 'Level 2: Decouple the controller →' : isL2 ? 'Level 3: Consolidate integration tests →' : 'Finish →'}
                </button>
              </div>
            )}
          </div>

          <div className="px-4 py-3 border-t border-gray-800 flex items-center gap-2 flex-shrink-0">
            <button onClick={handleRestart} className="text-xs text-gray-500 hover:text-gray-300 border border-gray-800 hover:border-gray-600 px-3 py-2 rounded-md transition-colors">
              ↺ Reset
            </button>
            <button onClick={() => navigate('/')} className="text-xs text-gray-500 hover:text-gray-300 border border-gray-800 hover:border-gray-600 px-3 py-2 rounded-md transition-colors ml-auto">
              ← Home
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
