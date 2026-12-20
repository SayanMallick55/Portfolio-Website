import { useState } from 'react'
import { FiArrowUpRight, FiSend } from 'react-icons/fi'

import { socialLinks } from '../../data/socialLinks'

const email = socialLinks.find(link => link.label === 'Email')
const initialValues = { name: '', email: '', message: '' }
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validate(values) {
  const errors = {}
  if (!values.name.trim()) errors.name = 'Please enter your name.'
  if (!values.email.trim()) errors.email = 'Please enter your email address.'
  else if (!emailPattern.test(values.email)) errors.email = 'Enter a valid email address.'
  if (!values.message.trim()) errors.message = 'Please include a message.'
  return errors
}

export function Contact() {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle')
  const [submissionError, setSubmissionError] = useState('')

  function updateField(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
    if (status !== 'idle') setStatus('idle')
    setSubmissionError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validate(values)
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors)
      event.currentTarget.elements.namedItem(Object.keys(nextErrors)[0])?.focus()
      return
    }

    const accessKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY
    if (!accessKey) {
      setSubmissionError('The contact form is temporarily unavailable. Please use LinkedIn to get in touch.')
      setStatus('error')
      return
    }

    setStatus('sending')
    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: accessKey,
          name: values.name.trim(),
          email: values.email.trim(),
          message: values.message.trim(),
          subject: `Portfolio transmission from ${values.name.trim()}`,
        }),
      })
      const result = await response.json()
      if (!response.ok || !result.success) {
        throw new Error(result.message || `Web3Forms request failed (${response.status}).`)
      }
      setValues(initialValues)
      setStatus('success')
    } catch (error) {
      setSubmissionError(error instanceof Error ? error.message : 'Unable to establish connection. Please try again.')
      setStatus('error')
    }
  }

  return (
    <section id="contact" className="chapter">
      <div className="wrap">
        <div className="outro">
          <div>
            <p className="eyebrow">Available for opportunities</p>
            <h2>Get in touch<span>.</span></h2>
            <a className="email" href={email.href}>{email.href.slice(7)} <FiArrowUpRight /></a>
          </div>
          <form onSubmit={handleSubmit} noValidate>
            {Object.keys(initialValues).map(name => {
              const Field = name === 'message' ? 'textarea' : 'input'
              return (
                <label key={name}>
                  {name}
                  <Field id={'contact-' + name} name={name} required value={values[name]} onChange={updateField}
                    {...(name === 'message' ? { rows: 4 } : { type: name === 'email' ? 'email' : 'text', autoComplete: name })}
                    disabled={status === 'sending'} aria-invalid={Boolean(errors[name])}
                    aria-describedby={errors[name] ? name + '-error' : undefined} />
                  {errors[name] && <small id={name + '-error'}>{errors[name]}</small>}
                </label>
              )
            })}
            <button className="primary" disabled={status === 'sending'}>
              {status === 'sending' ? 'Sending...' : 'Send message'} <FiSend />
            </button>
            {status === 'success' && <p role="status">Thanks, your message was sent.</p>}
            {status === 'error' && <p role="alert">{submissionError}</p>}
          </form>
        </div>
        <footer>
          {socialLinks.filter(link => link !== email).map(link => <a key={link.label} href={link.href} target="_blank" rel="noreferrer">{link.label}</a>)}
          <a href="/resume/Sayan_Mallick_Resume.pdf" download>Résumé</a>
          <a href="#home">Back to top ↑</a>
        </footer>
      </div>
    </section>
  )
}
