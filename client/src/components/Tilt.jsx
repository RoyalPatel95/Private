import { useRef } from 'react';
import { canHover } from '../hooks.jsx';

/** 3D tilt that follows the mouse, with a moving light glare. Touch / reduced-motion: stays flat. */
export default function Tilt({ as: Tag = 'div', max = 9, glare = true, className = '', children, ...rest }) {
  const ref = useRef(null);
  const on = canHover();

  const move = e => {
    const el = ref.current; if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    el.style.setProperty('--ry', `${((px - 0.5) * 2 * max).toFixed(2)}deg`);
    el.style.setProperty('--rx', `${(-(py - 0.5) * 2 * max).toFixed(2)}deg`);
    el.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
    el.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
  };
  const leave = () => {
    const el = ref.current; if (!el) return;
    el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg');
  };

  return (
    <Tag ref={ref} className={`tilt ${className}`.trim()} onPointerMove={on ? move : undefined} onPointerLeave={on ? leave : undefined} {...rest}>
      {children}
      {glare && on && <span className="glare" aria-hidden="true" />}
    </Tag>
  );
}
