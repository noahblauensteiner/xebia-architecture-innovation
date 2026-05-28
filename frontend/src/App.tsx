import { useState } from 'react'
import { Routes, Route, useNavigate } from 'react-router-dom'
import '@xyflow/react/dist/style.css'

import { WelcomeScreen } from './components/WelcomeScreen'
import { ChallengeScreen } from './components/ChallengeScreen'
import { AgenticGame } from './components/AgenticGame'
import { DesignScreen } from './components/DesignScreen'
import { CleanArchitectureGame } from './components/CleanArchitectureGame'
import { HitsterGame } from './components/HitsterGame'

function Home() {
  const navigate = useNavigate()
  const [useNewArch, setUseNewArch] = useState(true)
  return (
    <WelcomeScreen
      onStart={() => navigate('/design')}
      onChallenge={() => navigate(useNewArch ? '/architecture' : '/hexagonal')}
      onAgentic={() => navigate('/agentic')}
      onHitster={() => navigate('/hitster')}
      onKotlinConfClick={() => setUseNewArch(v => !v)}
    />
  )
}

export default function App() {
  const navigate = useNavigate()
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/architecture" element={<CleanArchitectureGame />} />
      <Route path="/hexagonal" element={<ChallengeScreen onExit={() => navigate('/')} />} />
      <Route path="/agentic" element={<AgenticGame onExit={() => navigate('/')} onDrawOwn={() => navigate('/design')} />} />
      <Route path="/design" element={<DesignScreen />} />
      <Route path="/hitster" element={<HitsterGame onExit={() => navigate('/')} />} />
    </Routes>
  )
}
