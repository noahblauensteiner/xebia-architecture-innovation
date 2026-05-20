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

## CSS level transitions via key remount

Adding `key={currentLevel}` to a wrapper div forces React to unmount and remount it on level change, re-triggering CSS `@keyframes` animations:

```tsx
<div key={currentLevel} className="animate-fade-in-up">
  ...canvas and sidebar content...
</div>
```

The `animate-fade-in-up` class is defined in `index.css` (not Tailwind built-in).
