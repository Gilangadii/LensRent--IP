import Toastify from 'toastify-js'

function showToast(message, backgroundColor) {
  Toastify({
    text: message,
    duration: 4000,
    close: true,
    gravity: 'top',
    position: 'right',
    stopOnFocus: true,
    style: {
      background: backgroundColor,
      borderRadius: '8px',
      color: '#ffffff',
    },
  }).showToast()
}

export function showErrorToast(message) {
  showToast(message, '#a44d3e')
}

export function showSuccessToast(message) {
  showToast(message, '#487553')
}
