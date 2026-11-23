interface Props {
  message: string
  badgeTitle?: string
  badgeIcon?: string
}

export function RewardToast({ message, badgeTitle, badgeIcon }: Props) {
  return (
    <div className="reward-toast" role="status">
      <span className="reward-sticker" aria-hidden>{badgeIcon ?? '⭐'}</span>
      <span className="reward-copy">
        <strong>{message}</strong>
        {badgeTitle && <span className="reward-badge">{badgeTitle}</span>}
      </span>
      <span className="reward-sparkles" aria-hidden>✦</span>
    </div>
  )
}
