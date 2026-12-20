import React, { useEffect, useMemo, useState } from 'react'
import ThreeScene from './ThreeScene'
import {
  LayoutDashboard, Users, Armchair, MapPin, Sparkles,
  Settings, Bell, Search, Plus, ArrowUpRight,
  CalendarDays, Activity, ChevronRight, Trash2, Pencil,
  X, RefreshCw
} from 'lucide-react'
import './App.css'

const API = 'https://vivaahverse-backend-eh29.onrender.com/api'

export default function App() {
  const [active, setActive] = useState('Dashboard')
  const [search, setSearch] = useState('')
  const [guests, setGuests] = useState([])
  const [tables, setTables] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [guestForm, setGuestForm] = useState({
    name: '', phone: '', family: '', members: 1, rsvp: 'Pending'
  })
  const [tableForm, setTableForm] = useState({
    name: '', capacity: 10, area: 'General'
  })
  const [editingId, setEditingId] = useState(null)
  const [showGuestForm, setShowGuestForm] = useState(false)
  const [showTableForm, setShowTableForm] = useState(false)

  const menu = [
    { name: 'Dashboard', icon: LayoutDashboard },
    { name: 'Guest Management', icon: Users },
    { name: 'Table Management', icon: Armchair },
    { name: '3D Venue Studio', icon: MapPin },
  ]

  async function loadData() {
    setLoading(true)
    setError('')
    try {
      const [guestResponse, tableResponse] = await Promise.all([
        fetch(`${API}/guests`),
        fetch(`${API}/tables`)
      ])
      if (!guestResponse.ok || !tableResponse.ok) {
        throw new Error('Backend se data load nahi hua.')
      }
      const guestData = await guestResponse.json()
      const tableData = await tableResponse.json()
      setGuests(guestData)
      setTables(tableData)
    } catch (err) {
      setError('Backend connect nahi ho raha. Check karo ki port 5050 par server chalu hai.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const totalGuests = guests.reduce((sum, guest) => sum + Number(guest.members || 1), 0)
  const confirmedGuests = guests
    .filter(guest => guest.rsvp === 'Confirmed')
    .reduce((sum, guest) => sum + Number(guest.members || 1), 0)
  const totalChairs = tables.reduce((sum, table) => sum + Number(table.capacity || 0), 0)
  const availableSeats = Math.max(0, totalChairs - confirmedGuests)
  const occupancy = totalChairs ? Math.min(100, Math.round(confirmedGuests / totalChairs * 100)) : 0

  const filteredGuests = useMemo(() => {
    const term = search.toLowerCase()
    return guests.filter(g =>
      `${g.name} ${g.phone} ${g.family} ${g.rsvp}`.toLowerCase().includes(term)
    )
  }, [guests, search])

  const filteredTables = useMemo(() => {
    const term = search.toLowerCase()
    return tables.filter(t =>
      `${t.name} ${t.area}`.toLowerCase().includes(term)
    )
  }, [tables, search])

  function resetGuestForm() {
    setGuestForm({ name: '', phone: '', family: '', members: 1, rsvp: 'Pending' })
    setEditingId(null)
    setShowGuestForm(false)
  }

  async function saveGuest(e) {
    e.preventDefault()
    setError('')
    try {
      const response = await fetch(
        editingId ? `${API}/guests/${editingId}` : `${API}/guests`,
        {
          method: editingId ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...guestForm,
            members: Number(guestForm.members)
          })
        }
      )
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Guest save nahi hua.')
      resetGuestForm()
      await loadData()
    } catch (err) {
      setError(err.message)
    }
  }

  function editGuest(guest) {
    setGuestForm({
      name: guest.name || '',
      phone: guest.phone || '',
      family: guest.family || '',
      members: guest.members || 1,
      rsvp: guest.rsvp || 'Pending'
    })
    setEditingId(guest.id)
    setShowGuestForm(true)
  }

  async function deleteGuest(id) {
    if (!window.confirm('Kya aap is guest ko delete karna chahte hain?')) return
    try {
      const response = await fetch(`${API}/guests/${id}`, { method: 'DELETE' })
      if (!response.ok) throw new Error('Guest delete nahi hua.')
      await loadData()
    } catch (err) {
      setError(err.message)
    }
  }

  async function saveTable(e) {
    e.preventDefault()
    setError('')
    try {
      const response = await fetch(`${API}/tables`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...tableForm,
          capacity: Number(tableForm.capacity)
        })
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Table save nahi hua.')
      setTableForm({ name: '', capacity: 10, area: 'General' })
      setShowTableForm(false)
      await loadData()
    } catch (err) {
      setError(err.message)
    }
  }

  async function deleteTable(id) {
    if (!window.confirm('Kya aap is table ko delete karna chahte hain?')) return
    try {
      const response = await fetch(`${API}/tables/${id}`, { method: 'DELETE' })
      if (!response.ok) throw new Error('Table delete nahi hua.')
      await loadData()
    } catch (err) {
      setError(err.message)
    }
  }

  const stats = [
    { label: 'Total Guests', value: totalGuests, detail: `${guests.length} guest entries`, icon: Users },
    { label: 'Total Tables', value: tables.length, detail: 'Tables added', icon: Armchair },
    { label: 'Confirmed Guests', value: confirmedGuests, detail: 'Expected attendees', icon: Activity },
    { label: 'Available Seats', value: availableSeats, detail: `${totalChairs} total chairs`, icon: Sparkles },
  ]

  return (
    <div className="royal-app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-symbol">✦</div>
          <div><h2>VIVAAHVERSE</h2><span>AI WEDDING EXPERIENCE</span></div>
        </div>

        <div className="side-label">WORKSPACE</div>
        <nav className="side-menu">
          {menu.map(item => {
            const Icon = item.icon
            return (
              <button key={item.name}
                className={`side-link ${active === item.name ? 'active' : ''}`}
                onClick={() => { setActive(item.name); setSearch('') }}>
                <Icon size={19} />
                <span>{item.name}</span>
                {active === item.name && <ChevronRight size={16} />}
              </button>
            )
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="ai-mini">
            <Sparkles size={20} />
            <b>AI Assistant</b>
            <p>Your intelligent seating partner.</p>
          </div>
          <button className="side-link"><Settings size={19} /> Settings</button>
          <div className="profile">
            <div className="avatar">V</div>
            <div><b>Wedding Admin</b><span>Event Manager</span></div>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb"><span>Workspace</span><b>/</b>{active}</div>
          <div className="top-actions">
            <div className="search-box">
              <Search size={17} />
              <input placeholder="Search anything..." value={search}
                onChange={e => setSearch(e.target.value)} />
            </div>
            <button className="icon-btn" onClick={loadData} title="Refresh data">
              <RefreshCw size={18}/>
            </button>
            <button className="icon-btn"><Bell size={19}/></button>
            <div className="top-avatar">V</div>
          </div>
        </header>

        <div className="content">
          <div className="welcome-row">
            <div>
              <div className="eyebrow">✦ YOUR CELEBRATION, PERFECTLY PLANNED</div>
              <h1>{active === 'Dashboard' ? 'Wedding Command Center' : active}</h1>
              <p>Every guest matters. Every seat has a story.</p>
            </div>
            {active === 'Guest Management' && (
              <button className="gold-button" onClick={() => {
                setEditingId(null)
                setGuestForm({ name: '', phone: '', family: '', members: 1, rsvp: 'Pending' })
                setShowGuestForm(true)
              }}><Plus size={17}/> Add Guest</button>
            )}
            {active === 'Table Management' && (
              <button className="gold-button" onClick={() => setShowTableForm(true)}>
                <Plus size={17}/> Add Table
              </button>
            )}
          </div>

          {error && <div className="app-alert">{error}</div>}
          {loading && <p className="app-message">Loading your wedding data...</p>}

          {active === 'Dashboard' && !loading && (
            <>

<div className="hero-animation">
  <div>
    <span className="eyebrow">✦ WELCOME TO VIVAAHVERSE</span>
    <h2>Celebrate Every<br />Beautiful Moment.</h2>
    <p>Where every celebration becomes unforgettable.</p>
  </div>

  <ThreeScene />
</div>

              <section className="event-banner">
                <div className="event-copy">
                  <span className="event-tag"><span className="live-dot"/> EVENT OVERVIEW</span>
                  <h2>The Royal Celebration</h2>
                  <p><MapPin size={15}/> Royal Garden, Bhopal</p>
                  <div className="event-date"><CalendarDays size={15}/> Wedding Event · Your special day</div>
                </div>
                <div className="banner-decoration">✦</div>
                <div className="event-side">
                  <span>SEATING STATUS</span>
                  <strong>{occupancy}%</strong>
                  <div className="progress"><div style={{ width: `${occupancy}%` }}/></div>
                  <small>{confirmedGuests} confirmed guests of {totalChairs} chairs</small>
                </div>
              </section>

              <div className="section-heading">
                <div><span className="eyebrow">LIVE STATISTICS</span><h2>Event at a glance</h2></div>
                <span className="live-label"><i/> Live overview</span>
              </div>

              <section className="stats-grid">
                {stats.map(item => {
                  const Icon = item.icon
                  return (
                    <div className="stat-card" key={item.label}>
                      <div className="stat-top">
                        <div className="stat-icon"><Icon size={20}/></div>
                        <ArrowUpRight size={17} className="stat-arrow"/>
                      </div>
                      <div className="stat-value">{item.value}</div>
                      <div className="stat-label">{item.label}</div>
                      <div className="stat-detail">{item.detail}</div>
                    </div>
                  )
                })}
              </section>

              <section className="lower-grid">
                <div className="panel venue-panel">
                  <div className="panel-heading">
                    <div><span className="eyebrow">VISUAL EXPERIENCE</span><h2>3D Venue Studio</h2></div>
                    <span className="coming">STUDIO</span>
                  </div>
                  <div className="venue-preview">
                    <div className="venue-orbit orbit-one"/>
                    <div className="venue-orbit orbit-two"/>
                    <div className="venue-center">✦</div>
                    {Array.from({length: 8}, (_, i) => (
                      <div key={i} className="mini-table"
                        style={{ transform: `rotate(${i * 45}deg) translateY(-102px) rotate(-${i * 45}deg)` }}>
                        <span>✦</span>
                      </div>
                    ))}
                  </div>
                  <div className="venue-footer">
                    <span>Explore your wedding layout in 3D</span>
                    <button onClick={() => setActive('3D Venue Studio')}>
                      Explore Studio <ArrowUpRight size={15}/>
                    </button>
                  </div>
                </div>

                <div className="panel ai-panel">
                  <div className="ai-heading"><div className="ai-star"><Sparkles size={22}/></div><span>INTELLIGENCE</span></div>
                  <h2>Meet your AI<br/><em>Seating Assistant.</em></h2>
                  <p>Let intelligent planning make every guest feel at home.</p>
                  <div className="ai-feature"><span>✦</span> Keep families together</div>
                  <div className="ai-feature"><span>✦</span> Resolve table conflicts</div>
                  <div className="ai-feature"><span>✦</span> Prioritise special guests</div>
                  <button onClick={() => setActive('Table Management')}>
                    Explore Smart Seating <ArrowUpRight size={16}/>
                  </button>
                </div>
              </section>
            </>
          )}

          {active === 'Guest Management' && (
            <section className="data-panel">
              <div className="data-panel-heading">
                <div><span className="eyebrow">YOUR INVITATION LIST</span><h2>All Guests ({guests.length})</h2></div>
                <button className="outline-action" onClick={loadData}><RefreshCw size={16}/> Refresh</button>
              </div>

              {showGuestForm && (
                <form className="entry-form" onSubmit={saveGuest}>
                  <div className="form-title">
                    <h3>{editingId ? 'Edit Guest' : 'Add New Guest'}</h3>
                    <button type="button" className="close-form" onClick={resetGuestForm}><X size={18}/></button>
                  </div>
                  <label>Guest Name *</label>
                  <input required value={guestForm.name} placeholder="Enter guest name"
                    onChange={e => setGuestForm({ ...guestForm, name: e.target.value })}/>
                  <div className="form-grid">
                    <div><label>Phone</label><input value={guestForm.phone} placeholder="Phone number"
                      onChange={e => setGuestForm({ ...guestForm, phone: e.target.value })}/></div>
                    <div><label>Family</label><input value={guestForm.family} placeholder="Family name"
                      onChange={e => setGuestForm({ ...guestForm, family: e.target.value })}/></div>
                    <div><label>Members</label><input type="number" min="1" value={guestForm.members}
                      onChange={e => setGuestForm({ ...guestForm, members: e.target.value })}/></div>
                    <div><label>RSVP Status</label><select value={guestForm.rsvp}
                      onChange={e => setGuestForm({ ...guestForm, rsvp: e.target.value })}>
                      <option>Pending</option><option>Confirmed</option><option>Declined</option>
                    </select></div>
                  </div>
                  <div className="form-actions">
                    <button type="button" className="outline-action" onClick={resetGuestForm}>Cancel</button>
                    <button className="gold-button" type="submit">{editingId ? 'Save Changes' : 'Save Guest'}</button>
                  </div>
                </form>
              )}

              <div className="table-scroll">
                <table className="management-table">
                  <thead><tr><th>Guest</th><th>Phone</th><th>Family</th><th>Members</th><th>RSVP</th><th>Actions</th></tr></thead>
                  <tbody>
                    {filteredGuests.map(guest => (
                      <tr key={guest.id}>
                        <td><b>{guest.name}</b></td>
                        <td>{guest.phone || '—'}</td>
                        <td>{guest.family || '—'}</td>
                        <td>{guest.members || 1}</td>
                        <td><span className={`status-pill ${String(guest.rsvp).toLowerCase()}`}>{guest.rsvp}</span></td>
                        <td className="row-actions">
                          <button title="Edit guest" onClick={() => editGuest(guest)}><Pencil size={16}/></button>
                          <button title="Delete guest" onClick={() => deleteGuest(guest.id)}><Trash2 size={16}/></button>
                        </td>
                      </tr>
                    ))}
                    {!filteredGuests.length && <tr><td colSpan="6" className="empty-state">No guests found. Add your first guest.</td></tr>}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {active === 'Table Management' && (
            <section className="data-panel">
              <div className="data-panel-heading">
                <div><span className="eyebrow">VENUE SEATING</span><h2>All Tables ({tables.length})</h2></div>
                <span className="table-capacity">{totalChairs} total chairs</span>
              </div>

              {showTableForm && (
                <form className="entry-form" onSubmit={saveTable}>
                  <div className="form-title">
                    <h3>Add New Table</h3>
                    <button type="button" className="close-form" onClick={() => setShowTableForm(false)}><X size={18}/></button>
                  </div>
                  <div className="form-grid">
                    <div><label>Table Name / Number *</label><input required value={tableForm.name}
                      placeholder="e.g. Table 01" onChange={e => setTableForm({ ...tableForm, name: e.target.value })}/></div>
                    <div><label>Chair Capacity *</label><input required type="number" min="1" value={tableForm.capacity}
                      onChange={e => setTableForm({ ...tableForm, capacity: e.target.value })}/></div>
                    <div><label>Area</label><select value={tableForm.area}
                      onChange={e => setTableForm({ ...tableForm, area: e.target.value })}>
                      <option>General</option><option>VIP</option><option>Family</option><option>Garden</option><option>Stage</option>
                    </select></div>
                  </div>
                  <div className="form-actions">
                    <button type="button" className="outline-action" onClick={() => setShowTableForm(false)}>Cancel</button>
                    <button className="gold-button" type="submit">Save Table</button>
                  </div>
                </form>
              )}

              <div className="table-card-grid">
                {filteredTables.map(table => (
                  <div className="wedding-table-card" key={table.id}>
                    <div className="table-card-icon"><Armchair size={23}/></div>
                    <div className="table-card-main"><h3>{table.name}</h3><span>{table.area}</span></div>
                    <div className="table-card-capacity"><b>{table.capacity}</b><span>Chairs</span></div>
                    <button className="delete-table" title="Delete table" onClick={() => deleteTable(table.id)}><Trash2 size={17}/></button>
                  </div>
                ))}
                {!filteredTables.length && <div className="empty-state">No tables found. Add your first table.</div>}
              </div>
            </section>
          )}

          {active === '3D Venue Studio' && (
            <section className="data-panel">
              <span className="eyebrow">VISUAL EXPERIENCE</span>
              <h2>3D Venue Studio</h2>
              <p className="app-message">Your venue studio is ready for its next development stage. Your saved tables: {tables.length}.</p>
              <div className="venue-preview large-venue">
                <div className="venue-orbit orbit-one"/>
                <div className="venue-orbit orbit-two"/>
                <div className="venue-center">✦</div>
                {Array.from({length: 8}, (_, i) => (
                  <div key={i} className="mini-table"
                    style={{ transform: `rotate(${i * 45}deg) translateY(-102px) rotate(-${i * 45}deg)` }}>
                    <span>✦</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          <div className="footer-note">✦ &nbsp; VIVAAHVERSE &nbsp; · &nbsp; THE UNIVERSE OF CELEBRATIONS</div>
        </div>
      </main>
    </div>
  )
}
