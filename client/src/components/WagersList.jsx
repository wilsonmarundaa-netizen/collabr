function WagersList({ wagers, isLoading, error }) {
	if (isLoading) {
		return <p className="data-message" role="status">Loading wagers…</p>
	}

	if (error) {
		return <p className="data-message form-error" role="alert">{error}</p>
	}

	if (wagers.length === 0) {
		return <p className="data-message">No wagers have been placed on this topic yet.</p>
	}

	return (
		<div className="wager-list">
			{wagers.map((wager) => (
				<article className="wager-card" key={wager.id}>
					<div className="wager-person">
						<span className="avatar avatar-small" aria-hidden="true">
							{(wager.username || 'U').slice(0, 1).toUpperCase()}
						</span>
						<div>
							<strong>{wager.username || `User ${wager.user_id}`}</strong>
							<span>Picked {wager.prediction}</span>
						</div>
					</div>
					<dl className="wager-amounts">
						<div><dt>Stake</dt><dd>{wager.stake}</dd></div>
						<div><dt>Payout</dt><dd>{wager.payout}</dd></div>
					</dl>
				</article>
			))}
		</div>
	)
}

export default WagersList
