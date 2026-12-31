import { BAR_CLUSTERS, DOTS, PILLS, STARS, PLANETS } from './spaceBackground.data';
import './SpaceBackground.css';

function Planet({ planet }) {
  const classes = [
    'planet',
    `planet--${planet.surface}`,
    planet.cap ? 'planet--cap' : '',
    planet.hideOnMobile ? 'planet--hide-sm' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const style = {
    '--x': `${planet.x}%`,
    '--y': `${planet.y}%`,
    '--size': `${planet.size}px`,
    '--c1': planet.c1,
    '--c2': planet.c2,
    '--c3': planet.c3,
    '--glow': planet.glow,
    '--float': `${planet.floatDuration}s`,
    '--amp': `${planet.amp}px`,
    '--sway': `${planet.swayDuration}s`,
    '--sway-deg': `${planet.swayDeg}deg`,
    '--spin': `${planet.spinDuration}s`,
    '--delay': `-${planet.delay}s`,
    ...(planet.ring && { '--ring': planet.ring, '--tilt': `${planet.tilt}deg` }),
  };

  return (
    <div className={classes} style={style}>
      {planet.ring && <span className="planet__ring planet__ring--back" />}
      <div className="planet__body">
        <div className="planet__surface" />
      </div>
      {planet.ring && <span className="planet__ring planet__ring--front" />}
    </div>
  );
}

export default function SpaceBackground() {
  return (
    <div className="space-bg" aria-hidden="true">
      <div className="space-bg__pills">
        {PILLS.map((p) => (
          <span
            key={p.id}
            className="pill"
            style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.w, height: p.h }}
          />
        ))}
      </div>

      <div className="space-bg__bars">
        {BAR_CLUSTERS.map((c) => (
          <div
            key={c.id}
            className={`bars bars--${c.side}${c.hideOnMobile ? ' bars--hide-sm' : ''}`}
            style={{ top: `${c.y}%` }}
          >
            {c.widths.map((w, i) => (
              <span key={i} className="bar" style={{ '--w': `${w}px` }} />
            ))}
          </div>
        ))}
      </div>

      <div className="space-bg__dots">
        {DOTS.map((d) => (
          <span
            key={d.id}
            className="dot"
            style={{
              left: `${d.x}%`,
              top: `${d.y}%`,
              '--s': `${d.size}px`,
              '--c': d.color,
              '--o': d.opacity,
              '--d': `${d.duration}s`,
              '--delay': `-${d.delay}s`,
            }}
          />
        ))}
      </div>

      <div className="space-bg__stars">
        {STARS.map((s) => (
          <span
            key={s.id}
            className={`star${s.glow ? ' star--glow' : ''}`}
            style={{
              left: `${s.x}%`,
              top: `${s.y}%`,
              '--s': `${s.size}px`,
              '--c': s.color,
              '--o-min': s.minOpacity,
              '--o-max': s.maxOpacity,
              '--d': `${s.duration}s`,
              '--delay': `-${s.delay}s`,
            }}
          />
        ))}
      </div>

      <div className="space-bg__planets">
        {PLANETS.map((planet) => (
          <Planet key={planet.id} planet={planet} />
        ))}
      </div>
    </div>
  );
}