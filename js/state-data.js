// State tattoo-age data: the single source for the checker, map, comparison table and generated state pages.
//
// IMPORTANT: every state is 18+ without consent. Fields describe what applies to minors:
//   consent      - true if the state reportedly lets a minor be tattooed with parental consent
//   consentAge   - lowest age reported for that exception (null = no statutory minimum stated)
//   presence     - true if a parent/guardian must be present
//   statute      - citation, only where it has been confirmed; null = not yet confirmed
// Compiled from secondary sources that disagree for several states. Confirm each entry against the
// current statute before treating it as authoritative, then update this file and run: node scripts/build.js
const ADULT_AGE = 18;
const stateLaws = {
  alabama: {name:"Alabama", abbr:"AL", consent:true, consentAge:null, presence:true, statute:"Ala. Code § 22-17A-2", note:null},
  alaska: {name:"Alaska", abbr:"AK", consent:false, consentAge:null, presence:false, statute:null, note:null},
  arizona: {name:"Arizona", abbr:"AZ", consent:false, consentAge:null, presence:false, statute:null, note:null},
  arkansas: {name:"Arkansas", abbr:"AR", consent:true, consentAge:16, presence:true, statute:null, note:null},
  california: {name:"California", abbr:"CA", consent:false, consentAge:null, presence:false, statute:"Cal. Penal Code § 653", note:null},
  colorado: {name:"Colorado", abbr:"CO", consent:true, consentAge:16, presence:true, statute:null, note:null},
  connecticut: {name:"Connecticut", abbr:"CT", consent:false, consentAge:null, presence:false, statute:null, note:null},
  delaware: {name:"Delaware", abbr:"DE", consent:false, consentAge:null, presence:false, statute:null, note:null},
  florida: {name:"Florida", abbr:"FL", consent:true, consentAge:16, presence:true, statute:"Fla. Stat. § 877.04", note:null},
  georgia: {name:"Georgia", abbr:"GA", consent:false, consentAge:null, presence:false, statute:null, note:null},
  hawaii: {name:"Hawaii", abbr:"HI", consent:false, consentAge:null, presence:false, statute:null, note:null},
  idaho: {name:"Idaho", abbr:"ID", consent:true, consentAge:14, presence:true, statute:null, note:null},
  illinois: {name:"Illinois", abbr:"IL", consent:false, consentAge:null, presence:false, statute:null, note:null},
  indiana: {name:"Indiana", abbr:"IN", consent:false, consentAge:null, presence:false, statute:null, note:null},
  iowa: {name:"Iowa", abbr:"IA", consent:true, consentAge:16, presence:true, statute:null, note:null},
  kansas: {name:"Kansas", abbr:"KS", consent:true, consentAge:16, presence:true, statute:null, note:null},
  kentucky: {name:"Kentucky", abbr:"KY", consent:false, consentAge:null, presence:false, statute:null, note:null},
  louisiana: {name:"Louisiana", abbr:"LA", consent:false, consentAge:null, presence:false, statute:null, note:null},
  maine: {name:"Maine", abbr:"ME", consent:true, consentAge:16, presence:true, statute:null, note:null},
  maryland: {name:"Maryland", abbr:"MD", consent:false, consentAge:null, presence:false, statute:null, note:null},
  massachusetts: {name:"Massachusetts", abbr:"MA", consent:false, consentAge:null, presence:false, statute:null, note:null},
  michigan: {name:"Michigan", abbr:"MI", consent:false, consentAge:null, presence:false, statute:null, note:null},
  minnesota: {name:"Minnesota", abbr:"MN", consent:true, consentAge:16, presence:true, statute:null, note:null},
  mississippi: {name:"Mississippi", abbr:"MS", consent:false, consentAge:null, presence:false, statute:null, note:null},
  missouri: {name:"Missouri", abbr:"MO", consent:false, consentAge:null, presence:false, statute:null, note:null},
  montana: {name:"Montana", abbr:"MT", consent:true, consentAge:16, presence:true, statute:null, note:null},
  nebraska: {name:"Nebraska", abbr:"NE", consent:false, consentAge:null, presence:false, statute:null, note:null},
  nevada: {name:"Nevada", abbr:"NV", consent:false, consentAge:null, presence:false, statute:null, note:null},
  newhampshire: {name:"New Hampshire", abbr:"NH", consent:false, consentAge:null, presence:false, statute:null, note:null},
  newjersey: {name:"New Jersey", abbr:"NJ", consent:false, consentAge:null, presence:false, statute:null, note:null},
  newmexico: {name:"New Mexico", abbr:"NM", consent:false, consentAge:null, presence:false, statute:null, note:null},
  newyork: {name:"New York", abbr:"NY", consent:false, consentAge:null, presence:false, statute:null, note:null},
  northcarolina: {name:"North Carolina", abbr:"NC", consent:false, consentAge:null, presence:false, statute:null, note:null},
  northdakota: {name:"North Dakota", abbr:"ND", consent:true, consentAge:16, presence:true, statute:null, note:null},
  ohio: {name:"Ohio", abbr:"OH", consent:true, consentAge:16, presence:true, statute:null, note:null},
  oklahoma: {name:"Oklahoma", abbr:"OK", consent:true, consentAge:16, presence:true, statute:null, note:null},
  oregon: {name:"Oregon", abbr:"OR", consent:true, consentAge:15, presence:true, statute:null, note:null},
  pennsylvania: {name:"Pennsylvania", abbr:"PA", consent:false, consentAge:null, presence:false, statute:null, note:null},
  rhodeisland: {name:"Rhode Island", abbr:"RI", consent:true, consentAge:16, presence:true, statute:null, note:null},
  southcarolina: {name:"South Carolina", abbr:"SC", consent:true, consentAge:16, presence:true, statute:null, note:null},
  southdakota: {name:"South Dakota", abbr:"SD", consent:false, consentAge:null, presence:false, statute:null, note:null},
  tennessee: {name:"Tennessee", abbr:"TN", consent:false, consentAge:null, presence:false, statute:null, note:null},
  texas: {name:"Texas", abbr:"TX", consent:false, consentAge:null, presence:false, statute:"Tex. Health & Safety Code § 146.012", note:"Texas generally prohibits tattooing anyone under 18. The statute carves out only a narrow exception, covering an existing offensive or obscene tattoo with a parent’s consent."},
  utah: {name:"Utah", abbr:"UT", consent:false, consentAge:null, presence:false, statute:null, note:null},
  vermont: {name:"Vermont", abbr:"VT", consent:false, consentAge:null, presence:false, statute:null, note:null},
  virginia: {name:"Virginia", abbr:"VA", consent:false, consentAge:null, presence:false, statute:null, note:null},
  washington: {name:"Washington", abbr:"WA", consent:false, consentAge:null, presence:false, statute:null, note:null},
  westvirginia: {name:"West Virginia", abbr:"WV", consent:false, consentAge:null, presence:false, statute:null, note:null},
  wisconsin: {name:"Wisconsin", abbr:"WI", consent:false, consentAge:null, presence:false, statute:null, note:null},
  wyoming: {name:"Wyoming", abbr:"WY", consent:false, consentAge:null, presence:false, statute:null, note:null},
};

// strict = no minors; moderate = minors with consent from 16; lenient = consent allowed below 16 or no minimum stated
function getStrictness(s) {
  if (!s.consent) return 'strict';
  return s.consentAge !== null && s.consentAge >= 16 ? 'moderate' : 'lenient';
}
Object.values(stateLaws).forEach(function (s) { s.strictness = getStrictness(s); });

// Returns { status: 'eligible' | 'consent' | 'no', ... } for a state and age
function checkTattooEligibility(stateKey, age) {
  const s = stateLaws[stateKey];
  if (!s || !Number.isInteger(age) || age < 0 || age > 120) return null;
  if (age >= ADULT_AGE) return { status: 'eligible', state: s };
  if (s.consent && (s.consentAge === null || age >= s.consentAge)) return { status: 'consent', state: s };
  const target = s.consent && s.consentAge !== null ? s.consentAge : ADULT_AGE;
  return { status: 'no', state: s, target: target, yearsToWait: target - age };
}

if (typeof module !== 'undefined' && module.exports) { module.exports = { stateLaws, ADULT_AGE, checkTattooEligibility }; }
