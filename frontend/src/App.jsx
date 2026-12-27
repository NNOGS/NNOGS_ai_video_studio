
import { useEffect, useState } from 'react'
import './App.css'


const navigation = [
  { name: 'Dashboard', icon: '▦' },
  { name: 'Create Video', icon: '✦' },
  { name: 'My Projects', icon: '▤' },
  { name: 'Media Library', icon: '▧' },
]

// Format project dates for display
function formatProjectDate(dateString) {
  if (!dateString) return 'Not available'

  const date = new Date(`${dateString.replace(' ', 'T')}Z`)

  if (Number.isNaN(date.getTime())) {
    return 'Not available'
  }

  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

function App() {
  const [activePage, setActivePage] = useState('Dashboard')
  const [prompt, setPrompt] = useState('')
  const [aspectRatio, setAspectRatio] = useState('16:9')
  const [duration, setDuration] = useState('10 seconds')
  const [resolution, setResolution] = useState('1080p')
  const [model, setModel] = useState('Select AI model') 

  const [backendStatus, setBackendStatus] = useState('checking')
  const [projects, setProjects] = useState([])
  const [selectedProjectId, setSelectedProjectId] = useState(null)

  // Project search and filtering states
  const [projectSearch, setProjectSearch] = useState('')
  const [projectStatusFilter, setProjectStatusFilter] = useState('all')
  const [projectSort, setProjectSort] = useState('newest')

  const [projectTitle, setProjectTitle] = useState('')
  const [projectsLoading, setProjectsLoading] = useState(true)
  const [projectError, setProjectError] = useState('')
  const [savingProject, setSavingProject] = useState(false)
  const [projectMessage, setProjectMessage] = useState('')

  // Project editing states
  const [editingProjectId, setEditingProjectId] = useState(null)
  const [editProjectData, setEditProjectData] = useState({
    title: '',
    prompt: '',
    aspect_ratio: '16:9',
    duration: 10,
    resolution: '1080p',
    model: 'default',
 })
 const [updatingProject, setUpdatingProject] = useState(false)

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

useEffect(() => {
  const fetchProjects = async () => {
    try {
      setProjectsLoading(true)
      setProjectError('')

      const response = await fetch('/api/projects')

      if (!response.ok) {
        throw new Error('Unable to retrieve saved projects.')
      }

      const data = await response.json()

      setProjects(data.data)
    } catch (error) {
      setProjectError(error.message)
    } finally {
      setProjectsLoading(false)
    }
  }

  fetchProjects()
}, [])

const handleSaveProject = async () => {
  if (!projectTitle.trim() || !prompt.trim()) {
    setProjectMessage('Please provide both a project title and video prompt.')
    return
  }

  try {
    setSavingProject(true)
    setProjectMessage('')
    setProjectError('')

    const projectData = {
      title: projectTitle.trim(),
      prompt: prompt.trim(),
      aspect_ratio: aspectRatio,
      duration: Number.parseInt(duration, 10),
      resolution,
      model: model === 'Select AI model' ? 'default' : model,
      status: 'draft',
    }

    const response = await fetch('/api/projects', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(projectData),
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Unable to save project.')
    }

    setProjects((currentProjects) => [
      data.data,
      ...currentProjects,
    ])

    setProjectTitle('')
    setPrompt('')
    setProjectMessage('Project saved successfully.')
  } catch (error) {
    setProjectError(error.message)
  } finally {
    setSavingProject(false)
  }
}

// Delete an existing project
const handleDeleteProject = async (projectId) => {
  const confirmed = window.confirm(
    'Are you sure you want to delete this project? This action cannot be undone.'
  )

  if (!confirmed) return

  try {
    setProjectError('')
    setProjectMessage('')

    const response = await fetch(`/api/projects/${projectId}`, {
      method: 'DELETE',
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Unable to delete project.')
    }

    setProjects((currentProjects) =>
      currentProjects.filter((project) => project.id !== projectId)
    )

    setProjectMessage('Project deleted successfully.')
  } catch (error) {
    setProjectError(error.message)
  }
}

// Open project details
const openProjectDetails = (projectId) => {
  setSelectedProjectId(projectId)
}

// Start editing a project
const startEditingProject = (project) => {
  setEditingProjectId(project.id)

  setEditProjectData({
    title: project.title,
    prompt: project.prompt,
    aspect_ratio: project.aspect_ratio,
    duration: project.duration,
    resolution: project.resolution,
    model: project.model,
  })

  setProjectMessage('')
  setProjectError('')
}

// Update an editing field
const handleEditChange = (event) => {
  const { name, value } = event.target

  setEditProjectData((currentData) => ({
    ...currentData,
    [name]: name === 'duration' ? Number(value) : value,
  }))
}

// Save project changes
const handleUpdateProject = async (projectId) => {
  if (!editProjectData.title.trim() || !editProjectData.prompt.trim()) {
    setProjectError('Project title and prompt cannot be empty.')
    return
  }

  try {
    setUpdatingProject(true)
    setProjectError('')
    setProjectMessage('')

    const response = await fetch(`/api/projects/${projectId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(editProjectData),
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Unable to update project.')
    }

    setProjects((currentProjects) =>
      currentProjects.map((project) =>
        project.id === projectId ? data.data : project
      )
    )

    setEditingProjectId(null)
    setProjectMessage('Project updated successfully.')
  } catch (error) {
    setProjectError(error.message)
  } finally {
    setUpdatingProject(false)
  }
}

// Cancel project editing
const cancelEditingProject = () => {
  setEditingProjectId(null)
  setProjectError('')
  setProjectMessage('')
}

// Filter projects by search text and status
const filteredProjects = projects.filter((project) => {
  const searchTerm = projectSearch.toLowerCase().trim()

  const matchesSearch =
    project.title.toLowerCase().includes(searchTerm) ||
    project.prompt.toLowerCase().includes(searchTerm)

  const matchesStatus =
    projectStatusFilter === 'all' ||
    project.status === projectStatusFilter

  return matchesSearch && matchesStatus
})

// Sort filtered projects
const sortedProjects = [...filteredProjects].sort((a, b) => {
  if (projectSort === 'oldest') {
    return new Date(a.created_at) - new Date(b.created_at)
  }

  if (projectSort === 'title') {
    return a.title.localeCompare(b.title)
  }

  return new Date(b.created_at) - new Date(a.created_at)
})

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
              <label htmlFor="project-title">Project title</label>
               
              <input
                 id="project-title"
                 type="text"
                 value={projectTitle}
                 onChange={(event) => setProjectTitle(event.target.value)}
                 placeholder="Give your video project a name..."
                 maxLength={120}
               />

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

  		<div className="creation-actions">
    		  <button
      		    className="save-project-button"
      		    onClick={handleSaveProject}
      		    disabled={savingProject}
    		  >
      		    {savingProject ? 'Saving...' : 'Save Project'}
   		  </button>

    		  <button className="generate-button" disabled>
      		    <span>✦</span> Generate video
    		  </button>
  		 </div>
		</div>

		{projectMessage && (
  		  <p className="project-message">{projectMessage}</p>
		)}

		{projectError && (
  		  <p className="project-error">{projectError}</p>
		)}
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
	    

    <div className="project-search-controls">
  <input
    type="search"
    value={projectSearch}
    onChange={(event) => setProjectSearch(event.target.value)}
    placeholder="Search projects by title or prompt..."
    aria-label="Search projects"
  />

  <select
    value={projectStatusFilter}
    onChange={(event) => setProjectStatusFilter(event.target.value)}
    aria-label="Filter projects by status"
  >
    <option value="all">All statuses</option>
    <option value="draft">Draft</option>
    <option value="queued">Queued</option>
    <option value="generating">Generating</option>
    <option value="completed">Completed</option>
    <option value="failed">Failed</option>
  </select>

<select
  value={projectSort}
  onChange={(event) => setProjectSort(event.target.value)}
  aria-label="Sort projects"
>
  <option value="newest">Newest first</option>
  <option value="oldest">Oldest first</option>
  <option value="title">Title (A–Z)</option>
</select>
</div>

            <div className="projects-list">
  	      {projectsLoading ? (
   	        <div className="empty-projects">
      		  <h3>Loading your projects...</h3>
      		  <p>Please wait while your project library loads.</p>
    	        </div>
  	     ) : projects.length === 0 ? (
    		<div className="empty-projects">
      		  <div className="empty-icon">▧</div>
      		  <h3>Your creative journey starts here.</h3>
      		  <p>
       		    Your saved and generated videos will appear here
       		    once you create your first project.
     		  </p>
    		 </div>
  		) : filteredProjects.length === 0 ? (
  		  <div className="empty-projects">
    		    <h3>No matching projects found.</h3>
    		    <p>Try another search term or choose a different status.</p>
  		  </div>
		) : (
  		  sortedProjects.map((project) => (
      		   <article className="project-card" key={project.id}>
        	     <div className="project-card-header">
  			<div>
    			  <h3>{project.title}</h3>
    			  <span className={`project-status ${project.status}`}>{project.status}</span>
  		        </div>

  			<div className="project-card-actions">
  			  <span className="project-id">#{project.id}</span>
			 <button
 			  className="view-project-button"
  			  onClick={() => openProjectDetails(project.id)}
			  >
  			  View Details
			 </button>

 			  <button
   			    className="edit-project-button"
    			    onClick={() => startEditingProject(project)}
  			  >
   			    Edit
  			  </button>

  			  <button
   			    className="delete-project-button"
   			    onClick={() => handleDeleteProject(project.id)}
  			  >
     			    Delete
  			  </button>
			 </div>
			</div>

                 {selectedProjectId === project.id ? (
  <div className="compact-project-details">
    <div className="compact-details-heading">
      <h4>Project details</h4>
      <button
        className="close-project-details-button"
        onClick={() => setSelectedProjectId(null)}
      >
        Close Details
      </button>
    </div>

    <div className="compact-prompt">
      <strong>Video prompt</strong>
      <p>{project.prompt}</p>
    </div>

    <div className="compact-production-settings">
      <div>
        <span>Aspect ratio</span>
        <strong>{project.aspect_ratio}</strong>
      </div>
      <div>
        <span>Duration</span>
        <strong>{project.duration} seconds</strong>
      </div>
      <div>
        <span>Resolution</span>
        <strong>{project.resolution}</strong>
      </div>
      <div>
        <span>AI model</span>
        <strong>{project.model}</strong>
      </div>
    </div>

    <div className="compact-project-timestamps">
      <span>Created: {formatProjectDate(project.created_at)}</span>
      <span>Updated: {formatProjectDate(project.updated_at)}</span>
    </div>
  </div>
) : editingProjectId === project.id ? (
  		   <div className="project-edit-form">
    		     <label>Project title</label>
   		     <input
     		       type="text"
    		       name="title"
     		       value={editProjectData.title}
      		       onChange={handleEditChange}
     		       maxLength={120}
   		     />

        	     <label>Video prompt</label>
    		     <textarea
      		       name="prompt"
      		       value={editProjectData.prompt}
      		       onChange={handleEditChange}
     		       rows={5}
     		       maxLength={5000}
   		     />

    		     <label>Aspect ratio</label>
        	     <input  
      		       type="text"
     		       name="aspect_ratio"
    		       value={editProjectData.aspect_ratio}
     		       onChange={handleEditChange}
    		    />

    <label>Duration (seconds)</label>
    <input
      type="number"
      name="duration"
      min="1"
      value={editProjectData.duration}
      onChange={handleEditChange}
    />

    <label>Resolution</label>
    <input
      type="text"
      name="resolution"
      value={editProjectData.resolution}
      onChange={handleEditChange}
    />

    <label>AI model</label>
    <input
      type="text"
      name="model"
      value={editProjectData.model}
      onChange={handleEditChange}
    />

    <div className="project-edit-actions">
      <button
        className="save-edit-button"
        onClick={() => handleUpdateProject(project.id)}
        disabled={updatingProject}
      >
        {updatingProject ? 'Saving...' : 'Save Changes'}
      </button>

      <button
        className="cancel-edit-button"
        onClick={cancelEditingProject}
        disabled={updatingProject}
      >
        Cancel
      </button>
    </div>
  </div>
) : (
  <>
    <p className="project-prompt">{project.prompt}</p>

    <div className="project-details">
      <span>{project.aspect_ratio}</span>
      <span>{project.duration} seconds</span>
      <span>{project.resolution}</span>
      <span>{project.model}</span>
    </div>

    <div className="project-timestamps">
      <span>
        Created: {formatProjectDate(project.created_at)}
      </span>

      <span>
        Last updated: {formatProjectDate(project.updated_at)}
      </span>
    </div>
  </>
)}
      		    </article>
   		  ))
                )}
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
