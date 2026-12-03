import Toastify from 'toastify-js'

export function showErrorToast(message) {
  Toastify({
    text: message,
    duration: 4000,
    close: true,
    gravity: 'top',
    position: 'right',
    stopOnFocus: true,
    style: {
      background: '#a44d3e',
      borderRadius: '8px',
      color: '#ffffff',
    },
  }).showToast()
}
