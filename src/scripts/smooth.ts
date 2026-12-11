import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  // Lenis starts its own frame loop from the constructor when autoRaf is set.
  // oxlint-disable-next-line no-new
  new Lenis({ autoRaf: true, lerp: 0.09, anchors: true, allowNestedScroll: true });
}
