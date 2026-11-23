export function SceneBackdrop() {
  return (
    <div className="scene-backdrop" aria-hidden="true">
      <div className="scene-sun"><span className="scene-sun-core" /></div>
      <div className="scene-cloud scene-cloud--1" />
      <div className="scene-cloud scene-cloud--2" />
      <div className="scene-cloud scene-cloud--3" />
      <div className="scene-rainbow" />
      <span className="scene-float scene-float--1">⭐</span>
      <span className="scene-float scene-float--2">🦋</span>
      <span className="scene-float scene-float--3">🫧</span>
      <span className="scene-float scene-float--4">✨</span>
      <span className="scene-float scene-float--5">🌸</span>
      <svg className="scene-hills" viewBox="0 0 1440 320" preserveAspectRatio="none">
        <path d="M0 190 Q240 90 480 190 T960 190 T1440 190 L1440 320 L0 320 Z" fill="#dcefdc" opacity="0.55" />
        <path d="M0 250 Q300 150 620 250 T1240 245 T1440 235 L1440 320 L0 320 Z" fill="#cfe6cf" opacity="0.6" />
        <path d="M0 300 Q360 230 720 295 T1440 285 L1440 320 L0 320 Z" fill="#b9d9c2" opacity="0.55" />
      </svg>
    </div>
  )
}
