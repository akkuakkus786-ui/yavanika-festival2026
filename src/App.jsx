import { useEffect, useState } from 'react'
import { supabase, hasSupabase } from './supabase'
import {
  Menu, X, Music2, Drama, Palette, Trophy,
  CalendarDays, Image, LogIn, LogOut, ArrowUpRight, Upload,
  BookOpen, Lightbulb, Ship, Sparkles, Gem, Plus, Trash2
} from 'lucide-react'

const defaultSiteText = {
  brand_name: 'യവനിക ',
  brand_subtitle: 'ഐക്യ കലാലയ യൂണിയൻ',
  hero_eyebrow: 'CULTURE · CREATIVITY · COMMUNITY',
  hero_title_line1: 'St Thomas College',
  hero_title_line2: 'Palai.',
  hero_description: 'art and literary festival.',
  hero_cta: 'Explore the festival',
  hero_symbol: 'ഐക്യ കലാലയ യൂണിയൻ',
  hero_caption: 'ROOTED IN CULTURE · OPEN TO EVERY VOICE',
  hero_bottom_left: 'A CELEBRATION OF MANY FORMS',
  intro_eyebrow: 'THE SPIRIT OF YAVANIKA',
  intro_title_line1: 'Tradition in our roots.',
  intro_title_line2: 'New energy on stage.',
  intro_body: "Inspired by Kerala's rich artistic heritage and the imagination of today's students, Yavanika creates room for every performer, maker and storyteller to be seen.",
  events_home_eyebrow: 'FIND YOUR EXPRESSION',
  events_home_title: 'The festival, in every form.',
  events_home_detail: 'Explore the spaces where talent takes the spotlight.',
  quote_eyebrow: 'MORE THAN A FESTIVAL',
  quote_line1: 'A thousand ways to express.',
  quote_line2: 'One place to belong.',
  about_eyebrow: 'OUR STORY',
  about_title: 'A celebration with a soul.',
  about_detail: 'Yavanika brings the many colours of campus creativity together.',
  about_heading: 'Where heritage meets the next generation.',
  about_p1: 'From the rhythm of chenda melam to the detail of Kerala mural art, our cultural landscape is full of forms that carry stories.',
  about_p2: 'Yavanika celebrates that heritage while making space for fresh ideas, new voices and student creativity.',
  events_eyebrow: 'DISCOVER THE PROGRAMME',
  events_title: 'Find your stage.',
  events_detail: 'Explore the creative spaces of Yavanika.',
  schedule_eyebrow: 'PLAN YOUR FESTIVAL',
  schedule_title: 'The schedule.',
  schedule_detail: 'Explore the official festival programme.',
  results_eyebrow: 'THE SCOREBOARD',
  results_title: 'Results.',
  results_detail: 'Celebrating participation, performance and achievement.',
  gallery_eyebrow: 'MOMENTS THAT MATTER',
  gallery_title: 'The gallery.',
  gallery_detail: 'Memories of the people and performances of Yavanika.',
  announcements_eyebrow: 'OFFICIAL UPDATES',
  announcements_title: 'Stay UPDATED.',
  announcements_detail: 'Announcements from the organising team.',
  footer_tagline: 'Many voices. One celebration.'
}

const sampleEvents = [
  {
    id: 1,
    title: 'വെള്ളിത്തിര',
    category: 'Stage 1 · Auditorium',
    description: 'Dance, mime, skit & stage performances.',
    icon: 'dance'
  },
  {
    id: 2,
    title: 'ഗ്രാമഫോൺ',
    category: 'Stage 2 · Library Hall',
    description: 'Classical, light & western music.',
    icon: 'music'
  },
  {
    id: 3,
    title: 'കഥ പറയുമ്പോൾ',
    category: 'Stage 3 · Tisserant Hall',
    description: 'Elocution, poetry recitation & literary recitals.',
    icon: 'book'
  },
  {
    id: 4,
    title: 'തിളക്കം',
    category: 'Stage 4 · Room A1-8',
    description: 'Hindi & English elocution.',
    icon: 'bulb'
  },
  {
    id: 5,
    title: 'പത്തേമാരി',
    category: 'Stage 5 · Room A2-5',
    description: 'Kathaprasangam & Malayalam elocution.',
    icon: 'ship'
  },
  {
    id: 6,
    title: 'വാൽക്കണ്ണാടി',
    category: 'Stage 6 · Room B3-5',
    description: 'English poetry & Chakyarkoothu.',
    icon: 'mirror'
  },
  {
    id: 7,
    title: 'മാണിക്യക്കല്ല്',
    category: 'Stage 7 · Room B2-8',
    description: 'Malayalam poem recitation.',
    icon: 'diamond'
  },
  {
    id: 8,
    title: 'രാപ്പകൽ',
    category: 'Stage 8 · St. Joseph Hall',
    description: 'Classical vocal & Sanskrit music.',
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
  art: Palette,
  book: BookOpen,
  bulb: Lightbulb,
  ship: Ship,
  mirror: Sparkles,
  diamond: Gem
}

const POINT_RULES = {
  single: { '1st': 5, '2nd': 3, '3rd': 1 },
  group: { '1st': 10, '2nd': 6, '3rd': 3 }
}

const HERO_BG_IMAGE_URL =
  'https://altbqqeaixmwcudterre.supabase.co/storage/v1/object/public/gallery/salim-kumar.jpg'

export default function App() {
  const [page, setPage] = useState('Home')
  const [menuOpen, setMenuOpen] = useState(false)
  const [siteText, setSiteText] = useState(defaultSiteText)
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

  const t = (key) => siteText[key] ?? defaultSiteText[key] ?? ''

  const nav = [
    { key: 'Home', label: 'Home' },
    { key: 'About', label: 'About' },
    { key: 'Events', label: 'Stages' },
    { key: 'Schedule', label: 'Schedule' },
    { key: 'Results', label: 'Results' },
    { key: 'Gallery', label: 'Gallery' },
    { key: 'Announcements', label: 'Announcements' }
  ]

  function navigate(name) {
    setPage(name)
    setMenuOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function loadData() {
    if (!hasSupabase) return

    const [sched, e, a, r, g, s, txt] = await Promise.all([
      supabase.from('Schedule').select('*'),
      supabase.from('events').select('*')
        .eq('published', true).order('sort_order'),
      supabase.from('announcements').select('*')
        .eq('published', true).order('created_at', { ascending: false }),
      supabase.from('results').select('*')
        .eq('published', true).order('created_at', { ascending: false }),
      supabase.from('gallery_items').select('*')
        .eq('published', true).order('created_at', { ascending: false }),
      supabase.from('stages').select('*')
        .eq('published', true).order('created_at'),
      supabase.from('site_content').select('*')
    ])

    if (!sched.error && sched.data) setSchedule(sched.data)
    if (!e.error && e.data?.length) setEvents(e.data)
    if (!a.error && a.data) setAnnouncements(a.data)
    if (!r.error && r.data) setResults(r.data)
    if (!g.error && g.data) setGallery(g.data)
    if (!s.error && s.data) setStages(s.data)

    if (!txt.error && txt.data) {
      const merged = { ...defaultSiteText }
      txt.data.forEach(row => {
        merged[row.key] = row.value
      })
      setSiteText(merged)
    }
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

  async function saveSiteText(updates) {
    const rows = Object.entries(updates).map(([key, value]) => ({
      key,
      value,
      updated_at: new Date().toISOString()
    }))

    const { error } = await supabase
      .from('site_content')
      .upsert(rows, { onConflict: 'key' })

    if (error) {
      setNotice(error.message)
      return false
    }

    setNotice('Website text saved successfully.')
    await loadData()
    return true
  }

  async function uploadPhoto(file, caption) {
    if (!file) return false

    const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
    const filePath = `${Date.now()}_${cleanName}`

    const { error: uploadError } = await supabase.storage
      .from('gallery')
      .upload(filePath, file)

    if (uploadError) {
      setNotice(`Upload failed: ${uploadError.message}`)
      return false
    }

    const { data: publicData } = supabase.storage
      .from('gallery')
      .getPublicUrl(filePath)

    const { error: dbError } = await supabase
      .from('gallery_items')
      .insert({
        image_url: publicData.publicUrl,
        caption: caption || '',
        published: true
      })

    if (dbError) {
      setNotice(dbError.message)
      return false
    }

    setNotice('Photo uploaded and published.')
    await loadData()
    return true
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

  const visibleSchedule =
    selectedStage === 'All'
      ? groupedSchedule
      : groupedSchedule.filter(([stage]) => stage === selectedStage)

  // Match a clicked stage name/category to a stage key in Schedule
  function resolveScheduleStage(rawStageLabel) {
    if (!rawStageLabel) return 'All'

    const stageMatch = String(rawStageLabel).match(/Stage\s*\d+/i)
    const candidate = stageMatch ? stageMatch[0].trim() : String(rawStageLabel).trim()

    const exactGroup = groupedSchedule.find(
      ([stageName]) => stageName.toLowerCase() === candidate.toLowerCase()
    )
    if (exactGroup) return exactGroup[0]

    const partialGroup = groupedSchedule.find(
      ([stageName]) =>
        stageName.toLowerCase().includes(candidate.toLowerCase()) ||
        candidate.toLowerCase().includes(stageName.toLowerCase())
    )
    return partialGroup ? partialGroup[0] : candidate
  }

  function handleStageClick(stageObj, fallbackCategory) {
    const targetStage = resolveScheduleStage(stageObj?.name || fallbackCategory)
    setSelectedStage(targetStage)
    navigate('Schedule')
  }

  // Automatically aggregate Department Leaderboard from published results
  const departmentLeaderboard = Object.entries(
    results.reduce((acc, item) => {
      const dept = (item.department || item.team_name || '').trim()
      if (!dept) return acc
      const pts = Number(item.points) || 0
      acc[dept] = (acc[dept] || 0) + pts
      return acc
    }, {})
  )
    .map(([department, totalPoints]) => ({ department, totalPoints }))
    .sort((a, b) => b.totalPoints - a.totalPoints)

  return (
    <div className="app">
      <header className="topbar">
        <button className="brand" onClick={() => navigate('Home')}>
          <span className="brand-mark">Y</span>
          <span>
            <strong>{t('brand_name')}</strong>
            <small>{t('brand_subtitle')}</small>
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
              key={item.key}
              className={page === item.key ? 'nav-link active' : 'nav-link'}
              onClick={() => {
                if (item.key === 'Schedule') setSelectedStage('All')
                navigate(item.key)
              }}
            >
              {item.label}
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
          <section
            className="hero hero-with-bg"
            style={{
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            <div
              className="hero-bg-layer"
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: 0,
                backgroundImage: `url("${HERO_BG_IMAGE_URL}")`,
                backgroundSize: 'cover',
                backgroundPosition: 'center top',
                backgroundRepeat: 'no-repeat',
                opacity: 0.28,
                pointerEvents: 'none',
                zIndex: 0
              }}
            />

            <div
              className="hero-bg-scrim"
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: 0,
                background:
                  'linear-gradient(180deg, rgba(15, 23, 42, 0.72) 0%, rgba(15, 23, 42, 0.52) 55%, rgba(15, 23, 42, 0.82) 100%)',
                pointerEvents: 'none',
                zIndex: 1
              }}
            />

            <div
              className="hero-foreground"
              style={{
                position: 'relative',
                zIndex: 2,
                display: 'contents'
              }}
            >
              <div className="hero-content">
                <span className="eyebrow">{t('hero_eyebrow')}</span>

                <h1>
                  {t('hero_title_line1')}
                  <br />
                  <em>{t('hero_title_line2')}</em>
                </h1>

                <p>{t('hero_description')}</p>

                <button
                  className="primary-button"
                  onClick={() => navigate('Events')}
                >
                  {t('hero_cta')} <ArrowUpRight size={17} />
                </button>
              </div>

              <div className="hero-art">
                <div className="art-circle">
                  <span>{t('hero_symbol')}</span>
                </div>
                <small>{t('hero_caption')}</small>
              </div>

              <div className="hero-bottom">
                <span>{t('hero_bottom_left')}</span>
                <span>{t('brand_name')}</span>
              </div>
            </div>
          </section>

          <section className="intro section">
            <div>
              <span className="eyebrow">{t('intro_eyebrow')}</span>
              <h2>
                {t('intro_title_line1')}
                <br />
                <em>{t('intro_title_line2')}</em>
              </h2>
            </div>

            <p>{t('intro_body')}</p>
          </section>

          <section className="section">
            <SectionTitle
              eyebrow={t('events_home_eyebrow')}
              title={t('events_home_title')}
              detail={t('events_home_detail')}
            />

            <EventGrid
              events={events.slice(0, 4)}
              stages={stages}
              onSelectStage={handleStageClick}
            />

            <button
              className="dark-button"
              onClick={() => navigate('Events')}
            >
              Explore all events <ArrowUpRight size={16} />
            </button>
          </section>

          <section className="quote-band">
            <span className="eyebrow">{t('quote_eyebrow')}</span>
            <h2>
              {t('quote_line1')}
              <br />
              <em>{t('quote_line2')}</em>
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
            eyebrow={t('about_eyebrow')}
            title={t('about_title')}
            detail={t('about_detail')}
          />

          <div className="about-content">
            <div className="about-art">{t('hero_symbol')}</div>
            <div>
              <h2>{t('about_heading')}</h2>
              <p>{t('about_p1')}</p>
              <p>{t('about_p2')}</p>
            </div>
          </div>
        </main>
      )}

      {page === 'Events' && (
        <main className="section page">
          <SectionTitle
            eyebrow={t('events_eyebrow')}
            title={t('events_title')}
            detail={t('events_detail')}
          />
          <EventGrid
            events={events}
            stages={stages}
            onSelectStage={handleStageClick}
          />
        </main>
      )}

      {page === 'Schedule' && (
        <main className="section page">
          <SectionTitle
            eyebrow={t('schedule_eyebrow')}
            title={t('schedule_title')}
            detail={t('schedule_detail')}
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

              {visibleSchedule.length === 0 ? (
                <EmptyState
                  icon={<CalendarDays />}
                  title={`No schedule found for "${selectedStage}"`}
                  text="Select All Stages above to view the full festival schedule."
                />
              ) : (
                visibleSchedule.map(([stage, group]) => (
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
                ))
              )}
            </>
          )}
        </main>
      )}

      {page === 'Results' && (
        <main className="section page">
          <SectionTitle
            eyebrow={t('results_eyebrow')}
            title={t('results_title')}
            detail={t('results_detail')}
          />

          {departmentLeaderboard.length > 0 && (
            <section className="leaderboard-section" style={{ marginBottom: '2.5rem' }}>
              <h3 className="stage-heading">Department Leaderboard</h3>
              <div className="data-list">
                {departmentLeaderboard.map((entry, idx) => (
                  <div className="data-row" key={entry.department}>
                    <div>
                      <strong>
                        #{idx + 1} · {entry.department}
                      </strong>
                    </div>
                    <b>{entry.totalPoints} pts</b>
                  </div>
                ))}
              </div>
            </section>
          )}

          <h3 className="stage-heading">Event Results</h3>

          {results.length ? (
            <div className="data-list">
              {results.map(item => (
                <div className="data-row" key={item.id}>
                  <div>
                    <strong>
                      {item.item_code ? `[${item.item_code}] ` : ''}
                      {item.event_name}
                    </strong>
                    <small style={{ display: 'block' }}>
                      {item.position ? `${item.position} Prize` : ''}
                      {item.participant_name ? ` · ${item.participant_name}` : ''}
                      {(item.department || item.team_name)
                        ? ` (${item.department || item.team_name})`
                        : ''}
                      {item.event_type
                        ? ` · ${item.event_type === 'group' ? 'Group' : 'Single'}`
                        : ''}
                    </small>
                  </div>
                  <b>{item.points ? `${item.points} pts` : item.position || '—'}</b>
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
            eyebrow={t('gallery_eyebrow')}
            title={t('gallery_title')}
            detail={t('gallery_detail')}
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
            eyebrow={t('announcements_eyebrow')}
            title={t('announcements_title')}
            detail={t('announcements_detail')}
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
            <AdminPanel
              session={session}
              signOut={signOut}
              addItem={addItem}
              updateItem={updateItem}
              deleteItem={deleteItem}
              uploadPhoto={uploadPhoto}
              siteText={siteText}
              saveSiteText={saveSiteText}
              events={events}
              stages={stages}
              schedule={schedule}
              announcements={announcements}
              results={results}
              gallery={gallery}
              notice={notice}
            />
          )}
        </main>
      )}

      <footer className="footer">
        <div className="footer-brand">
          <span className="brand-mark">Y</span>
          <strong>{t('brand_name')}</strong>
        </div>
        <p>{t('footer_tagline')}</p>
        <small>© {new Date().getFullYear()} {t('brand_name')} Festival</small>
      </footer>

      {!hasSupabase && (
        <div className="setup-hint">
          Preview mode · Supabase not connected
        </div>
      )}
    </div>
  )
}

function SectionTitle({ eyebrow, title, detail }) {
  return (
    <div className="section-title">
      <span className="eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {detail && <p>{detail}</p>}
    </div>
  )
}

function EventGrid({ events, stages, onSelectStage }) {
  return (
    <div className="event-grid">
      {events.map((event, index) => {
        const Icon = iconMap[event.icon] || Music2
        const stage = stages.find(item => item.id === event.stage_id)

        return (
          <article
            className={`event-card card-${index % 4}`}
            key={event.id}
            onClick={() => onSelectStage?.(stage, event.category)}
            style={{ cursor: onSelectStage ? 'pointer' : undefined }}
          >
            <div className="event-card-top">
              <span>0{index + 1}</span>
              <Icon size={25} />
            </div>
            <div>
              <small>{event.category}</small>
              <h3>{event.title}</h3>
              <p>{event.description}</p>
              {stage && <small>Stage: {stage.name}</small>}
            </div>
            <ArrowUpRight className="event-arrow" size={20} />
          </article>
        )
      })}
    </div>
  )
}

function AnnouncementList({ items }) {
  if (!items.length) {
    return <p className="muted">No announcements have been published yet.</p>
  }

  return (
    <div className="announcement-list">
      {items.map(item => (
        <article className="announcement" key={item.id}>
          <div>
            <span className="eyebrow">OFFICIAL UPDATE</span>
            <h3>{item.title}</h3>
            <p>{item.body}</p>
          </div>
          <ArrowUpRight size={18} />
        </article>
      ))}
    </div>
  )
}

function EmptyState({ icon, title, text }) {
  return (
    <div className="empty-state">
      {icon}
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  )
}

function AdminPanel({
  session, signOut, addItem, updateItem, deleteItem,
  uploadPhoto, siteText, saveSiteText,
  events, stages, schedule, announcements, results, gallery, notice
}) {
  const [tab, setTab] = useState('results')
  const [form, setForm] = useState({})
  const [textEdits, setTextEdits] = useState(siteText)
  const [photoFile, setPhotoFile] = useState(null)
  const [photoCaption, setPhotoCaption] = useState('')
  const [uploading, setUploading] = useState(false)
  const [stageEdits, setStageEdits] = useState({})
  const [editingId, setEditingId] = useState(null)
  const [editForm, setEditForm] = useState({})

  // Batch Result Builder State
  const [itemCode, setItemCode] = useState('')
  const [eventName, setEventName] = useState('')
  const [eventType, setEventType] = useState('single')
  const [winners, setWinners] = useState({
    '1st': [{ participant_name: '', department: '' }],
    '2nd': [{ participant_name: '', department: '' }],
    '3rd': [{ participant_name: '', department: '' }]
  })

  useEffect(() => {
    setTextEdits(siteText)
  }, [siteText])

  // Auto-fill Event Name when admin types a matching Item Code from Schedule
  function handleItemCodeChange(code) {
    setItemCode(code)
    const match = schedule.find(
      row => String(row['Item Code'] || '').trim() === code.trim()
    )
    if (match && match['Item']) {
      setEventName(match['Item'])
    }
  }

  function updateWinnerField(position, index, field, value) {
    setWinners(prev => {
      const updated = [...prev[position]]
      updated[index] = { ...updated[index], [field]: value }
      return { ...prev, [position]: updated }
    })
  }

  function addExtraWinner(position) {
    setWinners(prev => ({
      ...prev,
      [position]: [...prev[position], { participant_name: '', department: '' }]
    }))
  }

  function removeWinnerSlot(position, index) {
    setWinners(prev => {
      const updated = prev[position].filter((_, i) => i !== index)
      return {
        ...prev,
        [position]: updated.length ? updated : [{ participant_name: '', department: '' }]
      }
    })
  }

  async function publishBatchResults(e) {
    e.preventDefault()

    const rowsToInsert = []
    ;['1st', '2nd', '3rd'].forEach(pos => {
      const pts = POINT_RULES[eventType][pos]
      winners[pos].forEach(entry => {
        if (entry.participant_name.trim() || entry.department.trim()) {
          rowsToInsert.push({
            item_code: itemCode.trim(),
            event_name: eventName.trim(),
            event_type: eventType,
            position: pos,
            participant_name: entry.participant_name.trim(),
            department: entry.department.trim(),
            points: pts,
            published: true
          })
        }
      })
    })

    if (rowsToInsert.length === 0) {
      alert('Please enter at least one winner (1st, 2nd, or 3rd) before publishing.')
      return
    }

    const success = await addItem('results', rowsToInsert)
    if (success) {
      setItemCode('')
      setEventName('')
      setEventType('single')
      setWinners({
        '1st': [{ participant_name: '', department: '' }],
        '2nd': [{ participant_name: '', department: '' }],
        '3rd': [{ participant_name: '', department: '' }]
      })
    }
  }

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
      fields: ['item_code', 'event_name', 'event_type', 'position', 'participant_name', 'department', 'points']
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

  async function handlePhotoUpload(e) {
    e.preventDefault()
    if (!photoFile) return
    setUploading(true)
    const success = await uploadPhoto(photoFile, photoCaption)
    setUploading(false)
    if (success) {
      setPhotoFile(null)
      setPhotoCaption('')
      e.target.reset()
    }
  }

  async function handleSaveSiteText(e) {
    e.preventDefault()
    await saveSiteText(textEdits)
  }

  async function saveEdit(id) {
    const payload = { ...editForm }
    if (tab === 'results' && payload.points !== undefined) {
      payload.points = Number(payload.points) || 0
    }
    const success = await updateItem(current.table, id, payload)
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

  const textSections = [
    {
      heading: 'Header & Hero Banner',
      keys: [
        'brand_name', 'brand_subtitle', 'hero_eyebrow',
        'hero_title_line1', 'hero_title_line2', 'hero_description',
        'hero_cta', 'hero_symbol', 'hero_caption', 'hero_bottom_left'
      ]
    },
    {
      heading: 'Home Page Sections',
      keys: [
        'intro_eyebrow', 'intro_title_line1', 'intro_title_line2', 'intro_body',
        'events_home_eyebrow', 'events_home_title', 'events_home_detail',
        'quote_eyebrow', 'quote_line1', 'quote_line2'
      ]
    },
    {
      heading: 'About Page',
      keys: [
        'about_eyebrow', 'about_title', 'about_detail',
        'about_heading', 'about_p1', 'about_p2'
      ]
    },
    {
      heading: 'Events, Schedule, Results, Gallery & Announcements Headers',
      keys: [
        'events_eyebrow', 'events_title', 'events_detail',
        'schedule_eyebrow', 'schedule_title', 'schedule_detail',
        'results_eyebrow', 'results_title', 'results_detail',
        'gallery_eyebrow', 'gallery_title', 'gallery_detail',
        'announcements_eyebrow', 'announcements_title', 'announcements_detail',
        'footer_tagline'
      ]
    }
  ]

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
        {[
          { id: 'results', label: 'Results' },
          { id: 'announcements', label: 'Announcements' },
          { id: 'gallery', label: 'Photos & Gallery' },
          { id: 'site_text', label: 'Website Text' },
          { id: 'events', label: 'Events' },
          { id: 'stages', label: 'Stages' }
        ].map(tItem => (
          <button
            key={tItem.id}
            className={tab === tItem.id ? 'selected' : ''}
            onClick={() => {
              setTab(tItem.id)
              setForm({})
              setEditingId(null)
            }}
          >
            {tItem.label}
          </button>
        ))}
      </div>

      {notice && <p className="notice">{notice}</p>}

      {tab === 'results' && (
        <>
          <form className="admin-form" onSubmit={publishBatchResults}>
            <h3>Publish Item Results</h3>

            <label>
              Item Code
              <input
                value={itemCode}
                onChange={e => handleItemCodeChange(e.target.value)}
                placeholder="e.g. 22 (auto-fills event name from Schedule)"
                required
              />
            </label>

            <label>
              Event Name
              <input
                value={eventName}
                onChange={e => setEventName(e.target.value)}
                placeholder="e.g. Bharathanatyam Female"
                required
              />
            </label>

            <label>
              Event Category (Points Auto-Assigned)
              <select
                value={eventType}
                onChange={e => setEventType(e.target.value)}
              >
                <option value="single">Single Event (1st: 5 pts, 2nd: 3 pts, 3rd: 1 pt)</option>
                <option value="group">Group Event (1st: 10 pts, 2nd: 6 pts, 3rd: 3 pts)</option>
              </select>
            </label>

            {['1st', '2nd', '3rd'].map(pos => (
              <div
                key={pos}
                style={{
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                  padding: '1rem',
                  marginTop: '1rem'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
                  <strong>
                    {pos} Place — {POINT_RULES[eventType][pos]} pts each
                  </strong>
                  <button
                    type="button"
                    className="outline-button"
                    onClick={() => addExtraWinner(pos)}
                    style={{ padding: '0.3rem 0.7rem', fontSize: '0.85rem' }}
                  >
                    <Plus size={14} /> Add Extra {pos}
                  </button>
                </div>

                {winners[pos].map((entry, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: winners[pos].length > 1 ? '1fr 1fr auto' : '1fr 1fr',
                      gap: '0.6rem',
                      marginBottom: '0.5rem',
                      alignItems: 'end'
                    }}
                  >
                    <label style={{ margin: 0 }}>
                      Participant / Group Name
                      <input
                        value={entry.participant_name}
                        onChange={e => updateWinnerField(pos, idx, 'participant_name', e.target.value)}
                        placeholder={eventType === 'group' ? 'Team / Group Name' : 'Student Name'}
                      />
                    </label>

                    <label style={{ margin: 0 }}>
                      Department (Team)
                      <input
                        value={entry.department}
                        onChange={e => updateWinnerField(pos, idx, 'department', e.target.value)}
                        placeholder="e.g. Economics / Chemistry"
                      />
                    </label>

                    {winners[pos].length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeWinnerSlot(pos, idx)}
                        aria-label="Remove extra winner"
                        style={{ padding: '0.55rem' }}
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            ))}

            <button className="dark-button" type="submit" style={{ marginTop: '1.25rem' }}>
              Publish All Winners
            </button>
          </form>

          <h3>Published Results ({results.length})</h3>

          {results.length === 0 && (
            <p className="muted">No results published yet.</p>
          )}

          {results.map(item => (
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
                    <strong>
                      {item.item_code ? `[${item.item_code}] ` : ''}
                      {item.event_name} ({item.position})
                    </strong>
                    <small style={{ display: 'block' }}>
                      {item.participant_name} · {item.department || item.team_name} · {item.points} pts ({item.event_type || 'single'})
                    </small>
                  </span>

                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(item.id)
                        const initial = {}
                        current.fields.forEach(f => {
                          initial[f] = item[f] ?? ''
                        })
                        setEditForm(initial)
                      }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteItem('results', item.id)}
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

      {tab === 'site_text' && (
        <form className="admin-form" onSubmit={handleSaveSiteText}>
          <h3>Edit Website Text</h3>
          <p className="muted">
            Change any headline, paragraph, or subtitle across the website and click Save All Text.
          </p>

          {textSections.map(group => (
            <div key={group.heading} style={{ marginTop: '1.5rem' }}>
              <h4 style={{ marginBottom: '0.75rem' }}>
                {group.heading}
              </h4>
              {group.keys.map(key => (
                <label key={key}>
                  {key.replace(/_/g, ' ')}
                  {(textEdits[key] || '').length > 70 ? (
                    <textarea
                      rows={3}
                      value={textEdits[key] || ''}
                      onChange={e =>
                        setTextEdits({ ...textEdits, [key]: e.target.value })
                      }
                    />
                  ) : (
                    <input
                      value={textEdits[key] || ''}
                      onChange={e =>
                        setTextEdits({ ...textEdits, [key]: e.target.value })
                      }
                    />
                  )}
                </label>
              ))}
            </div>
          ))}

          <button className="dark-button" type="submit" style={{ marginTop: '1rem' }}>
            Save All Website Text
          </button>
        </form>
      )}

      {tab === 'gallery' && (
        <>
          <form className="admin-form" onSubmit={handlePhotoUpload}>
            <h3>Upload a Photo</h3>

            <label>
              Select image file
              <input
                type="file"
                accept="image/*"
                onChange={e => setPhotoFile(e.target.files?.[0] || null)}
                required
              />
            </label>

            <label>
              Photo caption
              <input
                value={photoCaption}
                onChange={e => setPhotoCaption(e.target.value)}
                placeholder="Example: Inauguration Ceremony"
              />
            </label>

            <button className="dark-button" type="submit" disabled={uploading}>
              <Upload size={15} /> {uploading ? 'Uploading...' : 'Upload Photo'}
            </button>
          </form>

          <h3>Current Gallery Photos</h3>

          {gallery.length === 0 && (
            <p className="muted">No photos uploaded yet.</p>
          )}

          {gallery.map(item => (
            <div className="admin-item" key={item.id}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <img
                  src={item.image_url}
                  alt={item.caption || 'Gallery'}
                  style={{ width: '56px', height: '56px', objectFit: 'cover', borderRadius: '6px' }}
                />
                <span>{item.caption || 'Untitled photo'}</span>
              </div>
              <button onClick={() => deleteItem('gallery_items', item.id)}>
                Delete
              </button>
            </div>
          ))}
        </>
      )}

      {tab === 'stages' && (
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
      )}

      {['announcements', 'events'].includes(tab) && (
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
                    <strong>{item.title}</strong>
                    {tab === 'announcements' && item.body && (
                      <small style={{ display: 'block' }}>{item.body}</small>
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
