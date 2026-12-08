/** Ink cancellation shared by the postcard and its gallery miniature. */
export function Postmark() {
  return (
    <svg className="postcard-mark" viewBox="0 0 146 68" fill="none" stroke="currentColor" aria-hidden="true" focusable="false">
      <circle cx="34" cy="34" r="29" strokeWidth="2" />
      <circle cx="34" cy="34" r="24.5" strokeDasharray="2 2.5" />
      <path d="m18 34 33-12-12 24-7-10-14-2Zm14 2 19-14" strokeWidth="2" strokeLinejoin="round" />
      {[20, 29, 38, 47].map(y => (
        <path key={y} d={`M60 ${y}c14-10 23 9 37 0s23 9 45-2`} strokeWidth="1.8" />
      ))}
    </svg>
  )
}
