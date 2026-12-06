import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { fetchBetWagers, fetchBets } from '../api/bets.js'
import WagersList from '../components/WagersList.jsx'

function MyBets() {
	const { openCreateBet, betRefreshKey } = useOutletContext()
	const [bets, setBets] = useState([])
	const [selectedBet, setSelectedBet] = useState(null)
	const [wagers, setWagers] = useState([])
	const [isLoading, setIsLoading] = useState(true)
	const [isLoadingWagers, setIsLoadingWagers] = useState(false)
	const [error, setError] = useState('')
	const [wagersError, setWagersError] = useState('')

	useEffect(() => {
		let cancelled = false
		setIsLoading(true)
		setError('')

		fetchBets()
			.then((loadedBets) => {
				if (!cancelled) setBets(loadedBets)
			})
			.catch((requestError) => {
				if (!cancelled) setError(requestError.message)
			})
			.finally(() => {
				if (!cancelled) setIsLoading(false)
			})

		return () => {
			cancelled = true
		}
	}, [betRefreshKey])

	useEffect(() => {
		if (!selectedBet) {
			setWagers([])
			return undefined
		}

		let cancelled = false
		setIsLoadingWagers(true)
		setWagersError('')

		fetchBetWagers(selectedBet.id)
			.then((loadedWagers) => {
				if (!cancelled) setWagers(loadedWagers)
			})
			.catch((requestError) => {
				if (!cancelled) setWagersError(requestError.message)
			})
			.finally(() => {
				if (!cancelled) setIsLoadingWagers(false)
			})

		return () => {
			cancelled = true
		}
	}, [selectedBet])

	return (
		<>
			<section className="page-heading">
				<div><p className="eyebrow">YOUR PICKS, YOUR PEOPLE</p><h1>My bets<span className="heading-period">.</span></h1></div>
				<button className="button button-primary" type="button" onClick={openCreateBet}>＋ <span>Create a bet</span></button>
			</section>
			<section className="content-section">
				<div className="section-heading"><div><p className="eyebrow">THE BETTING BOARD</p><h2>Bet topics</h2></div><span className="live-indicator">Live with your crew</span></div>
				{isLoading && <p className="data-message" role="status">Loading bet topics…</p>}
				{error && <p className="data-message form-error" role="alert">{error}</p>}
				{!isLoading && !error && bets.length === 0 && (
					<div className="empty-state">
						<span className="empty-mark" aria-hidden="true">✳</span>
						<h3>No topics here yet.</h3>
						<p>Create a topic for your group, then everyone can add a wager.</p>
						<button className="button button-secondary" type="button" onClick={openCreateBet}>Start a topic</button>
					</div>
				)}
				{bets.length > 0 && (
					<div className="bet-topic-list">
						{bets.map((bet) => (
							<button
								className={`bet-topic-card${selectedBet?.id === bet.id ? ' is-selected' : ''}`}
								type="button"
								key={bet.id}
								aria-expanded={selectedBet?.id === bet.id}
								onClick={() => setSelectedBet(bet)}
							>
								<span className="topic-icon" aria-hidden="true">✳</span>
								<span className="topic-copy">
									<strong>{bet.title}</strong>
									<small>{bet.group_name || 'Group'}</small>
								</span>
								<span className="topic-action">View wagers <span aria-hidden="true">→</span></span>
							</button>
						))}
					</div>
				)}
				{selectedBet && (
					<section className="wagers-section" aria-labelledby="selected-bet-title">
						<div className="section-heading">
							<div><p className="eyebrow">WAGERS ON THIS TOPIC</p><h2 id="selected-bet-title">{selectedBet.title}</h2></div>
							<button className="button button-secondary" type="button" onClick={() => setSelectedBet(null)}>Close</button>
						</div>
						<WagersList wagers={wagers} isLoading={isLoadingWagers} error={wagersError} />
					</section>
				)}
			</section>
		</>
	)
}

export default MyBets