import './styles.css';
import React, { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import ImageComparison from '../../components/ImageCompare/ImageComparison';

const MockCode = React.lazy(() => import('../../components/MockIDE/MockCode'));
const MockDashboard = React.lazy(
  () => import('../../components/MockDashboard/mockDashboard')
);

const HEADER_PX = 72;
const SLIDE_COUNT = 3;

const AnimatedText: React.FC<{
  lines: string[];
  active: boolean;
  immediate?: boolean;
}> = ({ lines, active, immediate }) => {
  return (
    <div
      className={`big-text animated-text ${
        immediate ? 'is-immediate' : active ? 'is-visible' : 'is-hidden'
      }`}
    >
      {lines.map((line, i) => (
        <div key={i} className="text-line">
          {line}
        </div>
      ))}
    </div>
  );
};

const Landing: React.FC = () => {
  const [active, setActive] = useState(0);
  const [seen, setSeen] = useState<Record<number, boolean>>({ 0: true });
  const [startCompareAnim, setStartCompareAnim] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const lockUntilRef = useRef<number>(0);
  const touchStartYRef = useRef<number | null>(null);
  const activeRef = useRef<number>(0);
  activeRef.current = active;

  useEffect(() => {
    document.body.classList.add('landing-page-active');
    const t = window.setTimeout(() => setStartCompareAnim(true), 350);
    return () => {
      document.body.classList.remove('landing-page-active');
      window.clearTimeout(t);
    };
  }, []);

  const goTo = useCallback((nextIndex: number) => {
    const clamped = Math.max(0, Math.min(SLIDE_COUNT - 1, nextIndex));
    if (clamped === activeRef.current) return;
    lockUntilRef.current = performance.now() + 500;
    setActive(clamped);
    setSeen(s => (s[clamped] ? s : { ...s, [clamped]: true }));
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 20) return;
      const now = performance.now();
      if (now < lockUntilRef.current) {
        e.preventDefault();
        return;
      }
      if (e.deltaY > 0 && activeRef.current < SLIDE_COUNT - 1) {
        e.preventDefault();
        goTo(activeRef.current + 1);
      } else if (e.deltaY < 0 && activeRef.current > 0) {
        e.preventDefault();
        goTo(activeRef.current - 1);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        if (activeRef.current < SLIDE_COUNT - 1) {
          e.preventDefault();
          goTo(activeRef.current + 1);
        }
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        if (activeRef.current > 0) {
          e.preventDefault();
          goTo(activeRef.current - 1);
        }
      }
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    return () => {
      el.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [goTo]);

  const onTouchStart = (e: React.TouchEvent) => {
    if ((e.target as HTMLElement).closest('.image-comparison-divider')) return;
    touchStartYRef.current = e.touches[0]?.clientY ?? null;
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartYRef.current === null) return;
    const endY = e.changedTouches[0]?.clientY ?? touchStartYRef.current;
    const delta = touchStartYRef.current - endY;
    touchStartYRef.current = null;
    if (Math.abs(delta) < 40) return;
    if (delta > 0) goTo(activeRef.current + 1);
    else goTo(activeRef.current - 1);
  };

  return (
    <div
      ref={containerRef}
      className="landing-swiper fixed-under-header"
      data-header-height={HEADER_PX}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div
        className="landing-slides-track"
        style={{ transform: `translate3d(0, -${active * 100}%, 0)` }}
      >
        <section className="landing-slide">
          <div className="slide-content">
            <div className="landing-minipage">
              <div className="landing-header big-text">
                <AnimatedText
                  lines={['Bringing', 'Legacy', 'Applications', 'Back to Life']}
                  active={active === 0}
                  immediate
                />
              </div>
              <div className="minipage-visual">
                <ImageComparison startPct={98} animateOnFinish={startCompareAnim} />
              </div>
            </div>
          </div>
        </section>

        <section className="landing-slide">
          <div className="slide-content">
            <div className="landing-minipage flip-on-wide">
              <div className="landing-header big-text">
                <AnimatedText
                  lines={['Scaling', 'Services', 'to Enterprise', 'Demands']}
                  active={active === 1}
                />
              </div>
              <div className="minipage-visual">
                {seen[1] && (
                  <Suspense fallback={null}>
                    <MockCode ideVisible={active === 1} />
                  </Suspense>
                )}
              </div>
            </div>
          </div>
        </section>

        <section className="landing-slide">
          <div className="slide-content">
            <div className="landing-minipage">
              <div className="landing-header big-text">
                <AnimatedText
                  lines={['Leading', 'Optimization', 'That Delivers', 'Real Results']}
                  active={active === 2}
                />
              </div>
              <div className="minipage-visual">
                {seen[2] && (
                  <Suspense fallback={null}>
                    <MockDashboard dashboardVisible={active === 2} />
                  </Suspense>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Landing;
