export function FrameworkIcon({ vue }: { vue: boolean }) {
  return vue ? (
    <svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#41b883" d="M0 2h5l7 12L19 2h5L12 23z" />
      <path fill="#35495e" d="M5 2h4l3 5 3-5h4l-7 12z" />
    </svg>
  ) : (
    <svg width="20" height="20" viewBox="-12 -11 24 22" fill="none" stroke="#09a9df" aria-hidden="true">
      <circle r="2" fill="#09a9df" stroke="none" />
      {[0,60,120].map(angle => <ellipse key={angle} rx="11.3" ry="4.3" transform={`rotate(${angle})`} />)}
    </svg>
  )
}

export function GitHub() {
  return <svg width="19" height="19" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
    <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38v-1.49c-2.23.48-2.7-.95-2.7-.95-.36-.93-.89-1.17-.89-1.17-.73-.5.05-.49.05-.49.8.06 1.23.83 1.23.83.72 1.23 1.88.88 2.34.67.07-.52.28-.88.51-1.08-1.78-.2-3.65-.89-3.65-3.96 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.22 2.2.82a7.7 7.7 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.28.82 2.15 0 3.08-1.87 3.75-3.66 3.95.29.25.55.74.55 1.49v2.21c0 .21.15.46.55.38A8 8 0 0 0 8 0Z"/>
  </svg>
}
