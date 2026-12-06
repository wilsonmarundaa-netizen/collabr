import { useEffect, useState } from 'react'
import { createGroup, fetchGroupBets, fetchGroupBetWagers, fetchGroups } from '../api/bets.js'
import WagersList from '../components/WagersList.jsx'

function MyGroups() {
	const [groups, setGroups] = useState([])
	const [selectedGroup, setSelectedGroup] = useState(null)
	const [bets, setBets] = useState([])
	const [selectedBet, setSelectedBet] = useState(null)
	const [wagers, setWagers] = useState([])
	const [isLoadingGroups, setIsLoadingGroups] = useState(true)
	const [isLoadingBets, setIsLoadingBets] = useState(false)
	const [isLoadingWagers, setIsLoadingWagers] = useState(false)
	const [error, setError] = useState('')
	const [wagersError, setWagersError] = useState('')
	const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false)
	const [isCreatingGroup, setIsCreatingGroup] = useState(false)
	const [createGroupError, setCreateGroupError] = useState('')

	useEffect(() => {
		let cancelled = false
		setIsLoadingGroups(true)
		setError('')

		fetchGroups()
			.then((loadedGroups) => {
				if (!cancelled) setGroups(loadedGroups)
			})
			.catch((requestError) => {
				if (!cancelled) setError(requestError.message)
			})
			.finally(() => {
				if (!cancelled) setIsLoadingGroups(false)
			})

		return () => {
			cancelled = true
		}
	}, [])

	useEffect(() => {
		if (!selectedGroup) {
			setBets([])
			setSelectedBet(null)
			return undefined
		}

		let cancelled = false
		setIsLoadingBets(true)
		setError('')
		setSelectedBet(null)

		fetchGroupBets(selectedGroup.id)
			.then((groupBets) => {
				if (!cancelled) setBets(groupBets)
			})
			.catch((requestError) => {
				if (!cancelled) setError(requestError.message)
			})
			.finally(() => {
				if (!cancelled) setIsLoadingBets(false)
			})

		return () => {
			cancelled = true
		}
	}, [selectedGroup])

	useEffect(() => {
		if (!selectedBet || !selectedGroup) {
			setWagers([])
			return undefined
		}

		let cancelled = false
		setIsLoadingWagers(true)
		setWagersError('')

		fetchGroupBetWagers(selectedGroup.id, selectedBet.id)
			.then((groupWagers) => {
				if (!cancelled) setWagers(groupWagers)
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
	}, [selectedBet, selectedGroup])

	async function handleCreateGroup(event) {
		event.preventDefault()
		const form = event.currentTarget
		const formData = new FormData(form)
		const groupName = formData.get('group_name')
		setIsCreatingGroup(true)
		setCreateGroupError('')

		try {
			const { group } = await createGroup(groupName)
			setGroups((currentGroups) => [group, ...currentGroups])
			setSelectedGroup(group)
			setSelectedBet(null)
			setIsCreateGroupOpen(false)
			form.reset()
		} catch (requestError) {
			setCreateGroupError(requestError.message)
		} finally {
			setIsCreatingGroup(false)
		}
	}

	return (
		<>
			<section className="page-heading">
				<div><p className="eyebrow">BETTER WITH YOUR PEOPLE</p><h1>My groups<span className="heading-period">.</span></h1></div>
				<div className='group-div'>

					<button className="button button-primary" type="button">＋ <span>Invite friends</span></button>
					<button
						className="button button-primary"
						type="button"
						onClick={() => {
							setCreateGroupError('')
							setIsCreateGroupOpen((open) => !open)
						}}
					>＋ <span>{isCreateGroupOpen ? 'Cancel' : 'Create group'}</span></button>

				</div>
				
			</section>
			{isCreateGroupOpen && (
				<form className="create-group-form" onSubmit={handleCreateGroup}>
					<label className="form-field">
						Group name
						<input name="group_name" type="text" maxLength={120} required autoFocus />
					</label>
					{createGroupError && <p className="form-error" role="alert">{createGroupError}</p>}
					<button className="button button-primary" type="submit" disabled={isCreatingGroup}>
						{isCreatingGroup ? 'Creating…' : 'Create group'}
					</button>
				</form>
			)}
			<section className="content-section">
				<div className="section-heading"><div><p className="eyebrow">YOUR INNER CIRCLES</p><h2>Groups</h2></div></div>
				{isLoadingGroups && <p className="data-message" role="status">Loading groups…</p>}
				{error && <p className="data-message form-error" role="alert">{error}</p>}
				{!isLoadingGroups && !error && groups.length === 0 && (
					<div className="empty-state"><span className="empty-mark" aria-hidden="true">◎</span><h3>Your crew goes here.</h3><p>Create a group or invite your friends to start a betting board.</p></div>
				)}
				{groups.length > 0 && (
					<div className="bet-topic-list">
						{groups.map((group) => (
							<button
								className={`bet-topic-card${selectedGroup?.id === group.id ? ' is-selected' : ''}`}
								type="button"
								key={group.id}
								aria-expanded={selectedGroup?.id === group.id}
								onClick={() => setSelectedGroup(group)}
							>
								<span className="topic-icon" aria-hidden="true">◎</span>
								<span className="topic-copy">
									<strong>{group.group_name}</strong>
									<small>Group betting board</small>
								</span>
								<span className="topic-action">View topics <span aria-hidden="true">→</span></span>
							</button>
						))}
					</div>
				)}
				{selectedGroup && (
					<section className="wagers-section">
						<div className="section-heading">
							<div><p className="eyebrow">TOPICS IN THIS GROUP</p><h2>{selectedGroup.group_name}</h2></div>
							<button className="button button-secondary" type="button" onClick={() => setSelectedGroup(null)}>Back to groups</button>
						</div>
						{isLoadingBets && <p className="data-message" role="status">Loading topics…</p>}
						{error && <p className="data-message form-error" role="alert">{error}</p>}
						{!isLoadingBets && !error && bets.length === 0 && <p className="data-message">This group has no bet topics yet.</p>}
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
										<span className="topic-copy"><strong>{bet.title}</strong><small>Bet topic</small></span>
										<span className="topic-action">View wagers <span aria-hidden="true">→</span></span>
									</button>
								))}
							</div>
						)}
						{selectedBet && (
							<section className="wagers-section">
								<div className="section-heading">
									<div><p className="eyebrow">WAGERS IN {selectedGroup.group_name.toUpperCase()}</p><h2>{selectedBet.title}</h2></div>
									<button className="button button-secondary" type="button" onClick={() => setSelectedBet(null)}>Close</button>
								</div>
								<WagersList wagers={wagers} isLoading={isLoadingWagers} error={wagersError} />
							</section>
						)}
					</section>
				)}
			</section>
		</>
	)
}

export default MyGroups
