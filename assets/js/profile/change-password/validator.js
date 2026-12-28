// Change Password Validator
// Responsible for validating password length, requirements, and confirmation match

const rules = [
  { id: 'length',  regex: /.{8,}/,              label: 'At least 8 characters'      },
  { id: 'upper',   regex: /[A-Z]/,              label: 'One uppercase letter (A-Z)'  },
  { id: 'lower',   regex: /[a-z]/,              label: 'One lowercase letter (a-z)'  },
  { id: 'number',  regex: /[0-9]/,              label: 'One number (0-9)'            },
  { id: 'special', regex: /[!@#$&*^%\-_+=?<>]/, label: 'One special character'      }
];

function setMatchFeedbackIcon(feedback, iconName, colorClass) {
  if (!feedback) return;
  const oldIcon = document.getElementById('matchFeedbackIcon');
  const nextIcon = document.createElement('i');
  nextIcon.id = 'matchFeedbackIcon';
  nextIcon.setAttribute('data-lucide', iconName);
  nextIcon.setAttribute('stroke-width', '2');
  nextIcon.setAttribute('aria-hidden', 'true');
  nextIcon.className = 'w-3 h-3 ' + colorClass;

  if (oldIcon && oldIcon.parentNode) {
    oldIcon.parentNode.replaceChild(nextIcon, oldIcon);
  }
  if (typeof window.initLucideIcons === 'function') {
    window.initLucideIcons(feedback);
  }
}

function checkConfirmMatch() {
  const newPwEl = document.getElementById('newPassword');
  const confirmPwEl = document.getElementById('confirmPassword');
  const feedback = document.getElementById('matchFeedback');
  const text = document.getElementById('matchFeedbackText');

  if (!newPwEl || !confirmPwEl || !feedback) return;

  const newPw = newPwEl.value;
  const confirmPw = confirmPwEl.value;

  if (confirmPw.length === 0) {
    feedback.classList.add('hidden');
    confirmPwEl.classList.remove('border-rose-400', 'border-emerald-400');
    return;
  }

  feedback.classList.remove('hidden');

  if (newPw === confirmPw) {
    setMatchFeedbackIcon(feedback, 'check-circle-2', 'text-emerald-500');
    if (text) {
      text.textContent = 'Passwords match';
      text.className = 'text-emerald-600';
    }
    confirmPwEl.classList.remove('border-rose-400');
    confirmPwEl.classList.add('border-emerald-400');
  } else {
    setMatchFeedbackIcon(feedback, 'x', 'text-rose-500');
    if (text) {
      text.textContent = 'Passwords do not match';
      text.className = 'text-rose-500';
    }
    confirmPwEl.classList.remove('border-emerald-400');
    confirmPwEl.classList.add('border-rose-400');
  }
}
