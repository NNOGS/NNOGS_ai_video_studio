
import { useEffect, useState } from 'react'
import './App.css'


const navigation = [
  { name: 'Dashboard', icon: '▦' },
  { name: 'Create Video', icon: '✦' },
  { name: 'My Projects', icon: '▤' },
  { name: 'Media Library', icon: '▧' },
]

function App() {
  const [activePage, setActivePage] = useState('Dashboard')
  const [prompt, setPrompt] = useState('')
  const [aspectRatio, setAspectRatio] = useState('16:9')
  const [duration, setDuration] = useState('10 seconds')
  const [resolution, setResolution] = useState('1080p')
  const [model, setModel] = useState('Select AI model') 

  const [backendStatus, setBackendStatus] = useState('checking')

  useEffect(() => {
  const checkBackend = async () => {
    try {
      const response = await fetch('/api/health')

      if (!response.ok) {
        throw new Error('Backend connection failed')
      }

      const data = await response.json()

      setBackendStatus(data.status === 'healthy' ? 'connected' : 'offline')
    } catch {
      setBackendStatus('offline')
    }
  }

  checkBackend()

  const interval = setInterval(checkBackend, 10000)

  return () => clearInterval(interval)
}, [])


  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">N</div>
          <div>
            <h2>NNOGS</h2>
            <span>AI VIDEO STUDIO</span>
          </div>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <nav className="navigation">
          {navigation.map((item) => (
            <button
              key={item.name}
              className={`nav-item ${
                activePage === item.name ? 'active' : ''
              }`}
              onClick={() => setActivePage(item.name)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <div className="sidebar-divider" />

        <button
          className={`nav-item ${
            activePage === 'Settings' ? 'active' : ''
          }`}
          onClick={() => setActivePage('Settings')}
        >
          <span className="nav-icon">⚙</span>
          Settings
        </button>

        <div className="sidebar-bottom">
          <div className="plan-card">
            <span className="plan-icon">✧</span>
            <h3>Your creative space</h3>
            <p>Your AI video workspace is ready.</p>
          </div>

          <div className="profile">
            <div className="avatar">N</div>
            <div>
              <strong>NNOGS Studio</strong>
              <span>Personal workspace</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            Workspace <span>/</span> {activePage}
          </div>

          <div className="topbar-right">
            <span className={`status-indicator ${backendStatus}`}>
  		<span className="status-dot" />

  		{backendStatus === 'checking' && 'Checking backend...'}
  		{backendStatus === 'connected' && 'Backend connected'}
  		{backendStatus === 'offline' && 'Backend offline'}
	    </span>
            <button className="notification-button" aria-label="Notifications">
              ♧
            </button>
          </div>
        </header>

        <div className="workspace">
          <section className="welcome-section">
            <div>
              <span className="eyebrow">YOUR CREATIVE WORKSPACE</span>
              <h1>Bring your ideas to life.</h1>
              <p>
                Create, organise and manage your AI-generated videos
                in one place.
              </p>
            </div>

            <div className="welcome-decoration">✦</div>
          </section>

          <section className="creation-section">
            <div className="section-heading">
              <div>
                <span className="section-kicker">AI VIDEO GENERATOR</span>
                <h2>Create a new video</h2>
                <p>Describe the video you want to bring to life.</p>
              </div>
              <span className="coming-badge">ENGINE CONNECTION PENDING</span>
            </div>

            <div className="creation-card">
              <label htmlFor="video-prompt">Video prompt</label>

              <textarea
                id="video-prompt"
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
                placeholder="Describe your scene, characters, actions, camera movements, lighting and visual style..."
                rows="5"
              />

              <div className="prompt-footer">
                <span>Be descriptive for better creative results.</span>
                <span>{prompt.length} characters</span>
              </div>

              <div className="settings-grid">
                <div className="setting-group">
                  <label htmlFor="aspect-ratio">Aspect ratio</label>
                  <select
                    id="aspect-ratio"
                    value={aspectRatio}
                    onChange={(event) => setAspectRatio(event.target.value)}
                  >
                    <option>16:9</option>
                    <option>9:16</option>
                    <option>1:1</option>
                    <option>4:5</option>
                  </select>
                </div>

                <div className="setting-group">
                  <label htmlFor="duration">Duration</label>
                  <select
                    id="duration"
                    value={duration}
                    onChange={(event) => setDuration(event.target.value)}
                  >
                    <option>5 seconds</option>
                    <option>10 seconds</option>
                    <option>15 seconds</option>
                    <option>30 seconds</option>
                  </select>
                </div>

                <div className="setting-group">
                  <label htmlFor="resolution">Resolution</label>
                  <select
                    id="resolution"
                    value={resolution}
                    onChange={(event) => setResolution(event.target.value)}
                  >
                    <option>720p</option>
                    <option>1080p</option>
                    <option>4K</option>
                  </select>
                </div>

                <div className="setting-group">
                  <label htmlFor="model">AI model</label>
                  <select
                    id="model"
                    value={model}
                    onChange={(event) => setModel(event.target.value)}
                  >
                    <option>Select AI model</option>
                  </select>
                </div>
              </div>

              <div className="creation-footer">
                <span className="engine-note">
                  AI generation will be enabled after engine integration.
                </span>

                <button className="generate-button" disabled>
                  <span>✦</span> Generate video
                </button>
              </div>
            </div>
          </section>

          <section className="projects-section">
            <div className="projects-heading">
              <div>
                <span className="section-kicker">YOUR LIBRARY</span>
                <h2>Recent projects</h2>
              </div>
              <button
                className="view-all-button"
                onClick={() => setActivePage('My Projects')}
              >
                View all →
              </button>
            </div>

            <div className="empty-projects">
              <div className="empty-icon">▧</div>
              <h3>Your creative journey starts here.</h3>
              <p>
                Your saved and generated videos will appear here
                when project storage is connected.
              </p>
            </div>
          </section>

          <footer className="footer">
            <span>NNOGS AI VIDEO STUDIO</span>
            <span>Built for creativity. Designed for possibilities.</span>
          </footer>
        </div>
      </main>
    </div>
  )
}

export default App
