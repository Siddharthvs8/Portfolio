import { Component, lazy, Suspense, useCallback, useEffect, useState, type ReactNode } from "react";

const TechnologyScene = lazy(() => import("./TechnologyScene"));

function StaticStructure() {
  return (
    <div className="static-structure" aria-hidden="true">
      <i />
      <i />
      <i />
    </div>
  );
}

class SceneBoundary extends Component<
  { children: ReactNode; onFailure: () => void },
  { failed: boolean }
> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override componentDidCatch() {
    this.props.onFailure();
  }

  override render() {
    return this.state.failed ? <StaticStructure /> : this.props.children;
  }
}

export function Scene({
  enabled,
  intensity,
  onReady,
}: {
  enabled: boolean;
  intensity: number;
  onReady?: () => void;
}) {
  const [supported, setSupported] = useState(false);
  const [warmed, setWarmed] = useState(false);

  const finish = useCallback(() => {
    setWarmed(true);
    onReady?.();
  }, [onReady]);

  useEffect(() => {
    let webgl = false;
    try {
      const canvas = document.createElement("canvas");
      webgl = Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
    } catch {
      webgl = false;
    }
    setSupported(webgl);
    setWarmed(false);
    if (!enabled || !webgl) finish();
  }, [enabled, finish]);

  return (
    <div className="hero-scene" data-scene-ready={warmed ? "true" : undefined}>
      <SceneBoundary onFailure={finish}>
        {supported && enabled ? (
          <Suspense fallback={<StaticStructure />}>
            <TechnologyScene intensity={intensity} onReady={finish} />
          </Suspense>
        ) : (
          <StaticStructure />
        )}
      </SceneBoundary>
      <div className="scene-caption">
        <span>TECHNOLOGY</span>
        <span>EDUCATION</span>
        <span>INNOVATION</span>
      </div>
    </div>
  );
}
