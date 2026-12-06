import { NavLink } from 'react-router-dom'

const navigation = [
	{ label: 'Overview', path: '/' },
	{ label: 'My bets', path: '/mybets' },
	{ label: 'My groups', path: '/mygroups' },
	{ label: 'Settlements', path: '/settlements' },
]

function Aside({ user, onLogout }) {
	const username = user?.username ?? 'Account'
	const initials = username.slice(0, 2).toUpperCase()

	return (
		<aside className="sidebar" aria-label="Main navigation">
			<NavLink className="brand" to="/" aria-label="Sidebet home">
				sidebet<span>.</span>
			</NavLink>
			<p className="sidebar-label">YOUR SPACE</p>
			<nav className="sidebar-nav">
				{navigation.map(({ label, path }) => (
					<NavLink
						key={path}
						to={path}
						end={path === '/'}
						className={({ isActive }) => `nav-link${isActive ? ' is-active' : ''}`}
					>
						<span className="nav-marker" aria-hidden="true" />
						{label}
					</NavLink>
				))}
			</nav>
			<div className="sidebar-note">
				<span className="sidebar-note-mark" aria-hidden="true">✦</span>
				<p>All love. A little rivalry.</p>
				<span>18+ · Play responsibly</span>
			</div>
			<div className="profile-chip">
				<span className="avatar">{initials}</span>
				<span className="profile-copy">{username}<small>{user?.email}</small></span>
			</div>
			<button className="logout-button" type="button" onClick={onLogout}>Sign out</button>
		</aside>
	)
}

export default Aside
