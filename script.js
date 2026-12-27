const $ = selector => document.querySelector(selector)
const menu = $('#menu')
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', open)
  $('#links').classList.toggle('open', open)
  if (open) $('#links a').focus()
}
menu.onclick = () => toggleMenu(!$('#links').classList.contains('open'))
$('#links').onclick = () => toggleMenu(false)
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && $('#links').classList.contains('open')) {
    toggleMenu(false)
    menu.focus()
  }
})
function setTheme(dark) {
  document.body.classList.toggle('dark', dark)
  $('#theme').setAttribute('aria-pressed', dark)
}
try { setTheme(localStorage.theme === 'dark') } catch {}
$('#theme').onclick = () => {
  setTheme(!document.body.classList.contains('dark'))
  try { localStorage.theme = document.body.className } catch {}
}
const filters = document.querySelectorAll('.filters button')
filters.forEach((button, i) => button.onclick = () => {
  filters.forEach(item => item.setAttribute('aria-pressed', item === button))
  document.querySelectorAll('[data-group]').forEach(card => {
    card.hidden = i !== 0 && Number(card.dataset.group) !== i
  })
})
let closed = []
window.onbeforeprint = () => {
  closed = [...document.querySelectorAll('details:not([open])')]
  closed.forEach(item => item.open = true)
}
window.onafterprint = () => closed.forEach(item => item.open = false)
if ($('#copy')) {
  const email = $('#contact a').textContent
  $('#copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(email)
      $('#copy').textContent = 'Copied'
    } catch { $('#copy').textContent = 'Select the email address to copy' }
  }
}

const contactForm = $('#contact form')
const sendButton = contactForm.querySelector('button[type="submit"]')
const sendStatus = $('#send-status')
const fields = contactForm.querySelectorAll('input[required], textarea')
const messageField = contactForm.elements.message

contactForm.addEventListener('input', () => {
  sendStatus.textContent = ''
  messageField.setCustomValidity(messageField.value.trim() ? '' : 'Please enter a message.')
})

contactForm.addEventListener('submit', async event => {
  event.preventDefault()
  if (sendButton.disabled || !contactForm.reportValidity()) return
  const data = new FormData(contactForm)
  if (data.get('_honey')) return

  sendButton.disabled = true
  sendButton.textContent = 'Sending...'
  sendStatus.textContent = 'Sending your message...'
  fields.forEach(field => field.readOnly = true)
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 20000)
  try {
    const response = await fetch(contactForm.action, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: data,
      signal: controller.signal
    })
    if (!response.ok) throw new Error('Submission failed')
    const result = await response.json()
    if (result.success !== true && result.success !== 'true') {
      throw new Error('Submission not confirmed')
    }
    contactForm.reset()
    sendStatus.textContent = 'Thank you! Your message has been sent directly to Adam Momin.'
  } catch {
    sendStatus.textContent = 'We couldn’t confirm delivery. Please use the Copy email button above to contact adammomin100@gmail.com.'
  } finally {
    clearTimeout(timeout)
    fields.forEach(field => field.readOnly = false)
    sendButton.disabled = false
    sendButton.textContent = 'Send Message'
  }
})
