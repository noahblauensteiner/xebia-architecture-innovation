export type NodeCategory = 'reasoning' | 'tool' | 'memory' | 'io' | 'adapter'

export interface AgenticNode {
  id: string
  label: string
  category: NodeCategory
  isDiamond?: boolean
  wrongMessage?: string
}

export interface SlotDef {
  id: string
  hint: string
  correctNodeId: string
}

export interface AgenticLevel {
  id: number
  title: string
  description: string
  slots: SlotDef[]
  palette: AgenticNode[]
  successMessage: string
  wrongMessage: string
}

export const AGENTIC_LEVELS: AgenticLevel[] = [
  {
    id: 1,
    title: 'Warm — basic query flow',
    description: 'A user sends a query. Something needs to happen before a response can be sent back. Place the missing component to complete the flow.',
    slots: [
      { id: 'slot-1', hint: 'generation step', correctNodeId: 'generate-response' },
    ],
    palette: [
      { id: 'cache-lookup', label: 'cache lookup', category: 'memory', wrongMessage: 'Cache lookup checks for a stored result — but with no memory in the system yet, there\'s nothing to retrieve and no answer gets produced.' },
      { id: 'generate-response', label: 'generate response', category: 'tool' },
      { id: 'auth-check', label: 'auth check', category: 'adapter', wrongMessage: 'Auth check validates the user\'s identity — useful for security, but it doesn\'t synthesise an answer from the query.' },
    ],
    successMessage: 'Correct. Every agentic RAG pipeline needs a generation step — the LLM that synthesises retrieved context into an answer. Without it, you have retrieval but no response.',
    wrongMessage: 'Not quite. The gap between user query and response needs the component that actually produces the answer — the LLM generation step.',
  },
  {
    id: 2,
    title: 'Hot — memory & cache',
    description: 'Users often ask similar questions. Running the full pipeline every time is wasteful. Add the two components that allow the system to recognise and reuse previous answers. The decision gate fetches past query embeddings from memory and checks for a semantic match — if one is found, the cached answer is returned directly.',
    slots: [
      { id: 'slot-2a', hint: 'decision gate', correctNodeId: 'answered-before' },
      { id: 'slot-2b', hint: 'memory store', correctNodeId: 'memory' },
    ],
    palette: [
      { id: 're-rank', label: 're-rank results', category: 'adapter', wrongMessage: 'Re-ranking reorders already-retrieved results by relevance — it\'s a post-retrieval step, not a decision gate that checks whether a question was answered before.' },
      { id: 'answered-before', label: 'answered before?', category: 'reasoning', isDiamond: true },
      { id: 'embed-query', label: 'embed query', category: 'tool', wrongMessage: 'Embedding converts text into vectors for similarity search — that\'s an indexing operation, not a cache check that recognises repeated questions.' },
      { id: 'memory', label: 'memory', category: 'memory' },
    ],
    successMessage: 'Correct. The "answered before?" reasoning step checks memory before running expensive retrieval. If a match is found, the system routes straight to generation — saving latency and cost.',
    wrongMessage: 'Not quite. You need both: a decision diamond that checks prior answers, and a memory store it reads from. One without the other doesn\'t close the loop.',
  },
  {
    id: 3,
    title: 'Blazing — query decomposition & tool use',
    description: 'A prompt often contains multiple questions at once. The query routing layer and search tools are already wired in — place the missing component that splits the prompt into focused sub-queries first.',
    slots: [
      { id: 'slot-3c', hint: 'query decomposition', correctNodeId: 'decompose' },
    ],
    palette: [
      { id: 're-rank-2', label: 're-rank results', category: 'adapter', wrongMessage: 'Re-ranking reorders already-retrieved results by relevance — it runs after retrieval, not before the query has been decomposed.' },
      { id: 'decompose', label: 'decompose into sub-queries', category: 'tool' },
      { id: 'chunk-docs', label: 'chunk documents', category: 'memory', wrongMessage: 'Chunking splits documents into pieces for the index — it\'s a preprocessing step that runs at index time, not during a live query.' },
    ],
    successMessage: 'Correct. Query decomposition breaks a complex prompt into focused sub-queries. For each one, the query routing layer dispatches to the right search tools — web search, vector DB, metadata filters — and returns targeted results.',
    wrongMessage: 'Not quite. The missing piece splits the incoming prompt into focused sub-queries before they reach the query routing layer.',
  },
  {
    id: 4,
    title: 'Inferno — relevance check & recursion',
    description: 'Retrieved results aren\'t always good enough. Rather than returning a poor answer, a smart system judges relevance and tries again. Add the component that closes the loop.',
    slots: [
      { id: 'slot-4e', hint: 'relevance gate', correctNodeId: 'relevant-check' },
    ],
    palette: [
      { id: 'timeout-guard', label: 'timeout guard', category: 'memory', wrongMessage: 'A timeout guard aborts operations that take too long — it handles latency failures, not whether the retrieved content actually answers the question.' },
      { id: 'compress-ctx', label: 'compress context', category: 'tool', wrongMessage: 'Context compression shortens the prompt to fit the model\'s token window — it doesn\'t evaluate whether what was retrieved is relevant.' },
      { id: 'relevant-check', label: 'retrieved info relevant?', category: 'reasoning', isDiamond: true },
      { id: 'audit-log', label: 'log to audit trail', category: 'io', wrongMessage: 'Audit logging records what the system did for observability — it\'s infrastructure, not a decision that can route the agent back to retry retrieval.' },
    ],
    successMessage: 'Complete. The relevance check closes the retrieval loop — if results aren\'t good enough, the agent refines the query and tries again via search tools. This is the recursion that makes agentic RAG self-correcting. You\'ve assembled the full workflow.',
    wrongMessage: 'Not quite. The missing piece is the relevance decision — a reasoning step that asks "is what I retrieved actually useful?" and routes back to search tools if not.',
  },
]
