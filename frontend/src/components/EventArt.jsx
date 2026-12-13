/** One original illustration per category, so no image field is needed. */
const ART = {
  concert: <><rect width="320" height="140" fill="#2A1F5C" /><path d="M60 0L20 140H130Z M260 0L190 140H300Z" fill="#fff" opacity=".12" /><g fill="#FFC857"><circle cx="135" cy="100" r="14" /><circle cx="185" cy="90" r="14" /><path d="M145 100V45L199 33V90H193V47L151 56V100Z" /></g></>,
  conference: <><rect width="320" height="140" fill="#0F4C5C" /><rect x="90" y="18" width="140" height="68" rx="4" fill="#E8F1F2" /><path d="M106 68L135 48L162 58L210 32" stroke="#0F4C5C" strokeWidth="5" fill="none" /><g fill="#7FB7BE">{[60, 110, 160, 210, 260].map((x, i) => <circle key={x} cx={x} cy={i % 2 ? 126 : 120} r="14" />)}</g></>,
  sports: <><rect width="320" height="140" fill="#1F6B3A" /><g stroke="#fff" strokeWidth="3" fill="none" opacity=".6"><path d="M160 0V140" /><circle cx="160" cy="70" r="42" /><path d="M0 30H40V110H0 M320 30H280V110H320" /></g><circle cx="160" cy="70" r="18" fill="#fff" /><path d="M160 61L169 68L165 78H155L151 68Z" fill="#16182B" /></>,
  theatre: <><rect width="320" height="140" fill="#1C1420" /><ellipse cx="160" cy="118" rx="80" ry="14" fill="#FFE9B0" /><path d="M145 0H175L225 118H95Z" fill="#FFE9B0" opacity=".25" /><path d="M0 0H75Q50 70 80 140H0Z M320 0H245Q270 70 240 140H320Z" fill="#8E1F35" /></>,
}

export default function EventArt({ category, className }) {
  return (
    <svg data-testid={`art-${category}`} viewBox="0 0 320 140" preserveAspectRatio="xMidYMid slice"
      aria-hidden="true" className={`block ${className}`}>
      {ART[category]}
    </svg>
  )
}
