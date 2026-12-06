import { Link, useOutletContext } from 'react-router-dom'

const stats = [
	{ label: 'Active bets', value: '—', note: 'The action is on' },
	{ label: 'Total on the line', value: '$—', note: 'Across your groups' },
	{ label: 'Your bets', value: '—', note: 'A side worth taking' },
	{ label: 'Pending settlement', value: '$—', note: 'All squared up' },
]

function Home() {
	const { openCreateBet } = useOutletContext()

	return (
		<>
			<section className="page-heading">
				<div>
					<p className="eyebrow">A little friendly competition goes a long way.</p>
					<h1>Let’s make it interesting<span className="heading-period">.</span></h1>
				</div>
				<button className="button button-primary" type="button" onClick={openCreateBet}>＋ <span>Create a bet</span></button>
			</section>

			<section className="welcome-banner">
				<div className="welcome-copy">
					<p className="eyebrow eyebrow-green">GOOD FRIENDS. GREAT STAKES.</p>
					<h2>Your hot takes.<br />A little skin in the game.</h2>
					<p>Make a bet, rally your friends, and let the best side win.</p>
					<Link className="text-link" to="/mybets">Explore your bets <span aria-hidden="true">↗</span></Link>
				</div>
				<div className="welcome-art" aria-hidden="true"><span className="art-ring" /><span className="art-card art-card-w">W</span><span className="art-card art-card-dollar">$</span></div>
			</section>

			<section className="stats-grid" aria-label="Betting summary">
				{stats.map((stat) => (
					<article className="stat-card" key={stat.label}>
						<span className="stat-label">{stat.label}</span>
						<strong>{stat.value}</strong>
						<span className="stat-note">{stat.note}</span>
					</article>
				))}
			</section>

			<section className="content-grid">
				<div className="content-section">
					<div className="section-heading">
						<div><p className="eyebrow">THE BOARD</p><h2>The betting board</h2></div>
						<Link className="text-link" to="/mybets">View all <span aria-hidden="true">↗</span></Link>
					</div>
					<div className="empty-state">
						<span className="empty-mark" aria-hidden="true">✳</span>
						<h3>Your first bet starts here.</h3>
						<p>Get the conversation started with your crew.</p>
						<button className="button button-secondary" type="button" onClick={openCreateBet}>Create a bet</button>
					</div>
				</div>
				<aside className="activity-panel">
					<div className="section-heading"><div><p className="eyebrow">YOUR CREW</p><h2>Recent activity</h2></div></div>
					<p className="panel-placeholder">Your friends’ latest bets and updates will show up here.</p>
					<Link className="text-link" to="/mygroups">Browse groups <span aria-hidden="true">↗</span></Link>
				</aside>
			</section>
		</>
	)
}

export default Home
