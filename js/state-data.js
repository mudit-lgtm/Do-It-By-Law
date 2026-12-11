// State tattoo-age data: the single source for the checker, map, comparison table and generated state pages.
//
// Every state is 18+ without consent. Fields describe what applies to minors:
//   consent    - true if the state allows a minor to be tattooed with parental consent
//   consentAge - lowest age stated for that exception (null = no statutory minimum stated)
//   presence   - true if a parent/guardian must be present
//   statute    - primary citation
//   note       - state-specific caveat shown on the state page
// Verified December 2026 against the Wikipedia table "Legal status of tattooing in the United States",
// which cites each statute. Statute text itself was not read (Justia and NCSL block automated access), so
// confirm against current statutes before treating an entry as authoritative. Then run: node scripts/build.js
const ADULT_AGE = 18;
const stateLaws = {
  alabama: {name:"Alabama", abbr:"AL", consent:true, consentAge:null, presence:false, statute:"Ala. Code § 22-17A-2", note:"Consent must be signed in the presence of the artist."},
  alaska: {name:"Alaska", abbr:"AK", consent:false, consentAge:null, presence:false, statute:"Alaska Stat. § 08.13.217", note:null},
  arizona: {name:"Arizona", abbr:"AZ", consent:true, consentAge:null, presence:true, statute:"Ariz. Rev. Stat. § 13-3721", note:null},
  arkansas: {name:"Arkansas", abbr:"AR", consent:false, consentAge:null, presence:false, statute:"Ark. Code § 20-27-1501 et seq.", note:null},
  california: {name:"California", abbr:"CA", consent:false, consentAge:null, presence:false, statute:"Cal. Penal Code § 653", note:null},
  colorado: {name:"Colorado", abbr:"CO", consent:true, consentAge:null, presence:true, statute:"Colo. Rev. Stat. § 25-4-2101 et seq.", note:null},
  connecticut: {name:"Connecticut", abbr:"CT", consent:true, consentAge:null, presence:false, statute:"Conn. Gen. Stat. § 19a-92a", note:"Connecticut reportedly limits tattooing to physicians and licensed practitioners working under physician supervision, so the consent rule is largely theoretical."},
  delaware: {name:"Delaware", abbr:"DE", consent:true, consentAge:null, presence:false, statute:"Del. Code tit. 11, § 1114", note:"Consent must be notarized and specific to the procedure."},
  florida: {name:"Florida", abbr:"FL", consent:true, consentAge:16, presence:true, statute:"Fla. Stat. § 877.04", note:"Parent must show proof of guardianship, both must show photo ID, and the consent form must be notarized."},
  georgia: {name:"Georgia", abbr:"GA", consent:false, consentAge:null, presence:false, statute:"Ga. Code § 16-5-71.1", note:null},
  hawaii: {name:"Hawaii", abbr:"HI", consent:true, consentAge:null, presence:false, statute:"Haw. Rev. Stat. § 321-379", note:null},
  idaho: {name:"Idaho", abbr:"ID", consent:true, consentAge:14, presence:false, statute:"Idaho Code § 18-1523", note:"Written consent must be signed in the presence of the artist or their agent."},
  illinois: {name:"Illinois", abbr:"IL", consent:false, consentAge:null, presence:false, statute:"720 ILCS 5/12-10.1", note:null},
  indiana: {name:"Indiana", abbr:"IN", consent:true, consentAge:null, presence:true, statute:"Ind. Code § 35-42-2-7", note:null},
  iowa: {name:"Iowa", abbr:"IA", consent:false, consentAge:null, presence:false, statute:"Iowa Code § 135.37", note:null},
  kansas: {name:"Kansas", abbr:"KS", consent:false, consentAge:null, presence:false, statute:"Kan. Stat. § 65-1953", note:"Sources conflict on whether Kansas allows notarized, in-person consent for minors. Verify before relying on this entry."},
  kentucky: {name:"Kentucky", abbr:"KY", consent:true, consentAge:null, presence:false, statute:"Ky. Rev. Stat. § 211.760", note:"Consent must be written and notarized."},
  louisiana: {name:"Louisiana", abbr:"LA", consent:false, consentAge:null, presence:false, statute:"La. Rev. Stat. § 14:93.2", note:"Sources conflict on whether Louisiana allows consent with a parent present. Verify before relying on this entry."},
  maine: {name:"Maine", abbr:"ME", consent:false, consentAge:null, presence:false, statute:"Me. Rev. Stat. tit. 32, § 4201 et seq.", note:null},
  maryland: {name:"Maryland", abbr:"MD", consent:true, consentAge:null, presence:false, statute:"COMAR 10.06.01", note:"Written consent must be kept on file for three years."},
  massachusetts: {name:"Massachusetts", abbr:"MA", consent:false, consentAge:null, presence:false, statute:null, note:null},
  michigan: {name:"Michigan", abbr:"MI", consent:true, consentAge:null, presence:false, statute:"Mich. Comp. Laws § 333.13101 et seq.", note:"Written consent must be signed in the presence of the artist or their employee."},
  minnesota: {name:"Minnesota", abbr:"MN", consent:false, consentAge:null, presence:false, statute:"Minn. Stat. § 146B.07", note:null},
  mississippi: {name:"Mississippi", abbr:"MS", consent:false, consentAge:null, presence:false, statute:null, note:null},
  missouri: {name:"Missouri", abbr:"MO", consent:true, consentAge:null, presence:false, statute:"Mo. Rev. Stat. § 324.520", note:"Written consent must be signed in the presence of the artist or their employee."},
  montana: {name:"Montana", abbr:"MT", consent:true, consentAge:null, presence:true, statute:"Mont. Code § 45-5-623", note:"Consent must be explicit and in person."},
  nebraska: {name:"Nebraska", abbr:"NE", consent:true, consentAge:null, presence:true, statute:null, note:null},
  nevada: {name:"Nevada", abbr:"NV", consent:true, consentAge:14, presence:true, statute:null, note:"Nevada has no statewide tattoo law. Rules are set by local health districts: the Southern Nevada Health District bars tattooing under 14 and requires a parent’s written consent and presence for ages 14 to 17."},
  newhampshire: {name:"New Hampshire", abbr:"NH", consent:false, consentAge:null, presence:false, statute:null, note:null},
  newjersey: {name:"New Jersey", abbr:"NJ", consent:true, consentAge:16, presence:false, statute:"N.J. Stat. § 2C:40-21", note:null},
  newmexico: {name:"New Mexico", abbr:"NM", consent:true, consentAge:null, presence:true, statute:"N.M. Stat. § 61-17B", note:null},
  newyork: {name:"New York", abbr:"NY", consent:false, consentAge:null, presence:false, statute:"N.Y. Penal Law § 260.21", note:null},
  northcarolina: {name:"North Carolina", abbr:"NC", consent:false, consentAge:null, presence:false, statute:"N.C. Gen. Stat. § 14-400", note:null},
  northdakota: {name:"North Dakota", abbr:"ND", consent:true, consentAge:null, presence:true, statute:"N.D. Cent. Code § 12.1-31-13", note:null},
  ohio: {name:"Ohio", abbr:"OH", consent:true, consentAge:null, presence:true, statute:"Ohio Rev. Code ch. 3730", note:"The parent or guardian must appear in person at the shop."},
  oklahoma: {name:"Oklahoma", abbr:"OK", consent:false, consentAge:null, presence:false, statute:"Okla. Stat. tit. 21, § 842.1", note:null},
  oregon: {name:"Oregon", abbr:"OR", consent:false, consentAge:null, presence:false, statute:"Or. Rev. Stat. § 690.350 et seq.", note:null},
  pennsylvania: {name:"Pennsylvania", abbr:"PA", consent:true, consentAge:null, presence:true, statute:"18 Pa. Cons. Stat. § 6311", note:null},
  rhodeisland: {name:"Rhode Island", abbr:"RI", consent:false, consentAge:null, presence:false, statute:"R.I. Gen. Laws § 11-9-15", note:null},
  southcarolina: {name:"South Carolina", abbr:"SC", consent:false, consentAge:null, presence:false, statute:"S.C. Code § 44-34-10 et seq.", note:null},
  southdakota: {name:"South Dakota", abbr:"SD", consent:true, consentAge:null, presence:false, statute:null, note:null},
  tennessee: {name:"Tennessee", abbr:"TN", consent:false, consentAge:null, presence:false, statute:"Tenn. Code § 62-38-201 et seq.", note:"Minors over 16 may be tattooed to cover an existing tattoo, with a parent present and consenting."},
  texas: {name:"Texas", abbr:"TX", consent:false, consentAge:null, presence:false, statute:"Tex. Health & Safety Code ch. 146", note:"Texas allows a minor to be tattooed only to cover an existing offensive, gang-related or drug-related tattoo (or one the parent considers it in the minor’s best interest to cover), with a parent present and a signed affidavit."},
  utah: {name:"Utah", abbr:"UT", consent:true, consentAge:null, presence:true, statute:"Utah Code § 76-10-2201", note:null},
  vermont: {name:"Vermont", abbr:"VT", consent:true, consentAge:null, presence:false, statute:"Vt. Stat. tit. 26, § 4101 et seq.", note:"Written consent must be signed in front of the tattooist."},
  virginia: {name:"Virginia", abbr:"VA", consent:true, consentAge:null, presence:true, statute:"Va. Code § 18.2-371.3", note:null},
  washington: {name:"Washington", abbr:"WA", consent:false, consentAge:null, presence:false, statute:"Wash. Rev. Code § 26.28.085", note:null},
  westvirginia: {name:"West Virginia", abbr:"WV", consent:true, consentAge:null, presence:false, statute:null, note:null},
  wisconsin: {name:"Wisconsin", abbr:"WI", consent:false, consentAge:null, presence:false, statute:"Wis. Stat. § 948.70", note:null},
  wyoming: {name:"Wyoming", abbr:"WY", consent:true, consentAge:null, presence:true, statute:"Wyo. Stat. § 14-3-107", note:null},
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
