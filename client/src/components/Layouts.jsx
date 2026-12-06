import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import Aside from './Aside.jsx'
import { Modal } from './Modal.jsx'
import { createBet, fetchGroups } from '../api/bets.js'
import { useAuth } from '../context/AuthContext.jsx'

const pageNames = {
	'/': 'Overview',
	'/mybets': 'My bets',
	'/mygroups': 'My groups',
	'/settlements': 'Settlements',
}

function Layouts() {
	const { pathname } = useLocation()
	const { user, logout } = useAuth()
	const pageName = pageNames[pathname] ?? 'Your space'
	const [isCreateBetOpen, setIsCreateBetOpen] = useState(false)
	const [groups, setGroups] = useState([])
	const [groupsError, setGroupsError] = useState('')
	const [createError, setCreateError] = useState('')
	const [isSubmitting, setIsSubmitting] = useState(false)
	const [betRefreshKey, setBetRefreshKey] = useState(0)

	function closeCreateBet() {
		setIsCreateBetOpen(false)
	}

	useEffect(() => {
		if (!isCreateBetOpen) return

		let cancelled = false
		setGroupsError('')

		fetchGroups()
			.then((loadedGroups) => {
				if (!cancelled) setGroups(loadedGroups)
			})
			.catch((error) => {
				if (!cancelled) setGroupsError(error.message)
			})

		return () => {
			cancelled = true
		}
	}, [isCreateBetOpen])

	async function handleCreateBet(topic) {
		setIsSubmitting(true)
		setCreateError('')

		try {
			await createBet(topic)
			setBetRefreshKey((key) => key + 1)
			closeCreateBet()
			return true
		} catch (error) {
			setCreateError(error.message)
			return false
		} finally {
			setIsSubmitting(false)
		}
	}

	return (
		<div className="app-shell">
			<Aside user={user} onLogout={logout} />
			<div className="main-column">
				<header className="topbar">
					<span className="mobile-brand">sidebet<span>.</span></span>
					<div className="breadcrumbs"><span>Your space</span><span aria-hidden="true">/</span><strong>{pageName}</strong></div>
					<div className="topbar-right">
						<span className="tagline">Just friends. Just friendly bets.</span>
						<button className="icon-button" type="button" aria-label="Notifications">
							<span className="notification-dot" />
							<span aria-hidden="true">♧</span>
						</button>
						<span className="avatar avatar-small">{user?.username?.slice(0, 2).toUpperCase() ?? 'U'}</span>
					</div>
				</header>
				<nav className="mobile-nav" aria-label="Main navigation">
					<NavLinks />
				</nav>
				<main className="page-content">
					<Outlet context={{
						openCreateBet: () => {
							setCreateError('')
							setIsCreateBetOpen(true)
						},
						betRefreshKey
					}} />
				</main>
			</div>
			<Modal
				isOpen={isCreateBetOpen}
				onClose={closeCreateBet}
				onSubmit={handleCreateBet}
				groups={groups}
				groupsError={groupsError}
				submitError={createError}
				isSubmitting={isSubmitting}
			/>
		</div>
	)
}

function NavLinks() {
	const links = [
		{ label: 'Overview', path: '/' },
		{ label: 'My bets', path: '/mybets' },
		{ label: 'My groups', path: '/mygroups' },
		{ label: 'Settlements', path: '/settlements' },
	]

	return links.map(({ label, path }) => (
		<NavLink
			key={path}
			to={path}
			end={path === '/'}
			className={({ isActive }) => `mobile-nav-link${isActive ? ' is-active' : ''}`}
		>
			{label}
		</NavLink>
	))
}

export default Layouts
