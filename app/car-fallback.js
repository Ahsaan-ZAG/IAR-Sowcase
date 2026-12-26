import { useId } from 'react';

export default function CarFallback({ view, color }) {
  const id = useId();
  const paint = `url(#${id})`;
  return <div className="studio-fallback">
    <svg viewBox="0 0 480 245" aria-hidden="true">
      <defs><linearGradient id={id} x2="0" y2="1"><stop offset="0" stopColor={color}/><stop offset=".5" stopColor={color}/><stop offset="1" stopColor="#141b28"/></linearGradient></defs>
      <ellipse cx="240" cy="190" rx="170" ry="14" fill="#02050a" opacity=".6"/>
      {view === 4 ? <g>
        <path d="M110 75 Q70 88 70 121 Q70 155 110 170 L366 170 Q410 162 410 121 Q410 82 366 75Z" fill={paint} stroke="#aabbd2"/>
        <path d="M155 85 L280 86 L328 121 L280 160 L155 159 L125 121Z" fill="#17283a" stroke="#6f8199"/>
        <path d="M166 93 L258 93 L257 151 L166 151Z" fill={color}/>
        <path d="M385 83 L399 98 M385 162 L399 147" stroke="#c4e5ff" strokeWidth="6"/>
      </g> : view === 1 || view === 3 ? <g>
        <path d="M148 122 L174 83 Q185 70 211 70 L272 70 Q296 72 310 89 L333 122Z" fill="#1a283a" stroke={color} strokeWidth="5"/>
        <path d="M104 173 L111 134 Q121 122 145 117 L334 117 Q358 121 369 135 L377 173 Q371 188 355 190 L125 190 Q110 188 104 173Z" fill={paint} stroke="#aabbd2"/>
        <path d="M124 146 L181 141 M299 141 L356 146" stroke={view === 3 ? '#ff5260' : '#bde4ff'} strokeWidth="8"/>
        <path d="M178 169 H302" stroke="#0b121c" strokeWidth="12"/>
      </g> : <g>
        <path d="M55 158 Q58 140 87 134 L141 127 Q177 84 223 82 L267 82 Q304 85 343 124 L394 134 Q424 141 427 165 L417 182 L66 182Z" fill={paint} stroke="#aabbd2"/>
        <path d="M162 126 Q194 93 222 93 L263 93 Q295 94 323 126Z" fill="#17283a" stroke="#8499b2"/>
        <path d="M235 94 L237 125" stroke={color} strokeWidth="5"/>
        <path d="M81 145 L106 142" stroke="#ff5260" strokeWidth="6"/><path d="M377 141 L408 148" stroke="#bde4ff" strokeWidth="6"/>
        {[126, 350].map(x => <g key={x}><circle cx={x} cy="176" r="27" fill="#10141c" stroke="#53637a" strokeWidth="3"/><circle cx={x} cy="176" r="15" fill="#9aadc4"/><circle cx={x} cy="176" r="6" fill="#3b495b"/></g>)}
        {view === 0 && <path d="M411 150 L441 163 L427 179 L392 179" fill={color} stroke="#aabbd2"/>}
      </g>}
    </svg>
    <span>2D colour preview · Live 3D needs WebGL</span>
  </div>;
}
