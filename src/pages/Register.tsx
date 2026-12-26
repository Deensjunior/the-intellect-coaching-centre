
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { CheckCircle2 } from 'lucide-react'

const programmes = [
  'JAMB Preparation',
  'WAEC Preparation',
  'NECO Preparation',
  'Post-UTME Preparation',
  'Ordinary Secondary School Lessons'
]

export default function Register() {
  const [step, setStep] = useState(1)
  const [done, setDone] = useState(false)
  const [ref, setRef] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    email: '',
    gender: '',
    programme: '',
    previous_level: '',
    guardian_name: '',
    guardian_phone: ''
  })

  const change = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (!isSupabaseConfigured || !supabase) {
      setError('Online registration is not connected yet.')
      return
    }

    setBusy(true)

    try {
      // Get the currently signed-in student
      const { data: { user }, error: authError } =
        await supabase.auth.getUser()

      if (authError || !user) {
        setError('Please sign in before submitting your registration.')
        return
      }

      const registrationRef =
        `TICC-${new Date().getFullYear()}-${crypto.randomUUID()
          .slice(0, 8).toUpperCase()}`

      // Submit registration linked to the student's profile
      const { error: err } = await supabase
        .from('registrations')
        .insert({
          registration_ref: registrationRef,
          profile_id: user.id,
          full_name: form.full_name,
          phone: form.phone,
          email: form.email || null,
          gender: form.gender,
          programme_name: form.programme,
          previous_level: form.previous_level,
          guardian_name: form.guardian_name || null,
          guardian_phone: form.guardian_phone || null,
          status: 'pending'
        })

      if (err) {
        setError(err.message)
        return
      }

      setRef(registrationRef)
      setDone(true)

    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Something went wrong.'
      )
    } finally {
      setBusy(false)
    }
  }

  if (done) {
    return (
      <div className="form-page">
        <div className="success-card">
          <CheckCircle2 size={54} />
          <h1>Registration received</h1>
          <p>
            Your details have been submitted.
            Keep this reference for follow-up.
          </p>

          <div className="reference">{ref}</div>

          <p className="muted">
            Your registration is pending review.
            This is not a payment receipt or proof of admission.
          </p>

          <Link className="btn btn-primary" to="/">
            Back to home
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="form-page">
      <div className="form-intro">
        <div className="eyebrow">ADMISSIONS · ONLINE FORM</div>

        <h1>
          Start your<br />
          <span>registration.</span>
        </h1>

        <p>
          Share your details and our admissions team
          will guide you through the next steps.
        </p>

        <div className="form-step">
          <span className={step === 1 ? 'current' : ''}>
            01 Personal details
          </span>
          <i />
          <span className={step === 2 ? 'current' : ''}>
            02 Programme
          </span>
        </div>
      </div>

      <form
        className="form-card"
        onSubmit={
          step === 1
            ? (e) => {
                e.preventDefault()
                if (form.full_name && form.phone && form.gender) {
                  setError('')
                  setStep(2)
                } else {
                  setError(
                    'Please complete your name, phone number and gender.'
                  )
                }
              }
            : submit
        }
      >
        <h2>
          {step === 1 ? 'Your details' : 'Programme information'}
        </h2>

        {step === 1 ? (
          <>
            <label>
              Full name
              <input
                required
                name="full_name"
                value={form.full_name}
                onChange={change}
                placeholder="Enter your full name"
              />
            </label>

            <div className="two-fields">
              <label>
                Phone number
                <input
                  required
                  name="phone"
                  value={form.phone}
                  onChange={change}
                  placeholder="080…"
                />
              </label>

              <label>
                Email (optional)
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={change}
                  placeholder="you@example.com"
                />
              </label>
            </div>

            <label>
              Gender
              <select
                required
                name="gender"
                value={form.gender}
                onChange={change}
              >
                <option value="">Select gender</option>
                <option>Female</option>
                <option>Male</option>
                <option>Prefer not to say</option>
              </select>
            </label>

            <button className="btn btn-primary full" type="submit">
              Continue <span>→</span>
            </button>
          </>
        ) : (
          <>
            <label>
              Select programme
              <select
                required
                name="programme"
                value={form.programme}
                onChange={change}
              >
                <option value="">Choose a programme</option>
                {programmes.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>

            <label>
              Previous educational level
              <input
                required
                name="previous_level"
                value={form.previous_level}
                onChange={change}
                placeholder="e.g. SS2, SS3, graduate"
              />
            </label>

            <div className="two-fields">
              <label>
                Parent/guardian name
                <input
                  name="guardian_name"
                  value={form.guardian_name}
                  onChange={change}
                />
              </label>

              <label>
                Guardian phone
                <input
                  name="guardian_phone"
                  value={form.guardian_phone}
                  onChange={change}
                />
              </label>
            </div>

            <div className="notice">
              Monthly coaching fee: <b>₦6,000</b>.
              Payment is arranged through WhatsApp or in person.
              Do not send money to an unverified account.
            </div>

            <div className="two-fields">
              <button
                type="button"
                className="btn btn-quiet"
                onClick={() => setStep(1)}
              >
                Back
              </button>

              <button
                disabled={busy}
                className="btn btn-primary"
                type="submit"
              >
                {busy ? 'Submitting…' : 'Submit registration'}
              </button>
            </div>
          </>
        )}

        {error && <p className="error-text">{error}</p>}

        <p className="form-foot">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </form>
    </div>
  )
}
