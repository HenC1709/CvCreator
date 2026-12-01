export default function BannerArt() {
  return <svg className="banner-art" viewBox="0 0 320 154" fill="none" aria-hidden="true" focusable="false">
    <defs>
      <pattern id="art-dots" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#997bd8" opacity=".36"/></pattern>
      <linearGradient id="art-sheet" x2="1" y2="1"><stop stopColor="#faf8ff"/><stop offset="1" stopColor="#eae0fc"/></linearGradient>
    </defs>
    <ellipse cx="200" cy="143" rx="105" ry="12" fill="#71539a" opacity=".09"/>
    <path d="M4 154a190 190 0 0 1 312-132M20 154A176 176 0 0 1 320 37M38 154A160 160 0 0 1 320 55" stroke="#ab8dde" opacity=".32"/>
    <rect x="80" y="22" width="128" height="109" fill="url(#art-dots)" />
    <g transform="translate(128 20) rotate(-14 45 60)" strokeLinejoin="round">
      <path d="M2 6h82a4 4 0 0 1 4 4v108a4 4 0 0 1-4 4H2a4 4 0 0 1-4-4V10a4 4 0 0 1 4-4Z" fill="#ae8ddc" stroke="#8772a7" strokeWidth="1.4"/>
      <rect x="4" y="1" width="90" height="115" rx="4" fill="#d9c9ee" stroke="#977fb6" strokeWidth="1.4"/>
    </g>
    <g transform="translate(151 17) rotate(10 46 57)" strokeLinejoin="round">
      <path d="M4 0h66l20 19v95a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4Z" fill="url(#art-sheet)" stroke="#8b75aa" strokeWidth="1.5"/>
      <path d="M70 0v16a3 3 0 0 0 3 3h17" fill="#d0b9e9" stroke="#8b75aa" strokeWidth="1.5"/>
      <rect x="12" y="16" width="22" height="25" rx="3" fill="#d4bfed"/><circle cx="23" cy="24" r="4.4" fill="#8f6cb5"/><path d="M15 37a8 8 0 0 1 16 0" fill="#8f6cb5"/>
      <g strokeLinecap="round"><path d="M42 24h18M42 31h27" stroke="#a689c4" strokeWidth="3.5"/><path d="M13 51h62M13 77h62" stroke="#ccbbdf"/><path d="M13 59h23M13 85h27" stroke="#a186bc" strokeWidth="3.5"/><path d="M13 66h54M13 93h46M13 100h37" stroke="#c3afd7" strokeWidth="2.4"/></g>
    </g>
    <g transform="translate(235 86) rotate(9)"><rect x="1" y="3" width="36" height="36" rx="10" fill="#8e75af" opacity=".18"/><rect width="36" height="36" rx="10" fill="#cbf2dc" stroke="#799c8a" strokeWidth="1.4"/><path d="m10 18 6 6 11-13" stroke="#447151" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/></g>
    <path d="m103 38 2.5 7.5 7.5 2.5-7.5 2.5-2.5 7.5-2.5-7.5-7.5-2.5 7.5-2.5ZM268 25l1.8 5.2L275 32l-5.2 1.8L268 39l-1.8-5.2L261 32l5.2-1.8Z" fill="#8664ad"/>
    <circle cx="278" cy="66" r="2.5" fill="#9d80c3"/>
  </svg>
}
