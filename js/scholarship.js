// Scholarship page: "Get Scholarship Updates" form
(function () {
  var form = document.getElementById('scholarship-form');
  if (!form) return;

  var fields = [
    { el: form.querySelector('#sch-name'), msg: 'Please enter your full name.', test: function (v) { return v.length >= 2; } },
    { el: form.querySelector('#sch-email'), msg: 'Please enter a valid email address, like name@example.com.', test: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); } }
  ];
  var status = form.querySelector('.sch-status');

  function check(f) {
    var ok = f.test(f.el.value.trim());
    var err = document.getElementById(f.el.getAttribute('aria-describedby'));
    if (ok) { f.el.removeAttribute('aria-invalid'); err.textContent = ''; }
    else { f.el.setAttribute('aria-invalid', 'true'); err.textContent = f.msg; }
    return ok;
  }

  fields.forEach(function (f) {
    f.el.addEventListener('blur', function () { if (f.el.value.trim()) check(f); });
    f.el.addEventListener('input', function () { if (f.el.getAttribute('aria-invalid')) check(f); });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    status.textContent = '';
    status.className = 'sch-status';
    var firstBad = null;
    fields.forEach(function (f) { if (!check(f) && !firstBad) firstBad = f.el; });
    if (firstBad) { firstBad.focus(); return; }

    // TODO: connect to the email marketing provider (e.g. Mailchimp, ConvertKit) with a "Scholarship" tag.
    status.textContent = "You're on the list! We'll email you when scholarship applications open.";
    status.classList.add('is-success');
    form.reset();
  });
})();
