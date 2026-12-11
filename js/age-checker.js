// Tattoo age checker. Used by the homepage widget (#quickCheck), the full tool page
// (#ageCheckerForm) and every state page (#stateAgeCheck). Data and rules live in state-data.js.
document.addEventListener('DOMContentLoaded', function () {
  function show(el, html) {
    el.innerHTML = html;
    el.classList.remove('hidden');
    el.style.display = 'block';
    el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function link(stateKey, name) {
    return '<p><a href="/' + stateKey + '.html">Read the full ' + name + ' guide →</a></p>';
  }

  function render(stateKey, age, opts) {
    opts = opts || {};
    var r = checkTattooEligibility(stateKey, age);
    if (!r) return '<div class="result-error"><h3>Check your entries</h3><p>Choose a state and enter an age between 1 and 120.</p></div>';
    var s = r.state;
    var statute = s.statute ? '<p class="data-note">' + s.statute + '</p>' : '';
    var note = '<p class="data-note">Shops can set a higher minimum age than the law, and rules change. Confirm with the state before you book.</p>';

    if (r.status === 'eligible') {
      return '<div class="result-success"><h3>You are old enough in ' + s.name + '</h3>' +
        '<p>At ' + age + ', you can get a tattoo in ' + s.name + ' without parental consent. Bring a government photo ID.</p>' + statute + note + link(stateKey, s.name) + '</div>';
    }

    if (r.status === 'consent') {
      var warn = '';
      if (opts.hasConsent === false) {
        warn = '<p><strong>You need a parent or guardian to consent.</strong> <a href="/consent-form.html">Generate a consent form</a>.</p>';
      } else if (s.presence && opts.hasPresence === false) {
        warn = '<p><strong>A parent or guardian must also be present</strong> during the tattoo.</p>';
      }
      return '<div class="result-warning"><h3>Only with parental consent in ' + s.name + '</h3>' +
        '<p>At ' + age + ', ' + s.name + ' reportedly allows a tattoo with parental consent' + (s.presence ? ' and a parent or guardian present' : '') + '. ' + (s.consentAge === null ? 'No statutory minimum age is reported, but most shops will not tattoo a young child. ' : '') + 'Expect to show photo ID for both of you.</p>' +
        warn + statute + note + link(stateKey, s.name) + '</div>';
    }

    var wait = r.yearsToWait === 1 ? '1 year' : r.yearsToWait + ' years';
    return '<div class="result-error"><h3>Not old enough in ' + s.name + '</h3>' +
      '<p>' + (s.consent ? 'Minors can be tattooed from age ' + r.target + ' with consent' : s.name + ' does not allow tattoos for minors, even with parental consent') +
      '. That is about ' + wait + ' away at ' + age + '.</p>' + statute + note + link(stateKey, s.name) + '</div>';
  }

  function ageFrom(input) {
    var v = String(input.value).trim();
    return /^\d{1,3}$/.test(v) ? parseInt(v, 10) : NaN;
  }

  function bind(form, getState, getAge, getOpts, out) {
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var placeholder = document.getElementById('toolPlaceholder');
      if (placeholder) placeholder.style.display = 'none';
      show(out(), render(getState(), getAge(), getOpts ? getOpts() : {}));
    });
  }

  // Homepage widget
  bind(document.getElementById('quickCheck'),
    function () { return document.getElementById('quickState').value; },
    function () { return ageFrom(document.getElementById('quickAge')); }, null,
    function () { return document.getElementById('quickResult'); });

  // Full tool page
  bind(document.getElementById('ageCheckerForm'),
    function () { return document.getElementById('stateSelect').value; },
    function () { return ageFrom(document.getElementById('ageInput')); },
    function () { return { hasConsent: document.getElementById('parentalConsent').checked, hasPresence: document.getElementById('parentPresent').checked }; },
    function () { return document.getElementById('toolResult'); });

  // State pages
  var stateForm = document.getElementById('stateAgeCheck');
  if (stateForm) {
    bind(stateForm,
      function () { return stateForm.dataset.state; },
      function () { return ageFrom(document.getElementById('userAge')); }, null,
      function () { return document.getElementById('toolResult'); });
  }
});
