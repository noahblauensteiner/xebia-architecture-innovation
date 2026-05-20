# ReactFlow patterns — lessons from the agentic game

Practical patterns discovered while building `AgenticCanvas.tsx`. Reference before touching ReactFlow code.

## Exposing fitView to a parent component

`useReactFlow()` only works inside the ReactFlow provider context — i.e., inside a child of `<ReactFlow>`, not in the component that renders it. To call `fitView` from a parent:

```tsx
// In the canvas component:
import { forwardRef, useImperativeHandle, useState } from 'react'
import { type ReactFlowInstance } from '@xyflow/react'

export type CanvasHandle = { fitView: () => void }

export const MyCanvas = forwardRef<CanvasHandle, Props>((props, ref) => {
  const [rfInstance, setRfInstance] = useState<ReactFlowInstance | null>(null)

  useImperativeHandle(ref, () => ({
    fitView: () => rfInstance?.fitView(),
  }), [rfInstance])

  return <ReactFlow onInit={setRfInstance} ...>...</ReactFlow>
})

// In the parent:
const canvasRef = useRef<CanvasHandle>(null)
// call after a 50ms delay to let ReactFlow layout the new nodes first:
setTimeout(() => canvasRef.current?.fitView(), 50)
```

The 50ms delay is necessary — calling `fitView` synchronously after a state change that modifies nodes will fit the *old* node positions.

## Separating parallel edges between two nodes

When two edges connect the same source and target they overlap completely. Fix: add offset handles at 25% and 75% along the edge.

```tsx
// In the node component — add alongside the standard center handles:
<Handle id="top-left-s"     type="source" position={Position.Top}    style={{ opacity: 0, pointerEvents: 'none', left: '25%' }} />
<Handle id="top-right-s"    type="source" position={Position.Top}    style={{ opacity: 0, pointerEvents: 'none', left: '75%' }} />
<Handle id="bottom-left-t"  type="target" position={Position.Bottom} style={{ opacity: 0, pointerEvents: 'none', left: '25%' }} />
<Handle id="bottom-right-t" type="target" position={Position.Bottom} style={{ opacity: 0, pointerEvents: 'none', left: '75%' }} />

// Route the two parallel edges to different handles:
{ id: 'e-no',    sourceHandle: 'top-right-s',   targetHandle: 'bottom-right-t' }
{ id: 'e-reads', sourceHandle: 'bottom-left-s',  targetHandle: 'top-left-t'    }
```

## Position map inheritance — don't override unless necessary

`AgenticCanvas` uses spread-based position maps (`const POS_L3 = { ...POS_L2, ... }`). Overriding a node's position in a later level map moves it visually when the level transitions, even if the node was already rendered in the previous level. Only override if the node genuinely needs to move.

## Custom edge types for explicit routing and label placement

ReactFlow's built-in edge types (`smoothstep`, `step`) don't avoid nodes and always place labels at the midpoint. When you need either explicit path routing or a label pinned near the source, create a custom edge:

```tsx
import { BaseEdge, EdgeLabelRenderer, getSmoothStepPath, type EdgeProps, type EdgeTypes } from '@xyflow/react'

// Label pinned near the source handle, direction-aware
function SourceLabelEdge({ sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, markerEnd, style, label }: EdgeProps) {
  const [path] = getSmoothStepPath({ sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition })
  let labelX = sourceX, labelY = sourceY
  if (sourcePosition === Position.Right)       { labelX = sourceX + 8;  labelY = sourceY - 14 }
  else if (sourcePosition === Position.Bottom) { labelX = sourceX + 10; labelY = sourceY + 10 }
  else if (sourcePosition === Position.Top)    { labelX = sourceX + 10; labelY = sourceY - 10 }
  return (
    <>
      <BaseEdge path={path} markerEnd={markerEnd} style={style} />
      {label && (
        <EdgeLabelRenderer>
          <div style={{ position: 'absolute', transform: `translate(-50%,-50%) translate(${labelX}px,${labelY}px)`, ... }}
               className="nodrag nopan">
            {String(label)}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  )
}

// Explicit orthogonal path that routes around a specific node
function RetryEdge({ sourceX, sourceY, targetX, targetY, markerEnd }: EdgeProps) {
  const bottomY = sourceY + 60
  const leftX   = -110  // must be within fitView bounds — see note below
  const d = `M ${sourceX},${sourceY} L ${sourceX},${bottomY} L ${leftX},${bottomY} L ${leftX},${targetY} L ${targetX},${targetY}`
  return <BaseEdge path={d} markerEnd={markerEnd} style={{ stroke: '#555', strokeWidth: 1.5 }} />
}

const edgeTypes: EdgeTypes = { sourceLabelEdge: SourceLabelEdge, retryEdge: RetryEdge }

// Pass to ReactFlow:
<ReactFlow edgeTypes={edgeTypes} ...>
```

`sourcePosition` in `EdgeProps` reflects the `position` prop of the source handle — e.g. a handle defined with `position={Position.Right}` will produce `sourcePosition === Position.Right`.

## Critical: custom edge `type` must come AFTER the spread

If you use a helper that returns a `type` field (e.g. `edgeStyle()` returns `type: 'smoothstep'`), placing `type: 'myCustomEdge'` **before** the spread means the helper's value silently overwrites it:

```ts
// ❌ Wrong — edgeStyle's type: 'smoothstep' overwrites 'myCustomEdge'
{ type: 'myCustomEdge', ...edgeStyle('#555') }

// ✅ Correct — explicit type wins
{ ...edgeStyle('#555'), type: 'myCustomEdge' }
```

## fitView bounds exclude custom edge paths

`fitView()` calculates the viewport bounding box from **nodes only** — it has no knowledge of where custom edge paths travel. If a custom edge draws to negative or far-off coordinates (e.g. `x = -110` to route around a node), ensure the leftmost/topmost **node** is positioned far enough that fitView's default 10% padding covers the path.

Example: with `leftX = -110` in the path, the leftmost node must have its left edge at `x > -110 - (diagram_width * 0.1)`. In `AgenticCanvas`, `search-tools` is placed at `x = -80` for exactly this reason.

## CSS level transitions via key remount

Adding `key={currentLevel}` to a wrapper div forces React to unmount and remount it on level change, re-triggering CSS `@keyframes` animations:

```tsx
<div key={currentLevel} className="animate-fade-in-up">
  ...canvas and sidebar content...
</div>
```

The `animate-fade-in-up` class is defined in `index.css` (not Tailwind built-in).
