import { useState, useEffect } from 'react'
import ApplicationForm from './components/ApplicationForm'
import ApplicationList from './components/ApplicationList'
import './App.css'

// The possible statuses an application can be in.
// The filter buttons and the form dropdown both use this list.
export const STATUSES = ['Saved', 'Applied', 'Interviewing', 'Offer', 'Rejected']

// The key our data is saved under in the browser's localStorage.
const STORAGE_KEY = 'job-applications'

// Entries shown the very first time the app opens, so the page is not empty:
// the roles being targeted plus the applications already sent. They are normal
// rows: edit or delete them from the UI like any other.
const SAMPLE_APPLICATIONS = [
  {
    id: 'sample-1',
    company: 'PwC ETIC',
    role: 'Full Stack Developer (Graduate Program)',
    link: 'https://pwc.wd3.myworkdayjobs.com/en-US/Global_Experienced_Careers/job/ETIC--Full-stack-Developer----Graduate-Program_754567WD',
    status: 'Saved',
    followUp: '2026-12-20',
    createdAt: Date.now(),
  },
  {
    id: 'sample-2',
    company: 'IQVIA',
    role: 'MERN Full Stack Developer',
    link: 'https://eg.jobiglo.com/job-mern-full-stack-developer-j-6b1a17ff8e54e2f8c204afb8',
    status: 'Saved',
    followUp: '2026-12-20',
    createdAt: Date.now(),
  },
  {
    id: 'sample-3',
    company: 'Systems Limited',
    role: 'Junior Frontend Angular Developer',
    link: 'https://techny.dev/jobs/junior-frontend-angular-developer-systems-limited-egypt-b567e9',
    status: 'Saved',
    followUp: '2026-12-22',
    createdAt: Date.now(),
  },
  {
    id: 'sample-4',
    company: 'iSharp',
    role: 'Software Developer Internship',
    link: '',
    status: 'Applied',
    followUp: '2026-12-08',
    createdAt: Date.now(),
  },
  {
    id: 'sample-5',
    company: 'Pelcro',
    role: 'Junior Frontend Developer',
    link: '',
    status: 'Applied',
    followUp: '2026-12-11',
    createdAt: Date.now(),
  },
  {
    id: 'sample-6',
    company: 'Hunt ERP',
    role: 'Student Internship',
    link: '',
    status: 'Applied',
    followUp: '2026-12-04',
    createdAt: Date.now(),
  },
]

// Read saved applications from localStorage.
// Runs once when the app first loads.
function loadApplications() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) return JSON.parse(saved)
  } catch {
    // If the saved data is somehow corrupted, fall through to the samples.
  }
  return SAMPLE_APPLICATIONS
}

export default function App() {
  // The full list of applications (the single source of truth).
  const [applications, setApplications] = useState(loadApplications)

  // Which status the list is filtered by. 'All' means no filtering.
  const [statusFilter, setStatusFilter] = useState('All')

  // The application currently being edited, or null when adding a new one.
  const [editing, setEditing] = useState(null)

  // Every time `applications` changes, save the whole list to localStorage
  // so it survives a page refresh.
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(applications))
  }, [applications])

  // Called by the form when adding a new application.
  function addApplication(data) {
    const newApplication = {
      ...data,
      id: crypto.randomUUID(), // unique id so we can find it later
      createdAt: Date.now(),
    }
    setApplications([newApplication, ...applications]) // newest on top
  }

  // Called by the form when saving edits to an existing application.
  function updateApplication(id, data) {
    setApplications(
      applications.map((app) => (app.id === id ? { ...app, ...data } : app))
    )
    setEditing(null) // close edit mode
  }

  // Delete is permanent: filter keeps every application except this id.
  function deleteApplication(id) {
    if (window.confirm('Delete this application?')) {
      setApplications(applications.filter((app) => app.id !== id))
    }
  }

  // The list actually shown on screen, after applying the status filter.
  const visibleApplications =
    statusFilter === 'All'
      ? applications
      : applications.filter((app) => app.status === statusFilter)

  return (
    <div className="app">
      <header className="app-header">
        <h1>Job Application Tracker</h1>
        <p className="subtitle">
          {applications.length}{' '}
          {applications.length === 1 ? 'application' : 'applications'} tracked
        </p>
      </header>

      <ApplicationForm
        key={editing ? editing.id : 'new'} // reset the form when switching edit target
        initial={editing}
        onAdd={addApplication}
        onUpdate={updateApplication}
        onCancelEdit={() => setEditing(null)}
      />

      {/* Filter buttons: All + one per status */}
      <div className="filters">
        {['All', ...STATUSES].map((status) => (
          <button
            key={status}
            className={statusFilter === status ? 'filter active' : 'filter'}
            onClick={() => setStatusFilter(status)}
          >
            {status}
          </button>
        ))}
      </div>

      <ApplicationList
        applications={visibleApplications}
        onEdit={setEditing}
        onDelete={deleteApplication}
      />
    </div>
  )
  }
