import { useEffect, useState } from 'react'
import { supabase, hasSupabase } from './supabase'
import {
  Menu, X, Music2, Drama, Palette, Trophy,
  CalendarDays, Image, LogIn, LogOut, ArrowUpRight
} from 'lucide-react'

const sampleEvents = [
  {
    id: 1,
    title: 'Stage & Sound',
    category: 'Music',
    description: 'Live performances, bands and music from across campus.',
    icon: 'music'
  },
  {
    id: 2,
    title: 'Movement & Expression',
    category: 'Dance',
    description: 'Classical, contemporary and traditional dance.',
    icon: 'dance'
  },
  {
    id: 3,
    title: 'Theatre & Media',
    category: 'Theatre & Media',
    description: 'Drama, short films, skits and storytelling.',
    icon: 'theatre'
  },
  {
    id: 4,
    title: 'Art & Making',
    category: 'Fine Arts',
    description: 'Painting, craft, illustration and visual creativity.',
    icon: 'art'
  }
]

const sampleAnnouncements = [
  {
    id: 1,
    title: 'Welcome to Yavanika',
    body: 'The festival website is getting ready. Official updates will appear here.'
  }
]

const iconMap = {
  music: Music2,
  dance: Drama,
  theatre: Drama,
  art: Palette
}

export default function App() {
  const [page, setPage] = useState('Home')
  const [menuOpen, setMenuOpen] = useState(false)
  const [events, setEvents] = useState(sampleEvents)
  const [stages, setStages] = useState([])
  const [schedule, setSchedule] = useState([])
  const [selectedStage, setSelectedStage] = useState('All')
  const [announcements, setAnnouncements] = useState(sampleAnnouncements)
  const [results, setResults] = useState([])
  const [gallery, setGallery] = useState([])
  const [session, setSession] = useState(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [notice, setNotice] = useState('')

  const nav = [
    'Home', 'About', 'Events', 'Schedule',
    'Results', 'Gallery', 'Announcements'
  ]

  function navigate(name) {
    setPage(name)
    setMenuOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function loadData() {
    if (!hasSupabase) return

    const { data: scheduleData, error: scheduleError } =
      await supabase.from('Schedule').select('*')

    if (!scheduleError && scheduleData) {
      setSchedule(scheduleData)
    }

    const [e, a, r, g, s] = await Promise.all([
      supabase.from('events').select('*')
        .eq('published', true).order('sort_order'),
      supabase.from('announcements').select('*')
        .eq('published', true).order('created_at', { ascending: false }),
      supabase.from('results').select('*')
        .eq('published', true).order('created_at', { ascending: false }),
      supabase.from('gallery_items').select('*')
        .eq('published', true).order('created_at', { ascending: false }),
      supabase.from('stages').select('*')
        .eq('published', true).order('created_at')
    ])

    if (!e.error && e.data?.length) setEvents(e.data)
    if (!a.error && a.data) setAnnouncements(a.data)
    if (!r.error && r.data) setResults(r.data)
    if (!g.error && g.data) setGallery(g.data)
    if (!s.error && s.data) setStages(s.data)
  }

  useEffect(() => {
    loadData()

    if (!hasSupabase) return

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
    })

    const { data } = supabase.auth.onAuthStateChange(
      (_event, newSession) => setSession(newSession)
    )

    return () => data.subscription.unsubscribe()
  }, [])

  async function signIn(event) {
    event.preventDefault()
    setNotice('')

    if (!hasSupabase) {
      setNotice('Supabase has not been connected yet.')
      return
    }

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    })

    if (error) {
      setNotice(error.message)
    } else {
      setNotice('Signed in successfully.')
    }
  }

  async function signOut() {
    await supabase.auth.signOut()
    setPage('Home')
  }

  async function addItem(table, values) {
    const { error } = await supabase.from(table).insert(values)

    if (error) {
      setNotice(error.message)
      return false
    }

    setNotice('Published successfully.')
    await loadData()
    return true
  }

  async function updateItem(table, id, values) {
    const { error } = await supabase
      .from(table)
      .update(values)
      .eq('id', id)

    if (error) {
      setNotice(error.message)
      return false
    }

    setNotice('Updated successfully.')
    await loadData()
    return true
  }

  async function deleteItem(table, id) {
    const { error } = await supabase.from(table).delete().eq('id', id)

    setNotice(error ? error.message : 'Deleted.')
    if (!error) await loadData()
  }

  // Group schedule items by Stage and sort Stage 1 -> Stage 8
  const groupedSchedule = Object.entries(
    schedule.reduce((acc, item) => {
      const stageKey = item['Stage'] || 'Other'
      if (!acc[stageKey]) {
        acc[stageKey] = {
          venue: item['Venue'],
          items: []
        }
      }
      acc[stageKey].items.push(item)
      return acc
    }, {})
  ).sort(([stageA], [stageB]) =>
    stageA.localeCompare(stageB, undefined, { numeric: true })
  )

  // Filter sections based on active stage button
  const visibleSchedule =
    selectedStage === 'All'
      ? groupedSchedule
      : groupedSchedule.filter(([stage]) => stage === selectedStage)

  return (
    <div className="app">
      <header className="topbar">
        <button className="brand" onClick={() => navigate('Home')}>
          <span className="brand-mark">Y</span>
          <span>
            <strong>YAVANIKA</strong>
            <small>THE CAMPUS ARTS FESTIVAL</small>
          </span>
        </button>

        <button
          className="menu-button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        <nav className={menuOpen ? 'nav open' : 'nav'}>
          {nav.map(item => (
            <button
              key={item}
              className={page === item ? 'nav-link active' : 'nav-link'}
              onClick={() => navigate(item)}
            >
              {item}
            </button>
          ))}

          <button
            className="admin-link"
            onClick={() => navigate('Admin')}
          >
            <LogIn size={16} /> Admin
          </button>
        </nav>
      </header>

      {page === 'Home' && (
        <main>
          <section className="hero">
            <div className="hero-content">
              <span className="eyebrow">
                CULTURE · CREATIVITY · COMMUNITY
              </span>

              <h1>
                A stage for
                <br />
                <em>every story.</em>
              </h1>

              <p>
                One campus. Many voices. A celebration of art,
                talent and the energy that brings us together.
              </p>

              <button
                className="primary-button"
                onClick={() => navigate('Events')}
              >
                Explore the festival <ArrowUpRight size={17} />
              </button>
            </div>

            <div className="hero-art">
              <div className="art-circle">
                <span>യ</span>
              </div>
              <small>ROOTED IN CULTURE · OPEN TO EVERY VOICE</small>
            </div>

            <div className="hero-bottom">
              <span>A CELEBRATION OF MANY FORMS</span>
              <span>YAVANIKA</span>
            </div>
          </section>

          <section className="intro section">
            <div>
              <span className="eyebrow">THE SPIRIT OF YAVANIKA</span>
              <h2>
                Tradition in our roots.
                <br />
                <em>New energy on stage.</em>
              </h2>
            </div>

            <p>
              Inspired by Kerala's rich artistic heritage and
              the imagination of today's students, Yavanika
              creates room for every performer, maker and
              storyteller to be seen.
            </p>
          </section>

          <section className="section">
            <SectionTitle
              eyebrow="FIND YOUR EXPRESSION"
              title="The festival, in every form."
              detail="Explore the spaces where talent takes the spotlight."
            />

            <EventGrid events={events.slice(0, 4)} stages={stages} />

            <button
              className="dark-button"
              onClick={() => navigate('Events')}
            >
              Explore all events <ArrowUpRight size={16} />
            </button>
          </section>

          <section className="quote-band">
            <span className="eyebrow">MORE THAN A FESTIVAL</span>
            <h2>
              A thousand ways to express.
              <br />
              <em>One place to belong.</em>
            </h2>
          </section>

          <section className="section announcements-preview">
            <SectionTitle
              eyebrow="WHAT'S HAPPENING"
              title="Latest updates"
            />
            <AnnouncementList items={announcements.slice(0, 3)} />
            <button
              className="text-button"
              onClick={() => navigate('Announcements')}
            >
              All announcements ↗
            </button>
          </section>
        </main>
      )}

      {page === 'About' && (
        <main className="section page">
          <SectionTitle
            eyebrow="OUR STORY"
            title="A celebration with a soul."
            detail="Yavanika brings the many colours of campus creativity together."
          />

          <div className="about-content">
            <div className="about-art">യ</div>
            <div>
              <h2>Where heritage meets the next generation.</h2>
              <p>
                From the rhythm of chenda melam to the detail of
                Kerala mural art, our cultural landscape is full
                of forms that carry stories.
              </p>
              <p>
                Yavanika celebrates that heritage while making
                space for fresh ideas, new voices and student
                creativity.
              </p>
            </div>
          </div>
        </main>
      )}

      {page === 'Events' && (
        <main className="section page">
          <SectionTitle
            eyebrow="DISCOVER THE PROGRAMME"
            title="Find your stage."
            detail="Explore the creative spaces of Yavanika."
          />
          <EventGrid events={events} stages={stages} />
        </main>
      )}

      {page === 'Schedule' && (
        <main className="section page">
          <SectionTitle
            eyebrow="PLAN YOUR FESTIVAL"
            title="The schedule."
            detail="Explore the official festival programme."
          />

          {schedule.length === 0 ? (
            <EmptyState
              icon={<CalendarDays />}
              title="No schedule available"
              text="The programme will appear here once it is published."
            />
          ) : (
            <>
              <div className="stage-filter-bar" role="tablist" aria-label="Filter schedule by stage">
                <button
                  type="button"
                  className={selectedStage === 'All' ? 'stage-filter-btn active' : 'stage-filter-btn'}
                  onClick={() => setSelectedStage('All')}
                >
                  All Stages
                </button>

                {groupedSchedule.map(([stage]) => (
                  <button
                    type="button"
                    key={stage}
                    className={selectedStage === stage ? 'stage-filter-btn active' : 'stage-filter-btn'}
                    onClick={() => setSelectedStage(stage)}
                  >
                    {stage}
                  </button>
                ))}
              </div>

              {visibleSchedule.map(([stage, group]) => (
                <section className="stage-section" key={stage}>
                  <h2 className="stage-heading">
                    {stage} {group.venue ? `— ${group.venue}` : ''}
                  </h2>

                  <div className="schedule-grid">
                    {group.items.map((item, index) => (
                      <article
                        className="schedule-card"
                        key={item['Item Code'] || index}
                      >
                        <div className="schedule-card-top">
                          <span className="schedule-time">
                            {item['Start Time'] || 'Time TBA'}
                          </span>
                          <span className="schedule-section">
                            {item['B/G/All'] || 'All'}
                          </span>
                        </div>

                        <h3 className="schedule-item-title">
                          {item['Item'] || 'Untitled item'}
                        </h3>

                        <div className="schedule-details">
                          <p>
                            <strong>Stage:</strong> {item['Stage'] || '—'}
                          </p>
                          <p>
                            <strong>Venue:</strong> {item['Venue'] || '—'}
                          </p>
                          <p>
                            <strong>Category:</strong> {item['Category'] || '—'}
                          </p>
                        </div>

                        <div className="schedule-card-footer">
                          Item Code: {item['Item Code'] || '—'}
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              ))}
            </>
          )}
        </main>
      )}

      {page === 'Results' && (
        <main className="section page">
          <SectionTitle
            eyebrow="THE SCOREBOARD"
            title="Results & recognition."
            detail="Celebrating participation, performance and achievement."
          />

          {results.length ? (
            <div className="data-list">
              {results.map(item => (
                <div className="data-row" key={item.id}>
                  <div>
                    <strong>{item.event_name}</strong>
                    <small>{item.participant_name || item.team_name}</small>
                  </div>
                  <b>{item.position || item.points || '—'}</b>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<Trophy />}
              title="Results will appear here"
              text="Published results will be available after verification."
            />
          )}
        </main>
      )}

      {page === 'Gallery' && (
        <main className="section page">
          <SectionTitle
            eyebrow="MOMENTS THAT MATTER"
            title="The gallery."
            detail="Memories of the people and performances of Yavanika."
          />

          {gallery.length ? (
            <div className="gallery-grid">
              {gallery.map(item => (
                <a
                  href={item.image_url}
                  key={item.id}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <img src={item.image_url} alt={item.caption || 'Festival'} />
                  <span>{item.caption}</span>
                </a>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<Image />}
              title="The gallery is getting ready"
              text="Festival photographs will be added here."
            />
          )}
        </main>
      )}

      {page === 'Announcements' && (
        <main className="section page">
          <SectionTitle
            eyebrow="OFFICIAL UPDATES"
            title="Stay in the loop."
            detail="Announcements from the organising team."
          />
          <AnnouncementList items={announcements} />
        </main>
      )}

      {page === 'Admin' && (
        <main className="section page">
          <SectionTitle
            eyebrow="FESTIVAL CONTROL ROOM"
            title="Administration."
            detail="Secure access for authorised festival administrators."
          />

          {!session ? (
            <form className="login-card" onSubmit={signIn}>
              <h2>Admin sign in</h2>
              <p>Sign in using an authorised administrator account.</p>

              <label>Email address</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />

              <label>Password</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />

              <button className="dark-button" type="submit">
                Sign in <ArrowUpRight size={16} />
              </button>

              {notice && <p className="notice">{notice}</p>}
            </form>
          ) : (
function AdminPanel({
  session, signOut, addItem, updateItem, deleteItem,
  events, stages, announcements, results, gallery, notice
}) {
  const [tab, setTab] = useState('announcements')
  const [form, setForm] = useState({})
  const [stageEdits, setStageEdits] = useState({})
  const [editingId, setEditingId] = useState(null)
  const [editForm, setEditForm] = useState({})

  const config = {
    events: {
      table: 'events',
      fields: ['title', 'category', 'description']
    },
    announcements: {
      table: 'announcements',
      fields: ['title', 'body']
    },
    results: {
      table: 'results',
      fields: ['event_name', 'participant_name', 'position', 'points']
    },
    gallery: {
      table: 'gallery_items',
      fields: ['image_url', 'caption']
    }
  }

  const data = { events, announcements, results, gallery }
  const current = config[tab]

  async function submit(e) {
    e.preventDefault()

    const values = {
      ...form,
      published: true
    }

    if (tab === 'events') {
      values.stage_id = form.stage_id || null
    }

    const success = await addItem(current.table, values)

    if (success) setForm({})
  }

  async function saveEdit(id) {
    const success = await updateItem(current.table, id, editForm)
    if (success) {
      setEditingId(null)
      setEditForm({})
    }
  }

  async function submitStage(e) {
    e.preventDefault()

    const success = await addItem('stages', {
      name: form.name.trim(),
      location: form.location || null,
      description: form.description || null,
      published: true
    })

    if (success) setForm({})
  }

  async function renameStage(stage) {
    const newName = (stageEdits[stage.id] || '').trim()

    if (!newName || newName === stage.name) return

    await updateItem('stages', stage.id, { name: newName })
  }

  return (
    <div className="admin-panel">
      <div className="admin-heading">
        <div>
          <span className="eyebrow">SIGNED IN</span>
          <p>{session.user.email}</p>
        </div>
        <button className="outline-button" onClick={signOut}>
          <LogOut size={15} /> Sign out
        </button>
      </div>

      <div className="admin-tabs">
        {['announcements', 'results', 'events', 'stages', 'gallery'].map(name => (
          <button
            key={name}
            className={tab === name ? 'selected' : ''}
            onClick={() => {
              setTab(name)
              setForm({})
              setEditingId(null)
            }}
          >
            {name}
          </button>
        ))}
      </div>

      {notice && <p className="notice">{notice}</p>}

      {tab === 'stages' ? (
        <>
          <form className="admin-form" onSubmit={submitStage}>
            <h3>Add a stage</h3>

            <label>
              Stage name
              <input
                value={form.name || ''}
                onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="Example: Main Stage"
                required
              />
            </label>

            <label>
              Location
              <input
                value={form.location || ''}
                onChange={e => setForm({ ...form, location: e.target.value })}
                placeholder="Example: College Auditorium"
              />
            </label>

            <label>
              Description
              <input
                value={form.description || ''}
                onChange={e => setForm({ ...form, description: e.target.value })}
                placeholder="Optional description"
              />
            </label>

            <button className="dark-button" type="submit">
              Add Stage
            </button>
          </form>

          <h3>Current stages</h3>

          {stages.length === 0 && (
            <p className="muted">No stages have been added yet.</p>
          )}

          {stages.map(stage => (
            <div className="admin-item" key={stage.id}>
              <div>
                <strong>{stage.name}</strong>
                {stage.location && <small>{stage.location}</small>}
                <input
                  value={stageEdits[stage.id] ?? stage.name}
                  onChange={e => setStageEdits({
                    ...stageEdits,
                    [stage.id]: e.target.value
                  })}
                  aria-label={`Rename ${stage.name}`}
                />
                <button onClick={() => renameStage(stage)}>
                  Save name
                </button>
              </div>

              <button onClick={() => {
                if (window.confirm(`Delete the stage "${stage.name}"? Events assigned to it will become unassigned.`)) {
                  deleteItem('stages', stage.id)
                }
              }}>
                Delete
              </button>
            </div>
          ))}
        </>
      ) : (
        <>
          <form className="admin-form" onSubmit={submit}>
            <h3>Add {tab.slice(0, -1)}</h3>

            {current.fields.map(field => (
              <label key={field}>
                {field.replace('_', ' ')}
                {field === 'body' || field === 'description' ? (
                  <textarea
                    rows={3}
                    value={form[field] || ''}
                    onChange={e => setForm({
                      ...form,
                      [field]: e.target.value
                    })}
                    required={field === current.fields[0]}
                  />
                ) : (
                  <input
                    value={form[field] || ''}
                    onChange={e => setForm({
                      ...form,
                      [field]: e.target.value
                    })}
                    placeholder={
                      field === 'position' ? 'e.g. First Prize' :
                      field === 'points' ? 'e.g. 10 pts' : ''
                    }
                    required={field === current.fields[0]}
                  />
                )}
              </label>
            ))}

            {tab === 'events' && (
              <label>
                Select stage
                <select
                  value={form.stage_id || ''}
                  onChange={e => setForm({
                    ...form,
                    stage_id: e.target.value
                  })}
                >
                  <option value="">No stage assigned</option>
                  {stages.map(stage => (
                    <option key={stage.id} value={stage.id}>
                      {stage.name}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <button className="dark-button" type="submit">
              Publish
            </button>
          </form>

          <h3>Current {tab}</h3>

          {(data[tab] || []).length === 0 && (
            <p className="muted">No {tab} published yet.</p>
          )}

          {(data[tab] || []).map(item => (
            <div className="admin-item" key={item.id}>
              {editingId === item.id ? (
                <div className="admin-edit-box" style={{ width: '100%' }}>
                  {current.fields.map(field => (
                    <label key={field}>
                      {field.replace('_', ' ')}
                      <input
                        value={editForm[field] ?? ''}
                        onChange={e => setEditForm({
                          ...editForm,
                          [field]: e.target.value
                        })}
                      />
                    </label>
                  ))}
                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                    <button
                      type="button"
                      className="dark-button"
                      onClick={() => saveEdit(item.id)}
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      className="outline-button"
                      onClick={() => setEditingId(null)}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <span>
                    <strong>{item.title || item.event_name || item.image_url}</strong>
                    {tab === 'announcements' && item.body && (
                      <small style={{ display: 'block' }}>{item.body}</small>
                    )}
                    {tab === 'results' && (
                      <small style={{ display: 'block' }}>
                        {item.participant_name}
                        {item.position ? ` · ${item.position}` : ''}
                        {item.points ? ` (${item.points})` : ''}
                      </small>
                    )}
                    {tab === 'events' && item.stage_id && (
                      <small>
                        {' — '}
                        {stages.find(s => s.id === item.stage_id)?.name || 'Stage'}
                      </small>
                    )}
                  </span>

                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(item.id)
                        const initial = {}
                        current.fields.forEach(f => {
                          initial[f] = item[f] || ''
                        })
                        setEditForm(initial)
                      }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteItem(current.table, item.id)}
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </>
      )}
    </div>
  )
}
