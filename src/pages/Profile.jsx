import { useState } from 'react'
import { AlertCircle, CheckCircle2, LoaderCircle } from 'lucide-react'
import { Avatar } from '../components/ui/Avatar.jsx'
import { Button } from '../components/ui/Button.jsx'
import { Input } from '../components/ui/Input.jsx'
import { useProfile } from '../hooks/useProfile.js'
import { getFriendlyAuthError, updatePassword } from '../services/authService.js'
import { validateDisplayName } from '../utils/validation.js'

function formatMemberSince(value) {
  if (!value) return 'Not available'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Not available'
  return new Intl.DateTimeFormat(undefined, {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}

export default function Profile() {
  const { user, profile, loading, error, refresh, updateProfile, createProfile } = useProfile()
  const [editing, setEditing] = useState(false)
  const [draftName, setDraftName] = useState('')
  const [fieldError, setFieldError] = useState('')
  const [saveError, setSaveError] = useState('')
  const [success, setSuccess] = useState('')
  const [saving, setSaving] = useState(false)
  const [creating, setCreating] = useState(false)

  // Password change state
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordFieldError, setPasswordFieldError] = useState('')
  const [passwordSaveError, setPasswordSaveError] = useState('')
  const [passwordSuccess, setPasswordSuccess] = useState('')
  const [updatingPassword, setUpdatingPassword] = useState(false)

  const displayName = profile?.display_name || user?.user_metadata?.display_name || user?.email || 'Account'

  function beginEditing() {
    setDraftName(displayName)
    setFieldError('')
    setSaveError('')
    setSuccess('')
    setEditing(true)
  }

  function cancelEditing() {
    setDraftName('')
    setFieldError('')
    setSaveError('')
    setEditing(false)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const validationError = validateDisplayName(draftName)
    if (validationError) {
      setFieldError(validationError)
      return
    }

    setSaving(true)
    setFieldError('')
    setSaveError('')
    setSuccess('')

    try {
      await updateProfile({ display_name: draftName.trim() })
      setEditing(false)
      setDraftName('')
      setSuccess('Profile updated successfully.')
    } catch {
      setSaveError('Your profile could not be saved. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  async function handleCreateProfile() {
    setCreating(true)
    try {
      await createProfile()
    } catch {
      setSaveError('Your profile could not be created. Please try again.')
    } finally {
      setCreating(false)
    }
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault()

    if (!newPassword) {
      setPasswordFieldError('New password is required.')
      setPasswordSaveError('')
      setPasswordSuccess('')
      return
    }

    if (newPassword.length < 6) {
      setPasswordFieldError('Password must be at least 6 characters.')
      setPasswordSaveError('')
      setPasswordSuccess('')
      return
    }

    if (!confirmPassword) {
      setPasswordFieldError('Please confirm your new password.')
      setPasswordSaveError('')
      setPasswordSuccess('')
      return
    }

    if (newPassword !== confirmPassword) {
      setPasswordFieldError('Passwords do not match.')
      setPasswordSaveError('')
      setPasswordSuccess('')
      return
    }

    setUpdatingPassword(true)
    setPasswordFieldError('')
    setPasswordSaveError('')
    setPasswordSuccess('')

    try {
      const { error: updateError } = await updatePassword(newPassword)
      if (updateError) {
        setPasswordSaveError(getFriendlyAuthError(updateError))
        return
      }
      setNewPassword('')
      setConfirmPassword('')
      setPasswordSuccess('Password updated successfully.')
    } catch (err) {
      setPasswordSaveError(getFriendlyAuthError(err))
    } finally {
      setUpdatingPassword(false)
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-muted">Account</p>
        <h2 className="mt-2 tm-heading-2">Profile</h2>
        <p className="mt-2 max-w-2xl tm-meta">Manage the personal details connected to your TaskMaster account.</p>
      </div>

      {loading && (
        <section className="tm-card flex items-center gap-3 p-6 text-muted">
          <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" />
          <span>Loading profile...</span>
        </section>
      )}

      {!loading && error && (
        <section className="tm-card p-5" role="alert">
          <div className="tm-form-message tm-form-message--error">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            {error.includes('not been created') && (
              <Button type="button" size="sm" onClick={handleCreateProfile} disabled={creating}>
                {creating ? 'Creating...' : 'Create profile'}
              </Button>
            )}
            <Button type="button" variant="secondary" size="sm" onClick={refresh} disabled={creating}>
              Try again
            </Button>
          </div>
        </section>
      )}

      {!loading && !error && (
        <>
          <section className="tm-card p-5 sm:p-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <Avatar name={displayName} className="tm-profile-avatar" />
              <div className="min-w-0">
                <h3 className="break-words text-xl font-semibold text-foreground">{displayName}</h3>
                <p className="mt-1 break-all text-sm text-muted">{user?.email || 'Email unavailable'}</p>
              </div>
            </div>
          </section>

          <section className="tm-card p-5 sm:p-6">
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h3 className="text-lg font-semibold text-foreground">Profile information</h3>
                <p className="mt-1 text-sm text-muted">Your display name is shown across the app.</p>
              </div>
              {!editing && (
                <Button type="button" variant="secondary" size="sm" onClick={beginEditing}>
                  Edit profile
                </Button>
              )}
            </div>

            {editing ? (
              <form className="max-w-xl space-y-5" onSubmit={handleSubmit} noValidate>
                <Input
                  id="profile-display-name"
                  label="Display name"
                  name="displayName"
                  value={draftName}
                  onChange={(event) => {
                    setDraftName(event.target.value)
                    setFieldError('')
                    setSaveError('')
                  }}
                  error={fieldError}
                  maxLength={80}
                  required
                />
                {saveError && (
                  <p className="tm-form-message tm-form-message--error" role="alert">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    {saveError}
                  </p>
                )}
                <div className="flex flex-col-reverse gap-3 sm:flex-row">
                  <Button type="button" variant="secondary" onClick={cancelEditing} disabled={saving}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={saving}>
                    {saving && <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />}
                    {saving ? 'Saving...' : 'Save changes'}
                  </Button>
                </div>
              </form>
            ) : (
              <div className="flex items-center justify-between gap-4 border-t border-border pt-4">
                <span className="text-sm font-medium text-foreground">Display name</span>
                <span className="break-words text-right text-sm text-muted">{displayName}</span>
              </div>
            )}

            {success && (
              <p className="tm-form-message tm-form-message--success mt-4" role="status">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                {success}
              </p>
            )}
          </section>

          <section className="tm-card p-5 sm:p-6">
            <div className="mb-5">
              <h3 className="text-lg font-semibold text-foreground">Account</h3>
              <p className="mt-1 text-sm text-muted">Your email is managed by Supabase Auth.</p>
            </div>
            <dl className="divide-y divide-border border-y border-border">
              <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <dt className="text-sm font-medium text-foreground">Email</dt>
                <dd className="break-all text-sm text-muted">{user?.email || 'Not available'}</dd>
              </div>
              <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <dt className="text-sm font-medium text-foreground">Member since</dt>
                <dd className="text-sm text-muted">{formatMemberSince(profile?.created_at)}</dd>
              </div>
            </dl>
          </section>

          <section className="tm-card p-5 sm:p-6" aria-labelledby="security-heading">
            <div className="mb-5">
              <h3 id="security-heading" className="text-lg font-semibold text-foreground">
                Account security
              </h3>
              <p className="mt-1 text-sm text-muted">Update your password to keep your account secure.</p>
            </div>

            <form className="max-w-xl space-y-5" onSubmit={handlePasswordSubmit} noValidate>
              <Input
                id="profile-new-password"
                label="New password"
                name="newPassword"
                type="password"
                value={newPassword}
                onChange={(event) => {
                  setNewPassword(event.target.value)
                  setPasswordFieldError('')
                  setPasswordSaveError('')
                }}
                autoComplete="new-password"
                required
              />

              <Input
                id="profile-confirm-password"
                label="Confirm new password"
                name="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(event) => {
                  setConfirmPassword(event.target.value)
                  setPasswordFieldError('')
                  setPasswordSaveError('')
                }}
                autoComplete="new-password"
                required
              />

              {passwordFieldError && (
                <p className="tm-form-message tm-form-message--error" role="alert">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  {passwordFieldError}
                </p>
              )}

              {passwordSaveError && (
                <p className="tm-form-message tm-form-message--error" role="alert">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  {passwordSaveError}
                </p>
              )}

              {passwordSuccess && (
                <p className="tm-form-message tm-form-message--success" role="status">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  {passwordSuccess}
                </p>
              )}

              <div className="flex">
                <Button type="submit" disabled={updatingPassword}>
                  {updatingPassword && <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  {updatingPassword ? 'Updating password...' : 'Update password'}
                </Button>
              </div>
            </form>
          </section>
        </>
      )}
    </div>
  )
}
