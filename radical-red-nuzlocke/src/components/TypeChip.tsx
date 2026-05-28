interface TypeChipProps {
  type: string
  small?: boolean
}

const TYPE_COLORS: Record<string, string> = {
  fire: 'bg-red-500 text-white',
  water: 'bg-blue-500 text-white',
  grass: 'bg-green-500 text-white',
  electric: 'bg-yellow-500 text-black',
  psychic: 'bg-pink-500 text-white',
  ice: 'bg-cyan-500 text-white',
  dragon: 'bg-violet-500 text-white',
  dark: 'bg-gray-800 text-white',
  fighting: 'bg-orange-500 text-white',
  poison: 'bg-purple-500 text-white',
  ground: 'bg-amber-600 text-white',
  flying: 'bg-blue-400 text-white',
  bug: 'bg-lime-500 text-white',
  rock: 'bg-neutral-400 text-white',
  ghost: 'bg-violet-700 text-white',
  steel: 'bg-slate-400 text-white',
  normal: 'bg-gray-400 text-white',
  fairy: 'bg-pink-300 text-gray-800',
}

export function TypeChip({ type, small = false }: TypeChipProps) {
  const colors = TYPE_COLORS[type.toLowerCase()] ?? 'bg-gray-600 text-white'
  return (
    <span
      className={`inline-block rounded px-2 font-semibold uppercase tracking-wide ${small ? 'py-0.5 text-xs' : 'py-1 text-xs'} ${colors}`}
    >
      {type}
    </span>
  )
}
