const forms = [
  { color: '#8b788a', angles: [0, 72, 135, 205, 280], path: 'M0 0 C-12 -7 -25 -18 -17 -35 L-4 -44 Q15 -41 21 -23 L8 -7Z' },
  { color: '#b49780', angles: [5, 69, 146, 216, 290], path: 'M0 0 C-27 -10 -20 -32 -8 -42 C9 -51 22 -31 16 -18 Q11 -6 0 0Z' },
  { color: '#8b9a80', angles: [0, 60, 120, 180, 240, 300], path: 'M0 0 C-17 -12 -19 -29 0 -44 C19 -29 17 -12 0 0Z' },
  { color: '#729670', angles: [0, 51, 103, 154, 206, 257, 309], path: 'M0 0 C-11 -10 -26 -22 -21 -40 C-14 -56 6 -48 9 -35 Q14 -14 0 0Z' },
  { color: '#ad955d', angles: [0, 45, 90, 135, 180, 225, 270, 315], path: 'M0 0 Q-9 -13 -12 -24 Q-13 -41 0 -53 Q13 -41 12 -24 Q9 -13 0 0Z' },
] as const

function petals(formIndex: number, small: boolean) {
  const form = forms[formIndex]
  return form.angles.map((angle, index) => <g key={angle} transform={`rotate(${angle}) scale(${formIndex === 0 && index % 2 === 0 ? .8 : 1})`}>
    <path d={form.path} fill={form.color} fillOpacity=".65" stroke="#405344" strokeWidth={small ? 2 : .65}/>
    {!small && <path d="M0 -5 Q-4 -18 -2 -30" fill="none" stroke="#fcfaf5" strokeOpacity=".55" strokeWidth=".8"/>}
  </g>)
}

export function Bloom({ mood, small = false }: { mood?: number; small?: boolean }) {
  const active = mood ?? 2
  return <svg className={small ? 'bloom tiny' : 'bloom'} viewBox="-58 -58 116 116" aria-hidden="true" focusable="false">
    {small ? petals(active, true) : forms.map((_, index) =>
      <g className="bloom-layer" key={index} data-active={index === active}>{petals(index, false)}</g>)}
    <circle r={small ? 7 : 6} fill="#e6d9aa" stroke="#716345" strokeWidth=".8"/>
  </svg>
}

const paths = [
  <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/></>,
  <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 5h2m4 0h2"/></>,
  <path d="M12 6v15m0-15C9 3 6 3 3 4v14c3-1 6-1 9 3 3-4 6-4 9-3V4c-3-1-6-1-9 2Z"/>,
  <path d="M3 3v18h18M6 16l4-5 4 2 6-7"/>,
  <path d="M4 6h16M4 12h16M4 18h16M8 3v6m8 0v6m-5 0v6"/>,
]
export function NavIcon({ index }: { index: number }) {
  return <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[index]}</svg>
}
