(function () {
  var form = document.getElementById('contact-form');
  var status = document.getElementById('form-status');
  var submit = document.getElementById('contact-submit');
  if (!form || !status) return;

  var sending = false;
  var widget = form.querySelector('.cf-turnstile');

  function setStatus(text) {
    status.textContent = text || '';
  }

  function resetTurnstile() {
    if (window.turnstile) {
      try { window.turnstile.reset(); } catch (e) {}
    }
  }

  function firstInvalid() {
    var fields = form.querySelectorAll('input, textarea, select');
    for (var i = 0; i < fields.length; i++) {
      var field = fields[i];
      if (field.name === 'website') continue;
      if (typeof field.checkValidity === 'function' && !field.checkValidity()) return field;
    }
    return null;
  }

  if (widget) {
    widget.setAttribute('data-expired-callback', 'coformiaTurnstileExpired');
    widget.setAttribute('data-error-callback', 'coformiaTurnstileError');
    widget.setAttribute('data-timeout-callback', 'coformiaTurnstileExpired');
  }

  window.coformiaTurnstileExpired = function () {
    setStatus('Verification expired. Complete the check again, then retry.');
    resetTurnstile();
  };
  window.coformiaTurnstileError = function () {
    setStatus('Verification failed to load. Retry the check, then send again.');
    resetTurnstile();
  };

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (sending) return;

    var invalid = firstInvalid();
    if (invalid) {
      setStatus('Fill in the required fields before verification.');
      invalid.focus();
      if (typeof invalid.reportValidity === 'function') invalid.reportValidity();
      return;
    }

    var token = window.turnstile ? window.turnstile.getResponse() : '';
    if (!token) {
      setStatus('Complete the verification check, then try again.');
      resetTurnstile();
      return;
    }

    sending = true;
    setStatus('Sending…');
    if (submit) submit.disabled = true;
    var fd = new FormData(form);
    var sourcePage = form.getAttribute('data-source-page') || location.pathname + location.hash;
    fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: fd.get('name'),
        email: fd.get('email'),
        message: fd.get('message'),
        website: fd.get('website'),
        turnstileToken: token,
        sourcePage: sourcePage,
      }),
    })
      .then(function (res) {
        return res.json().then(function (data) {
          return { res: res, data: data };
        });
      })
      .then(function (_ref) {
        var res = _ref.res;
        var data = _ref.data;
        if (!res.ok) throw new Error(data.error || 'Send failed');
        setStatus('Thanks — we got your message and will reply by email.');
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({
          event: 'contact_submit',
          form_name: 'coformia_contact',
          source_page: sourcePage,
        });
        form.reset();
        resetTurnstile();
      })
      .catch(function (err) {
        setStatus((err.message || 'Something went wrong.') + ' Your message is still here. Retry, or email info@coformia.com.');
        resetTurnstile();
      })
      .finally(function () {
        sending = false;
        if (submit) submit.disabled = false;
      });
  });
})();
