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
  $('form').onsubmit = event => {
    event.preventDefault()
    const data = new FormData(event.target)
    location.href = 'mailto:' + email + '?subject=Portfolio%20inquiry&body=' +
      encodeURIComponent([data.get('message'),data.get('sender'),data.get('reply')].join('\n'))
  }
}
const messageField = $('textarea')
messageField.addEventListener('input', () => {
  messageField.setCustomValidity(messageField.value.trim() ? '' : 'Please enter a message.')
})
