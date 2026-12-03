// ==========================================================================
// अंक ज्योतिष फल - ऍप्लिकेशन लॉजिक व अल्गोरिदम (Application Logic)
// Based on Vedic and Chaldean Numerological Principles - Vastu Saukhyam
// ==========================================================================

// देवनागरी अंक (०-९) इंग्रजीत रूपांतरित करा
function convertDevanagariNumerals(str) {
  if (!str) return '';
  const devDigits = {'०':'0','१':'1','२':'2','३':'3','४':'4','५':'5','६':'6','७':'7','८':'8','९':'9'};
  return String(str).replace(/[०-९]/g, d => devDigits[d]);
}

// DD/MM/YYYY फॉरमॅटमधून जन्मतारीख अचूक काढणे (Bulletproof Date Parser)
function parseDateInput(rawStr) {
  if (!rawStr) return { day: 13, month: 7, year: 1981 };

  const clean = convertDevanagariNumerals(String(rawStr).trim());
  const parts = clean.split(/[-/.\s]+/);

  let day = 13, month = 7, year = 1981;

  if (parts.length >= 3) {
    // जर पहिला भाग ४ अंकांचा वर्ष असेल (उदा. 1981-07-13)
    if (parts[0].length === 4) {
      year = parseInt(parts[0], 10);
      month = parseInt(parts[1], 10);
      day = parseInt(parts[2], 10);
    } else {
      // पारंपरिक DD/MM/YYYY फॉरमॅट (उदा. 13/07/1981)
      day = parseInt(parts[0], 10);
      month = parseInt(parts[1], 10);
      year = parseInt(parts[2], 10);
    }
  } else if (clean.length === 8 && /^\d{8}$/.test(clean)) {
    // जर युझरने कोणतेही चिन्ह न वापरता सलग अंक लिहिले (उदा. 13071981)
    day = parseInt(clean.substring(0, 2), 10);
    month = parseInt(clean.substring(2, 4), 10);
    year = parseInt(clean.substring(4, 8), 10);
  }

  if (isNaN(day) || day < 1 || day > 31) day = 13;
  if (isNaN(month) || month < 1 || month > 12) month = 7;
  if (isNaN(year) || year < 1850 || year > 2100) year = 1981;

  return { day, month, year };
}

// जन्मतारीख टाईप करताना आपोआप स्लॅश (/) टाकणारा मास्क (Auto-Slash Mask)
function setupDateInputMask(input) {
  if (!input) return;
  input.addEventListener('input', (e) => {
    let val = convertDevanagariNumerals(input.value).replace(/\D/g, '');
    if (val.length > 8) val = val.substring(0, 8);
    let formatted = '';
    if (val.length > 4) {
      formatted = `${val.substring(0, 2)}/${val.substring(2, 4)}/${val.substring(4)}`;
    } else if (val.length > 2) {
      formatted = `${val.substring(0, 2)}/${val.substring(2)}`;
    } else {
      formatted = val;
    }
    input.value = formatted;
  });
}

// एकल अंकात रूपांतर (Single Digit Reduction)
function reduceToSingleDigit(num) {
  let n = parseInt(num, 10);
  if (isNaN(n) || n === 0) return 0;
  while (n > 9) {
    let sum = 0;
    while (n > 0) {
      sum += n % 10;
      n = Math.floor(n / 10);
    }
    n = sum;
  }
  return n;
}

// अंकातील आकड्यांची बेरीज (Sum of digits)
function sumOfDigits(strOrNum) {
  const str = String(strOrNum).replace(/\D/g, '');
  let sum = 0;
  for (let ch of str) {
    sum += parseInt(ch, 10);
  }
  return sum;
}

// देवनागरी लिपीचे इंग्रजी अक्षरांमध्ये रूपांतरण
function transliterateDevanagari(text) {
  let result = '';
  const map = (typeof KATAKKAR_DATA !== 'undefined' && KATAKKAR_DATA.devanagariMap) ? KATAKKAR_DATA.devanagariMap : {};
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (map[ch]) {
      result += map[ch];
    } else {
      result += ch;
    }
  }
  return result;
}

// १. मूलांक / जन्मांक गणना (Mulank / Birth Number)
function calculateMulank(day) {
  const rawDay = parseInt(day, 10);
  const single = reduceToSingleDigit(rawDay);
  return {
    compound: rawDay,
    single: single
  };
}

// २. भाग्यांक गणना (Bhagyank / Destiny Number)
function calculateBhagyank(day, month, year) {
  const fullDateStr = `${day}${month}${year}`;
  const compound = sumOfDigits(fullDateStr);
  const single = reduceToSingleDigit(compound);
  return {
    compound: compound,
    single: single
  };
}

// ३. खाल्डियन नामांक गणना (Name Number)
function calculateNamank(fullName) {
  if (!fullName || !fullName.trim()) {
    return { name: '', compound: 0, single: 0, breakdown: [] };
  }

  let romanized = transliterateDevanagari(fullName.trim());
  const upper = romanized.toUpperCase();
  const breakdown = [];
  let compound = 0;
  const alphaMap = (typeof KATAKKAR_DATA !== 'undefined' && KATAKKAR_DATA.alphabetValues) ? KATAKKAR_DATA.alphabetValues : {};

  for (let i = 0; i < upper.length; i++) {
    const ch = upper[i];
    if (ch >= 'A' && ch <= 'Z') {
      const val = alphaMap[ch] || 0;
      compound += val;
      breakdown.push({ char: ch, value: val });
    } else if (ch === ' ') {
      breakdown.push({ char: ' ', value: 0 });
    }
  }

  const single = reduceToSingleDigit(compound);

  return {
    name: fullName.trim(),
    romanized: upper,
    compound: compound,
    single: single,
    breakdown: breakdown
  };
}

// ४. लो-शू ग्रिड गणना (Lo Shu Grid)
function calculateLoShuGrid(day, month, year, mulank, bhagyank) {
  const gridCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };
  const allDigits = `${day}${month}${year}${mulank}${bhagyank}`.split('');

  allDigits.forEach(d => {
    const num = parseInt(d, 10);
    if (num >= 1 && num <= 9) {
      gridCounts[num] = (gridCounts[num] || 0) + 1;
    }
  });

  const planesList = (typeof KATAKKAR_DATA !== 'undefined' && KATAKKAR_DATA.loShuPlanes) ? KATAKKAR_DATA.loShuPlanes : [];
  const evaluatedPlanes = planesList.map(plane => {
    const presentNumbers = plane.numbers.filter(num => gridCounts[num] > 0);
    const percentage = Math.round((presentNumbers.length / plane.numbers.length) * 100);
    return {
      name: plane.name,
      numbers: plane.numbers,
      desc: plane.desc,
      percentage: percentage,
      isComplete: percentage === 100
    };
  });

  const missingRemedies = (typeof KATAKKAR_DATA !== 'undefined' && KATAKKAR_DATA.missingNumberRemedies) ? KATAKKAR_DATA.missingNumberRemedies : {};
  const missingNumbers = [];
  for (let n = 1; n <= 9; n++) {
    if (gridCounts[n] === 0) {
      missingNumbers.push({
        num: n,
        remedy: missingRemedies[n] || 'उपासना करावी.'
      });
    }
  }

  return {
    counts: gridCounts,
    planes: evaluatedPlanes,
    missing: missingNumbers
  };
}

// ५. चालू वर्षफळ गणना (Personal Year)
function calculatePersonalYear(day, month, targetYear) {
  const dSingle = reduceToSingleDigit(day);
  const mSingle = reduceToSingleDigit(month);
  const ySingle = reduceToSingleDigit(targetYear);

  const rawSum = dSingle + mSingle + ySingle;
  const pyNum = reduceToSingleDigit(rawSum);
  const pyList = (typeof KATAKKAR_DATA !== 'undefined' && KATAKKAR_DATA.personalYears) ? KATAKKAR_DATA.personalYears : {};
  const yearData = pyList[pyNum];

  return {
    year: targetYear,
    personalYearNumber: pyNum,
    theme: yearData ? yearData.theme : '',
    forecast: yearData ? yearData.forecast : ''
  };
}

// ६. अंक सुसंगतता गणना (Compatibility Matchmaking)
// =========================================================================
// मोबाईल अंकशास्त्र गणना (Mobile Numerology Calculator)
// =========================================================================
function calculateMobileNumerology(mobileRaw, mulank, bhagyank) {
  if (!mobileRaw) return null;
  const converted = convertDevanagariNumerals(mobileRaw);
  const digitsOnly = converted.replace(/\D/g, '');
  if (!digitsOnly || digitsOnly.length < 5) return null;

  let totalSum = 0;
  for (let i = 0; i < digitsOnly.length; i++) {
    totalSum += parseInt(digitsOnly[i], 10);
  }
  const single = reduceToSingleDigit(totalSum);

  // मूलांक व भाग्यांकाशी अनुकूलता पडताळणी
  let compatibilityStatus = 'neutral';
  let badgeClass = 'badge-info';
  let badgeText = 'मध्यम अनुकूल (Balanced)';
  let advice = '';

  const compMatrix = (typeof KATAKKAR_DATA !== 'undefined' && KATAKKAR_DATA.compatibilityMatrix) ? KATAKKAR_DATA.compatibilityMatrix[single] : null;

  if (compMatrix) {
    const friendlyList = compMatrix.friendly || [];
    const enemyList = compMatrix.enemy || [];
    const isFriendlyMulank = friendlyList.includes(mulank);
    const isFriendlyBhagyank = friendlyList.includes(bhagyank);
    const isEnemyMulank = enemyList.includes(mulank);
    const isEnemyBhagyank = enemyList.includes(bhagyank);

    if (isFriendlyMulank && isFriendlyBhagyank) {
      compatibilityStatus = 'excellent';
      badgeClass = 'badge-success';
      badgeText = 'अतिशय अनुकूल व प्रगतीकारक (100% Auspicious)';
      advice = `हा मोबाईल नंबर तुमच्या जन्मांक (${mulank}) व भाग्यांक (${bhagyank}) या दोघांशी पूर्णपणे सुसंवादी आहे. यामुळे तुमच्या व्यवसायात, करिअरमध्ये व दैनंदिन संभाषणात निरंतर सकारात्मक ऊर्जा व धनलाभ आकर्षित होईल.`;
    } else if (isFriendlyMulank || isFriendlyBhagyank) {
      compatibilityStatus = 'good';
      badgeClass = 'badge-info';
      badgeText = 'अनुकूल व उत्तम फलदायी (Auspicious / Balanced)';
      advice = `हा मोबाईल नंबर एका अंकास अनुकूल तर दुसऱ्या अंकास सम आहे. दैनंदिन कामांसाठी व व्यवसायासाठी हा नंबर उत्तम फळ देईल.`;
    } else if (isEnemyMulank || isEnemyBhagyank) {
      compatibilityStatus = 'conflicting';
      badgeClass = 'badge-warning';
      badgeText = 'ऊर्जा विसंगती (Needs Balancing)';
      advice = `हा मोबाईल नंबर जन्मांक किंवा भाग्यांकाशी काही प्रमाणात संघर्षात्मक ऊर्जा दर्शवतो. शक्य असल्यास महत्त्वाच्या व्यावसायिक कामांसाठी ५ किंवा ६ या शुभ बेरीज येणारा नंबर निवडावा.`;
    } else {
      compatibilityStatus = 'neutral';
      badgeClass = 'badge-info';
      badgeText = 'सम / सामान्य फलदायी (Neutral)';
      advice = `हा मोबाईल नंबर सम (तटस्थ) ऊर्जा देतो. कष्टाच्या प्रमाणात योग्य फळ मिळण्यासाठी हा नंबर उपयुक्त आहे.`;
    }
  }

  // शेवटच्या अंकांची स्पंदने (Ending Digits Vibration)
  const last2 = digitsOnly.slice(-2);
  let endNote = '';
  if (digitsOnly.endsWith('00') || digitsOnly.endsWith('0')) {
    endNote = 'मोबाईल नंबरच्या शेवटी शून्य (0) असल्याने काही वेळा कामाचा वेग मंदावू शकतो. महत्त्वाच्या संभाषणात स्पष्टता ठेवावी.';
  } else if (['5', '6', '1'].includes(digitsOnly.slice(-1))) {
    endNote = `नंबरचा शेवट भाग्यशाली अंक ${digitsOnly.slice(-1)} ने होत असल्याने संभाषणाचा शेवट सकारात्मक व लाभदायी ठरतो.`;
  } else {
    endNote = `शेवटचे अंक (${last2}) संभाषणाला गती देणारे आहेत.`;
  }

  const numDetails = (typeof KATAKKAR_DATA !== 'undefined' && KATAKKAR_DATA.mobileNumerology) ? KATAKKAR_DATA.mobileNumerology[single] : null;

  return {
    raw: mobileRaw,
    digits: digitsOnly,
    compound: totalSum,
    single: single,
    last2: last2,
    badgeClass: badgeClass,
    badgeText: badgeText,
    advice: advice,
    endNote: endNote,
    details: numDetails
  };
}

function calculateCompatibility(p1Mulank, p1Bhagyank, p2Mulank, p2Bhagyank) {
  const matrix = (typeof KATAKKAR_DATA !== 'undefined' && KATAKKAR_DATA.compatibilityMatrix) ? KATAKKAR_DATA.compatibilityMatrix : {};
  const m1 = matrix[p1Mulank] || { friendly: [], neutral: [], enemy: [] };
  const b1 = matrix[p1Bhagyank] || { friendly: [], neutral: [], enemy: [] };

  let score = 50;

  if (m1.friendly.includes(p2Mulank)) score += 20;
  else if (m1.neutral.includes(p2Mulank)) score += 10;
  else score -= 15;

  if (b1.friendly.includes(p2Bhagyank)) score += 20;
  else if (b1.neutral.includes(p2Bhagyank)) score += 10;
  else score -= 15;

  if (m1.friendly.includes(p2Bhagyank)) score += 5;
  if (b1.friendly.includes(p2Mulank)) score += 5;

  score = Math.max(25, Math.min(98, score));

  let grade = '';
  let advice = '';

  if (score >= 80) {
    grade = 'उत्कृष्ट सुसंवाद (Excellent Harmony ⭐⭐⭐⭐⭐)';
    advice = 'दोघांचे अंक अतिशय पूरक आहेत. विचार, भावना आणि जीवनाची उद्दिष्टे एकमेकांशी जुळतात. वैवाहिक जीवन तसेच व्यावसायिक भागीदारीसाठी ही एक अत्यंत भाग्यशाली जोडी ठरेल.';
  } else if (score >= 60) {
    grade = 'मध्यम ते चांगला ताळमेळ (Good Compatibility ⭐⭐⭐)';
    advice = 'दोघांमध्ये समजूतदारपणा आणि संवाद असल्यास संबंध अतिशय मधुर राहू शकतात. किरकोळ मतभेद संवादाने सोडवावेत. परस्पर सन्मान राखणे हिताचे राहील.';
  } else {
    grade = 'कठोर आव्हानात्मक / मतभेद संभव (Challenging ⭐⭐)';
    advice = 'दोघांचे स्वभाव आणि दृष्टिकोन परस्परविरोधी असू शकतात. एकत्र काम करताना किंवा वैवाहिक जीवनात दोघांनीही नम्रता बाळगणे आणि अहंकार टाळणे आवश्यक आहे.';
  }

  return { score, grade, advice };
}

// ==========================================================================
// DOM हाताळणी आणि UI परस्परसंवाद (DOM Interaction)
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
  applyConsultancyConfig();
  // इनपुट फील्ड्सवर DD/MM/YYYY ऑटो-स्लॅश मास्क लावा
  setupDateInputMask(document.getElementById('personDob'));
  setupDateInputMask(document.getElementById('pyDob'));
  setupDateInputMask(document.getElementById('checkNameDob'));
  setupDateInputMask(document.getElementById('p1Dob'));
  setupDateInputMask(document.getElementById('p2Dob'));

  // चालू वर्ष स्वयंचलित सेट करा
  const currentYear = new Date().getFullYear();
  const yearInput = document.getElementById('targetYearInput');
  if (yearInput) yearInput.value = currentYear;

  // टॅब स्विचिंग (Tab Navigation)
  const navTabs = document.querySelectorAll('.nav-tab');
  const tabPanes = document.querySelectorAll('.tab-pane');

  navTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      navTabs.forEach(t => t.classList.remove('active'));
      tabPanes.forEach(p => p.classList.remove('active'));

      tab.classList.add('active');
      const targetId = tab.getAttribute('data-tab');
      const targetPane = document.getElementById(targetId);
      if (targetPane) targetPane.classList.add('active');
    });
  });

  // महत्त्वपूर्ण सल्ला इनपुट सिंक (Sync Custom Astrologer Advice)
  const adviceInput = document.getElementById('astrologerAdviceInput');
  const typedContent = document.getElementById('adviceTypedContent');
  const ruledLines = document.getElementById('adviceRuledLines');
  if (adviceInput && typedContent && ruledLines) {
    adviceInput.addEventListener('input', function() {
      const val = this.value.trim();
      if (val) {
        typedContent.textContent = val;
        typedContent.style.display = 'block';
        ruledLines.style.display = 'none';
      } else {
        typedContent.style.display = 'none';
        ruledLines.style.display = 'block';
      }
    });
  }

  // संयुक्त अंक शोध (Compound Numbers Explorer)
  renderCompoundNumbersExplorer();

  // अंकशास्त्र अभ्यास मार्गदर्शक (Study Guide)
  renderStudyGuide();

  // प्रिंट बटण
  const printBtn = document.getElementById('printReportBtn');
  if (printBtn) {
    printBtn.addEventListener('click', () => {
      window.print();
    });
  }

  // सुरुवातीला अहवाल लोड करा
  generateKundaliReport();
});

// १. मुख्य कुंडली आणि फलादेश जनरेट करणे
function generateKundaliReport() {
  try {
    if (typeof KATAKKAR_DATA === 'undefined') {
      alert('अंकशास्त्र डेटाबेस लोड होत आहे, कृपया १ सेकंद थांबा...');
      return;
    }

    const nameEl = document.getElementById('personName');
    const nameInput = (nameEl && nameEl.value.trim()) ? nameEl.value.trim() : 'Sachin Tendulkar';

    const dobEl = document.getElementById('personDob');
    const dobStr = (dobEl && dobEl.value.trim()) ? dobEl.value.trim() : '13/07/1981';

    const { day, month, year } = parseDateInput(dobStr);

    const mobileEl = document.getElementById('personMobile');
    const mobileInput = (mobileEl && mobileEl.value.trim()) ? mobileEl.value.trim() : '9822012345';


    const mulankData = calculateMulank(day);
    const bhagyankData = calculateBhagyank(day, month, year);
    const namankData = calculateNamank(nameInput);
    const loShu = calculateLoShuGrid(day, month, year, mulankData.single, bhagyankData.single);

    const numDetails = KATAKKAR_DATA.numbers[mulankData.single];
    if (!numDetails) {
      console.error('Invalid Mulank:', mulankData.single);
      return;
    }

    // बॅजेस अपडेट करा
    const elResName = document.getElementById('resName');
    if (elResName) elResName.textContent = nameInput;

    const elResDob = document.getElementById('resDob');
    if (elResDob) elResDob.textContent = `${String(day).padStart(2,'0')}/${String(month).padStart(2,'0')}/${year}`;

    const elResMulank = document.getElementById('resMulank');
    if (elResMulank) elResMulank.textContent = `${mulankData.single} (${mulankData.compound})`;

    const elResBhagyank = document.getElementById('resBhagyank');
    if (elResBhagyank) elResBhagyank.textContent = `${bhagyankData.single} (${bhagyankData.compound})`;

    const elResNamank = document.getElementById('resNamank');
    if (elResNamank) elResNamank.textContent = `${namankData.single} (${namankData.compound})`;

    const elResPlanet = document.getElementById('resPlanet');
    if (elResPlanet) elResPlanet.textContent = numDetails.planet;

    const elResColor = document.getElementById('resColor');
    if (elResColor) elResColor.textContent = numDetails.lucky_colors;

    const elResGem = document.getElementById('resGem');
    if (elResGem) elResGem.textContent = numDetails.lucky_gem;

    const elResDays = document.getElementById('resDays');
    if (elResDays) elResDays.textContent = numDetails.lucky_days;

    const elResDirection = document.getElementById('resDirection');
    if (elResDirection) elResDirection.textContent = numDetails.lucky_direction;

    // लो-शू ग्रिड रेंडर करा
    renderLoShuDOM(loShu.counts);

    // लो-शू प्रतले रेंडर करा
    renderLoShuPlanesDOM(loShu.planes);

    // नसलेले अंक उपाय
    renderMissingRemediesDOM(loShu.missing);
    renderGemAndBraceletDOM(mulankData.single);

    // नवीन विभाग १: लो-शू अंकांच्या पुनरावृत्तीचे सखोल फलादेश
    renderLoShuRepeatedDOM(loShu.counts);

    // नवीन विभाग ४: मोबाईल अंकशास्त्र संक्षिप्त फलादेश
    const mobileData = calculateMobileNumerology(mobileInput, mulankData.single, bhagyankData.single);
    renderMobileNumerologyDOM(mobileData, mulankData.single, bhagyankData.single);

    // =========================================================================
    // ४. खाल्डियन नामांक विश्लेषण (Name Number Analysis in Report)
    // =========================================================================
    const nameCalcTiles = document.getElementById('reportNameCalcTiles');
    if (nameCalcTiles && namankData.breakdown) {
      nameCalcTiles.innerHTML = namankData.breakdown.map(b => `
        <div class="letter-tile ${b.char === ' ' ? 'space' : ''}">
          <div class="letter">${b.char === ' ' ? '&nbsp;' : b.char}</div>
          <div class="value">${b.char === ' ' ? '0' : b.value}</div>
        </div>
      `).join('');
    }

    const elNameCompound = document.getElementById('reportNameCompoundVal');
    if (elNameCompound) elNameCompound.textContent = namankData.compound;

    const elNameSingle = document.getElementById('reportNameSingleVal');
    if (elNameSingle) elNameSingle.textContent = `${namankData.single}`;

    const elHarmonyBox = document.getElementById('reportNameHarmonyBox');
    if (elHarmonyBox) {
      const compMatrix = (typeof KATAKKAR_DATA !== 'undefined' && KATAKKAR_DATA.compatibilityMatrix) ? KATAKKAR_DATA.compatibilityMatrix[namankData.single] : null;
      let hBadge = '';
      let hAdvice = '';
      if (compMatrix && compMatrix.friendly.includes(mulankData.single) && compMatrix.friendly.includes(bhagyankData.single)) {
        hBadge = '<span class="harmony-badge badge-success"><i class="fas fa-check-circle"></i> अतिशय अनुकूल नाव (100% Balanced)</span>';
        hAdvice = `तुमचे नाव '<strong>${nameInput}</strong>' (नामांक <strong>${namankData.single}</strong>) हे मूलांक ${mulankData.single} आणि भाग्यांक ${bhagyankData.single} यांच्याशी पूर्णपणे सुसंवादी आहे. नावाच्या स्पेलिंगमध्ये कोणताही बदल करण्याची गरज नाही.`;
      } else if (compMatrix && (compMatrix.friendly.includes(mulankData.single) || compMatrix.friendly.includes(bhagyankData.single))) {
        hBadge = '<span class="harmony-badge badge-info"><i class="fas fa-info-circle"></i> मध्यम अनुकूल नाव (Balanced)</span>';
        hAdvice = `तुमचे नाव '<strong>${nameInput}</strong>' (नामांक <strong>${namankData.single}</strong>) हे एका अंकास अनुकूल तर दुसऱ्या अंकास तटस्थ आहे. हे नाव उत्तम फळ देईल.`;
      } else {
        hBadge = '<span class="harmony-badge badge-warning"><i class="fas fa-exclamation-triangle"></i> नामांक दुरुस्तीची गरज (Needs Spelling Correction)</span>';
        hAdvice = `अंकशास्त्र विश्लेषणावर आधारित, हे नाव तुमच्या मूलांक किंवा भाग्यांकाशी विरोध निर्माण करत आहे. नावात १, ५ किंवा ६ वर येणारे अतिरिक्त अक्षर जोडून नामांक संतुलित करावा, ज्यामुळे भाग्योदय जलद होईल.`;
      }
      elHarmonyBox.innerHTML = `
        <div class="harmony-top">
          <span class="harmony-label">नावाची अनुकूलता:</span>
          ${hBadge}
        </div>
        <div class="harmony-text">${hAdvice}</div>
      `;
    }

    // =========================================================================
    // ५. जातकाचे मूळ संयुक्त अंक फलादेश (Native's Core Compound Numbers)
    // =========================================================================
    const nativeCompGrid = document.getElementById('reportNativeCompoundGrid');
    if (nativeCompGrid) {
      const allComp = (typeof KATAKKAR_DATA !== 'undefined' && KATAKKAR_DATA.compoundNumbers) ? KATAKKAR_DATA.compoundNumbers : {};
      
      // Birth Date Compound
      let birthCompTitle = '';
      let birthCompDesc = '';
      if (day >= 10 && allComp[day]) {
        birthCompTitle = `अंक ${day} - ${allComp[day].title}`;
        birthCompDesc = allComp[day].desc;
      } else if (day >= 10) {
        birthCompTitle = `अंक ${day} - जन्मतारीख संयुक्त प्रभाव`;
        birthCompDesc = `हा अंक जातकाच्या बाह्य जीवनात विशेष स्पंदने निर्माण करतो.`;
      } else {
        birthCompTitle = `अंक ${day} - मूळ एकल जन्मांक प्रभाव`;
        birthCompDesc = `जातकाचा जन्म १ ते ९ या मूळ एककात झाल्याने ग्रहाची थेट ऊर्जा लाभते.`;
      }

      // Destiny Compound
      let destCompTitle = '';
      let destCompDesc = '';
      if (bhagyankData.compound && allComp[bhagyankData.compound]) {
        destCompTitle = `अंक ${bhagyankData.compound} - ${allComp[bhagyankData.compound].title}`;
        destCompDesc = allComp[bhagyankData.compound].desc;
      } else {
        destCompTitle = `अंक ${bhagyankData.compound || bhagyankData.single} - भाग्यांक संयुक्त प्रभाव`;
        destCompDesc = `हा अंक जीवनाचे अंतिम ध्येय आणि यशाची दिशा ठरवतो.`;
      }

      // Name Compound
      let nameCompTitle = '';
      let nameCompDesc = '';
      if (namankData.compound && allComp[namankData.compound]) {
        nameCompTitle = `अंक ${namankData.compound} - ${allComp[namankData.compound].title}`;
        nameCompDesc = allComp[namankData.compound].desc;
      } else {
        nameCompTitle = `अंक ${namankData.compound} - नामांक संयुक्त प्रभाव`;
        nameCompDesc = `नावातील अक्षरांच्या ऊर्जेचे हे एकत्रित स्पंदन आहे.`;
      }

      nativeCompGrid.innerHTML = `
        <div class="comp-box">
          <div class="comp-head"><i class="fas fa-birthday-cake text-gold"></i> जन्मतारीख संयुक्त अंक (${day})</div>
          <div class="comp-title">${birthCompTitle}</div>
          <p class="comp-desc">${birthCompDesc}</p>
        </div>
        <div class="comp-box">
          <div class="comp-head"><i class="fas fa-star text-gold"></i> भाग्यांक मूळ संयुक्त अंक (${bhagyankData.compound})</div>
          <div class="comp-title">${destCompTitle}</div>
          <p class="comp-desc">${destCompDesc}</p>
        </div>
        <div class="comp-box">
          <div class="comp-head"><i class="fas fa-signature text-gold"></i> नावाचा एकूण संयुक्त अंक (${namankData.compound})</div>
          <div class="comp-title">${nameCompTitle}</div>
          <p class="comp-desc">${nameCompDesc}</p>
        </div>
      `;
    }

    // =========================================================================
    // ६. ज्ञानकोशातील जातकासाठी सर्वाधिक उपयुक्त व भाग्यशाली संयुक्त अंक
    // =========================================================================
    const AUSPICIOUS_COMPOUNDS_BY_MULANK = {
      1: [
        { num: 10, title: 'भाग्योदय चक्र', use: 'नवीन व्यवसाय, बँक खाते व स्वाक्षरीसाठी सर्वोत्तम' },
        { num: 19, title: 'भाग्योदय सूर्य', use: 'सर्वोच्च मान-सन्मान, कीर्ती व वाहन क्रमांकासाठी अत्यंत शुभ' },
        { num: 23, title: 'राजयोग व विजय', use: 'राजाश्रय, पदोन्नती व महत्त्वाच्या करारांसाठी अत्यंत प्रभावी' },
        { num: 37, title: 'मैत्री व धनलाभ', use: 'भागीदारी, आर्थिक गुंतवणूक व समृद्धीसाठी अनुकूल' }
      ],
      2: [
        { num: 20, title: 'आत्मजागृती', use: 'मानसिक शांतता, निर्णयक्षमता व नवीन संधींसाठी उत्तम' },
        { num: 24, title: 'प्रेम व संपन्नता', use: 'कौटुंबिक सुख, आर्थिक स्थैर्य व मोबाईल नंबरसाठी अतिशय शुभ' },
        { num: 33, title: 'परम कल्याणकारी', use: 'सद्भावना, समाजकार्य व लोकांचे सहकार्य मिळवण्यासाठी फलदायी' },
        { num: 42, title: 'कौटुंबिक समृद्धी', use: 'घर/फ्लॅट खरेदी व दीर्घकालीन बचतीसाठी अनुकूल' }
      ],
      3: [
        { num: 12, title: 'ज्ञान व समर्पण', use: 'उच्च शिक्षण, अध्यात्म व मार्गदर्शनासाठी उत्तम' },
        { num: 21, title: 'मुकुटमणी (सर्वोच्च यश)', use: 'मोठ्या योजनांची पूर्तता व पदोन्नतीसाठी सर्वोत्कृष्ट' },
        { num: 30, title: 'बौद्धिक एकाग्रता', use: 'संशोधन, लेखन, सल्लागार व्यवसाय व बँक खात्यासाठी शुभ' },
        { num: 42, title: 'कौटुंबिक समृद्धी', use: 'आर्थिक उन्नती व व्यापाराच्या विस्तारासाठी अत्यंत अनुकूल' }
      ],
      4: [
        { num: 10, title: 'भाग्योदय चक्र', use: 'नवीन उपक्रम व योजनांच्या यशासाठी अनुकूल' },
        { num: 13, title: 'क्रांती व पुनरुत्थान', use: 'अचानक होणारे मोठे सकारात्मक बदल व तांत्रिक यशासाठी' },
        { num: 22, title: 'सावधानता व महानिर्मिती', use: 'मोठे प्रकल्प, बांधकाम व उद्योगांच्या विस्तारासाठी' },
        { num: 31, title: 'चिंतनशील एकांत', use: 'नियोजनाची अचूक अंमलबजावणी व आर्थिक सुरक्षिततेसाठी' }
      ],
      5: [
        { num: 14, title: 'गती व व्यवहारचातुर्य', use: 'व्यापार, देवाणघेवाण, प्रवास व तात्काळ लाभासाठी अनुकूल' },
        { num: 23, title: 'राजयोग व विजय (सर्वोच्च)', use: 'जीवनातील सर्व कार्यसिद्धी, मोबाईल नंबर व वाहन क्रमांकासाठी उत्तम' },
        { num: 32, title: 'संवाद व जनसंपर्क', use: 'मार्केटिंग, मीडिया, भाषण व लोकसंग्रहासाठी अतिशय फलदायी' },
        { num: 41, title: 'जनमानसावर पकड', use: 'नेतृत्व, सामाजिक प्रतिष्ठा व मोठ्या करारांसाठी सर्वोत्तम' }
      ],
      6: [
        { num: 15, title: 'जादूई आकर्षण व ऐश्वर्य', use: 'कला, सौंदर्य, हॉटेल, फॅशन व्यवसाय व धनवृद्धीसाठी शुभ' },
        { num: 24, title: 'प्रेम व संपन्नता', use: 'महिलांचे सहकार्य, कौटुंबिक सौख्य व मोबाईल नंबरसाठी सर्वोत्कृष्ट' },
        { num: 33, title: 'परम कल्याणकारी (मास्टर नंबर)', use: 'कल्याणकारी प्रभाव, सन्मान व आध्यात्मिक समृद्धीसाठी' },
        { num: 42, title: 'गृहसौख्य व स्थैर्य', use: 'वास्तू खरेदी, स्थिर संपत्ती व गुंतवणुकीसाठी अत्यंत अनुकूल' }
      ],
      7: [
        { num: 16, title: 'अध्यात्म व सावधता', use: 'अहंकार टाळून आत्मिक उन्नती व आंतरिक शांततेसाठी' },
        { num: 20, title: 'आत्मजागृती', use: 'बौद्धिक परिवर्तन व नवीन कामांची यशस्वी सुरुवात करण्यासाठी' },
        { num: 25, title: 'अनुभवातून शिकणे', use: 'वैज्ञानिक संशोधन, विश्लेषण व बौद्धिक यशासाठी' },
        { num: 42, title: 'कौटुंबिक सुख व समृद्धी', use: 'दीर्घकालीन स्थिरता व गृहसौख्यासाठी शुभ' }
      ],
      8: [
        { num: 17, title: 'आशेचा तारा (The Star)', use: 'अत्यंत शुभ अंक. चिरंतन कीर्ती, संपत्ती व संकटांनंतर दैवी मदतीसाठी' },
        { num: 26, title: 'साझेदारीत सावधानता', use: 'व्यावसायिक ताळमेळ व कायदेशीर सुरक्षिततेसाठी' },
        { num: 46, title: 'ऐश्वर्य व कीर्ती', use: 'कष्टाचे सर्वोच्च फळ, उद्योग साम्राज्य व संपत्तीसाठी' },
        { num: 52, title: 'अथक प्रयत्नांतून विजय', use: 'मोठ्या संकटांवर मात करून विजय मिळवण्यासाठी' }
      ],
      9: [
        { num: 18, title: 'कलहापासून सावध', use: 'शत्रूंचा पाडाव व सावधतेने कामे पूर्ण करण्यासाठी' },
        { num: 27, title: 'अधिकार व धाडस (राजदूत)', use: 'प्रशासकीय अधिकार, सैन्य, पोलीस, क्रीडा व नेतृत्वासाठी सर्वोत्कृष्ट' },
        { num: 45, title: 'बुद्धीचे तेज व प्रभाव', use: 'सामूहिक निर्णय, कायदेशीर विजय व प्रतिष्ठा वाढवण्यासाठी' },
        { num: 51, title: 'योद्धा वृत्ती व विजय', use: 'साहस, लढाऊ वृत्ती व कठीण स्पर्धांमध्ये अव्वल येण्यासाठी' }
      ]
    };

    const auspCompGrid = document.getElementById('reportAuspiciousCompoundGrid');
    if (auspCompGrid) {
      const auspList = AUSPICIOUS_COMPOUNDS_BY_MULANK[mulankData.single] || AUSPICIOUS_COMPOUNDS_BY_MULANK[1];
      const allComp = (typeof KATAKKAR_DATA !== 'undefined' && KATAKKAR_DATA.compoundNumbers) ? KATAKKAR_DATA.compoundNumbers : {};
      
      auspCompGrid.innerHTML = auspList.map(a => {
        const cData = allComp[a.num];
        const fullTitle = cData ? cData.title : a.title;
        return `
          <div class="ausp-card">
            <div class="ausp-badge">अंक ${a.num}</div>
            <div class="ausp-info">
              <div class="ausp-title">${fullTitle}</div>
              <div class="ausp-use"><strong>उपयोग:</strong> ${a.use}</div>
            </div>
          </div>
        `;
      }).join('');
    }

    // =========================================================================
    // ७. चालू वर्षाचे वैयक्तिक वार्षिक वर्षफळ (Personal Year Forecast in Report)
    // =========================================================================
    const currentYear = new Date().getFullYear();
    const pyData = calculatePersonalYear(day, month, currentYear);
    
    const elPyNum = document.getElementById('reportPyNumber');
    if (elPyNum) elPyNum.textContent = pyData.personalYearNumber;

    const elPyLabel = document.getElementById('reportPyYearLabel');
    if (elPyLabel) elPyLabel.textContent = `वर्ष ${currentYear} चे वैयक्तिक वर्षफळ (Personal Year ${currentYear})`;

    const elPyTheme = document.getElementById('reportPyTheme');
    if (elPyTheme) elPyTheme.textContent = pyData.theme;

    const elPyPlanet = document.getElementById('reportPyPlanet');
    if (elPyPlanet) {
      const pyPlanetMap = {
        1: 'सूर्य (Sun)', 2: 'चंद्र (Moon)', 3: 'गुरू (Jupiter)', 4: 'राहू (Rahu)',
        5: 'बुध (Mercury)', 6: 'शुक्र (Venus)', 7: 'केतू (Ketu)', 8: 'शनी (Saturn)', 9: 'मंगळ (Mars)'
      };
      elPyPlanet.innerHTML = `<i class="fas fa-globe"></i> या वर्षाचा स्वामी ग्रह: <strong>${pyPlanetMap[pyData.personalYearNumber] || ''}</strong>`;
    }

    const elPyForecast = document.getElementById('reportPyForecast');
    if (elPyForecast) elPyForecast.textContent = pyData.forecast;

    const nextYearsGrid = document.getElementById('reportPyNextYearsGrid');
    if (nextYearsGrid) {
      const nextYears = [];
      for (let offset = 1; offset <= 3; offset++) {
        const ny = calculatePersonalYear(day, month, currentYear + offset);
        nextYears.push(ny);
      }
      nextYearsGrid.innerHTML = nextYears.map(ny => `
        <div class="col-md-4 mb-2">
          <div class="mini-py-card">
            <div class="mini-py-header">
              <span class="mini-py-year">वर्ष ${ny.year}</span>
              <span class="mini-py-badge">अंक ${ny.personalYearNumber}</span>
            </div>
            <div class="mini-py-theme">${ny.theme}</div>
          </div>
        </div>
      `).join('');
    }


    // फलादेश तपशील अपडेट करा
    const elNumTitle = document.getElementById('numTitle');
    if (elNumTitle) elNumTitle.textContent = numDetails.title;

    const elNumSummary = document.getElementById('numSummary');
    if (elNumSummary) elNumSummary.textContent = numDetails.summary;

    const elNumPersonality = document.getElementById('numPersonality');
    if (elNumPersonality) elNumPersonality.innerHTML = `<p>${numDetails.personality}</p>`;
    
    // ताळमेळ (Mulank + Bhagyank Relation)
    let relationText = '';
    const mMatrix = KATAKKAR_DATA.compatibilityMatrix[mulankData.single];
    if (mulankData.single === bhagyankData.single) {
      relationText = `तुमचा मूलांक आणि भाग्यांक दोन्ही <strong>${mulankData.single}</strong> आहेत. अंकशास्त्र विश्लेषणावर आधारित, ही अतिशय एकाग्र आणि प्रचंड शक्तिशाली स्थिती आहे. ग्रहाचे गुणधर्म तुमच्या जीवनात दुप्पट वेगाने प्रकट होतात.`;
    } else if (mMatrix && mMatrix.friendly.includes(bhagyankData.single)) {
      relationText = `तुमचा मूलांक <strong>${mulankData.single}</strong> आणि भाग्यांक <strong>${bhagyankData.single}</strong> हे एकमेकांचे मित्र ग्रह आहेत. बाह्य स्वभाव आणि अंतर्गत जीवनध्येय यात उत्तम समन्वय राहील, ज्यामुळे यश सहजतेने मिळते.`;
    } else if (mMatrix && mMatrix.neutral.includes(bhagyankData.single)) {
      relationText = `तुमचा मूलांक <strong>${mulankData.single}</strong> आणि भाग्यांक <strong>${bhagyankData.single}</strong> हे सम (Neutral) आहेत. जीवनात स्वतःच्या परिश्रमावर जास्त विसंबून राहावे लागेल.`;
    } else {
      relationText = `तुमचा मूलांक <strong>${mulankData.single}</strong> आणि भाग्यांक <strong>${bhagyankData.single}</strong> हे परस्परविरोधी किंवा संघर्षात्मक आहेत. अंकशास्त्र विश्लेषणावर आधारित, मन आणि नशीब यांच्यात सतत संघर्ष जाणवू शकतो. यासाठी नामांक दुरुस्ती आणि नियमित ग्रहोपासना करणे अत्यंत फलदायी ठरेल.`;
    }
    const elRelation = document.getElementById('mulankBhagyankRelation');
    if (elRelation) elRelation.innerHTML = relationText;

    // सामर्थ्य व कमकुवत बाजू
    const strUl = document.getElementById('strengthsList');
    if (strUl) strUl.innerHTML = numDetails.strengths.map(s => `<li><i class="fas fa-check-circle text-success"></i> ${s}</li>`).join('');

    const weakUl = document.getElementById('weaknessList');
    if (weakUl) weakUl.innerHTML = numDetails.weaknesses.map(w => `<li><i class="fas fa-exclamation-triangle text-warning"></i> ${w}</li>`).join('');

    // करिअर, वित्त, आरोग्य, प्रेम
    const elCareer = document.getElementById('careerForecast');
    if (elCareer) elCareer.textContent = numDetails.career;

    const elFinance = document.getElementById('financeForecast');
    if (elFinance) elFinance.textContent = numDetails.finance;

    const elHealth = document.getElementById('healthForecast');
    if (elHealth) elHealth.textContent = numDetails.health;

    const elLove = document.getElementById('loveForecast');
    if (elLove) elLove.textContent = numDetails.love_marriage;

    // अनुकूल व प्रतिकूल घटक
    const elFavDates = document.getElementById('favorableDates');
    if (elFavDates) elFavDates.textContent = numDetails.lucky_dates.join(', ');

    const elUnfavDates = document.getElementById('unfavorableDates');
    if (elUnfavDates) elUnfavDates.textContent = numDetails.unfavorable_dates.join(', ');

    const elMantra = document.getElementById('deityMantra');
    if (elMantra) elMantra.textContent = numDetails.deity_mantra;

    const elTip = document.getElementById('katakkarTip');
    if (elTip) {
      let t = numDetails.katakkar_special_tip || '';
      t = t.replace(new RegExp('\u0915\u091F\u0915\u0915\u0930\u093E\u0902\u091A\u093E\s*\u0917\u0941\u092A\u094D\u0924\s*\u0938\u0932\u094D\u0932\u093E:', 'g'), 'वास्तू सौख्यम कडून गुप्त सल्ला:').replace(new RegExp('\u0915\u091F\u0915\u0915\u0930[^\s,.]*', 'g'), 'अंकशास्त्रानुसार');
      elTip.textContent = t;
    }

    // Live Success Alert Notification दाखवा
    const alertBox = document.getElementById('reportSuccessAlert');
    const alertText = document.getElementById('reportSuccessText');
    if (alertBox && alertText) {
      alertText.innerHTML = `🚩 <strong>${nameInput}</strong> यांची संपूर्ण जन्मकुंडली व सविस्तर फलादेश अहवाल तयार झाला आहे! <span style="display: inline-block; margin-left: 8px; font-weight: 700;">(जन्मतारीख: ${String(day).padStart(2,'0')}/${String(month).padStart(2,'0')}/${year} | मूलांक: <span style="color:#b91c1c;">${mulankData.single}</span> | भाग्यांक: <span style="color:#b91c1c;">${bhagyankData.single}</span>)</span>`;
      alertBox.style.display = 'flex';
    }

    const heading = document.getElementById('reportMainHeading');
    if (heading) {
      heading.innerHTML = `<i class="fas fa-crown"></i> ${nameInput} - अंक ज्योतिष कुंडली व फलादेश (जन्मतारीख: ${String(day).padStart(2,'0')}/${String(month).padStart(2,'0')}/${year})`;
    }

    // रिझल्ट कंटेनर दृश्यमान करा आणि तिकडे स्क्रोल करा
    const reportBox = document.getElementById('kundaliReportOutput');
    if (reportBox) {
      reportBox.style.display = 'block';
      setTimeout(() => {
        reportBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 50);
    }
  } catch (err) {
    console.error('Error generating report:', err);
    alert('अहवाल तयार करताना त्रुटी आली: ' + err.message);
  }
}

// लो-शू ग्रिड DOM अद्ययावत
function renderLoShuDOM(counts) {
  const layout = [4, 9, 2, 3, 5, 7, 8, 1, 6];
  const gridContainer = document.getElementById('loShuGridContainer');
  if (!gridContainer) return;

  gridContainer.innerHTML = layout.map(num => {
    const count = counts[num] || 0;
    const isPresent = count > 0;
    const repeats = count > 0 ? String(num).repeat(count) : '-';
    return `
      <div class="loshu-cell ${isPresent ? 'active' : 'empty'}" title="अंक ${num}: ${count} वेळा">
        <span class="loshu-ref">${num}</span>
        <div class="loshu-digit">${repeats}</div>
        ${isPresent ? `<span class="loshu-tag">${count > 1 ? count + ' वेळा' : 'उपस्थित'}</span>` : '<span class="loshu-tag empty-tag">अनुपस्थित</span>'}
      </div>
    `;
  }).join('');
}

// लो-शू प्रतले DOM
function renderLoShuPlanesDOM(planes) {
  const container = document.getElementById('loShuPlanesContainer');
  if (!container) return;

  container.innerHTML = planes.map(p => `
    <div class="plane-card ${p.isComplete ? 'plane-complete' : ''}">
      <div class="plane-header">
        <strong>${p.name}</strong> [${p.numbers.join('-')}]
        <span class="badge ${p.isComplete ? 'badge-gold' : 'badge-soft'}">${p.percentage}% सक्रिय</span>
      </div>
      <div class="progress-bar-bg">
        <div class="progress-bar-fill" style="width: ${p.percentage}%;"></div>
      </div>
      <div class="plane-desc">${p.desc}</div>
    </div>
  `).join('');
}

// नसलेल्या अंकांचे उपाय
function renderMissingRemediesDOM(missing) {
  const container = document.getElementById('missingRemediesContainer');
  if (!container) return;

  if (missing.length === 0) {
    container.innerHTML = `<div class="alert alert-success"><i class="fas fa-gem"></i> तुमचे लो-शू चक्र परिपूर्ण आहे! कुंडलीत सर्व अंक उपस्थित आहेत.</div>`;
    return;
  }

  container.innerHTML = missing.map(m => `
    <div class="remedy-item">
      <div class="remedy-badge">अंक ${m.num} अनुपस्थित</div>
      <div class="remedy-text">${m.remedy}</div>
    </div>
  `).join('');
}

// =========================================================================
// १. लो-शू चक्रातील अंकांच्या पुनरावृत्तीचे सखोल फलादेश DOM
// =========================================================================
function renderLoShuRepeatedDOM(counts) {
  const container = document.getElementById('loShuRepeatedContainer');
  if (!container) return;

  const repeatedData = (typeof KATAKKAR_DATA !== 'undefined' && KATAKKAR_DATA.loShuRepeatedNumbers) ? KATAKKAR_DATA.loShuRepeatedNumbers : null;
  if (!repeatedData) return;

  const presentNums = [];
  for (let num = 1; num <= 9; num++) {
    const count = counts[num] || 0;
    if (count > 0) {
      presentNums.push({ num, count });
    }
  }

  // जास्त वेळा (पुनरावृत्ती) आलेले अंक आधी आणि जास्त संख्येनुसार क्रमाने दाखवा
  presentNums.sort((a, b) => {
    if (b.count !== a.count) return b.count - a.count;
    return a.num - b.num;
  });

  const repeatedOnly = presentNums.filter(item => item.count >= 2);
  const singleOnly = presentNums.filter(item => item.count === 1);
  let summaryHtml = '';
  if (presentNums.length > 0) {
    const repeatedPills = repeatedOnly.length > 0
      ? repeatedOnly.map(item => `<span class="repeated-summary-pill">अंक ${item.num} — ${item.count} वेळा</span>`).join(' ')
      : '<span class="repeated-summary-none">कोणताही अंक २ पेक्षा जास्त वेळा आलेला नाही</span>';
    const singlePills = singleOnly.length > 0
      ? singleOnly.map(item => `<span class="repeated-single-pill">अंक ${item.num} (१ वेळ)</span>`).join(' ')
      : '';
    summaryHtml = `
      <div class="repeated-summary-banner">
        <div class="repeated-summary-row">
          <strong><i class="fas fa-star text-gold"></i> चक्रात जास्त वेळा (पुनरावृत्ती) आलेले अंक:</strong>
          <div class="repeated-summary-pills">${repeatedPills}</div>
        </div>
        ${singlePills ? `
        <div class="repeated-summary-row" style="margin-top: 4px;">
          <strong><i class="fas fa-dot-circle text-gold"></i> एकदाच (१ वेळ) आलेले अंक:</strong>
          <div class="repeated-summary-pills">${singlePills}</div>
        </div>` : ''}
      </div>
    `;
  }

  const items = [];
  presentNums.forEach(({ num, count }) => {
    const freqKey = count >= 4 ? 4 : count;
    const numFreqData = repeatedData[num] ? repeatedData[num][freqKey] : null;
    if (numFreqData) {
      let badgeTypeClass = 'badge-info';
      let badgeLabel = `${count} वेळा उपस्थित`;
      if (numFreqData.type === 'balanced') {
        badgeTypeClass = 'badge-success';
        badgeLabel = `${count} वेळा - सुवर्ण समतोल`;
      } else if (numFreqData.type === 'excess') {
        badgeTypeClass = 'badge-warning';
        badgeLabel = `${count} वेळा - अतिरेकी प्रभाव`;
      } else if (numFreqData.type === 'extreme') {
        badgeTypeClass = 'badge-danger';
        badgeLabel = `${count} वेळा - तीव्र ऊर्जा`;
      }

      const careerText = (numFreqData.careerEffect || '').replace(/^करिअर व अर्थ:\s*/, '');
      const remedyText = (numFreqData.remedyAdvice || '').replace(/^सल्ला व संतुलन:\s*/, '');

      let comparisonHtml = '';
      if (count >= 2 && repeatedData[num]) {
        const d2 = repeatedData[num]['2'];
        const d3 = repeatedData[num]['3'];
        const d4 = repeatedData[num]['4'];
        comparisonHtml = `
          <p class="repeated-pred-text repeated-comp-para">
            <strong>४) अंक ${num} च्या पुनरावृत्तीनुसार वेगवेगळे परिणाम:</strong>
            ${d2 ? `• <em>२ वेळा:</em> ${d2.title.replace(/^.*?-\s*/, '').replace(/\)$/, '')}` : ''}
            ${d3 ? ` | • <em>३ वेळा:</em> ${d3.title.replace(/^.*?-\s*/, '').replace(/\)$/, '')}` : ''}
            ${d4 ? ` | • <em>४+ वेळा:</em> ${d4.title.replace(/^.*?-\s*/, '').replace(/\)$/, '')}` : ''}
          </p>
        `;
      }

      items.push(`
        <div class="repeated-card ${count >= 2 ? 'is-repeated-highlight' : ''}">
          <div class="repeated-card-header">
            <span class="repeated-num-badge">अंक ${num} — ${count} वेळा</span>
            <strong class="repeated-title">${numFreqData.title}</strong>
            <span class="badge ${badgeTypeClass}">${badgeLabel}</span>
          </div>
          <div class="repeated-paragraphs">
            <p class="repeated-pred-text"><strong>१) स्वभाव, बुद्धिमत्ता व मूळ प्रभाव:</strong> ${numFreqData.prediction}</p>
            ${careerText ? `<p class="repeated-pred-text"><strong>२) करिअर, आर्थिक व कौटुंबिक परिणाम:</strong> ${careerText}</p>` : ''}
            ${remedyText ? `<p class="repeated-pred-text"><strong>३) ऊर्जा संतुलन व विशेष सल्ला:</strong> ${remedyText}</p>` : ''}
            ${comparisonHtml}
          </div>
        </div>
      `);
    }
  });

  container.innerHTML = items.length
    ? summaryHtml + items.join('')
    : '<p class="text-muted">चक्रामध्ये उपस्थित अंकांचे पुनरावृत्ती विश्लेषण उपलब्ध आहे.</p>';
}



// =========================================================================
// ४. मोबाईल अंकशास्त्र संक्षिप्त फलादेश DOM
// =========================================================================
function renderMobileNumerologyDOM(mobileData, mulankSingle, bhagyankSingle) {
  const card = document.getElementById('mobileNumerologyCard');
  if (!card) return;

  if (!mobileData) {
    card.style.display = 'none';
    const badgeCard = document.getElementById('badgeMobileCard');
    if (badgeCard) badgeCard.style.display = 'none';
    return;
  }
  card.style.display = 'block';

  // Badge in top summary
  const badgeCard = document.getElementById('badgeMobileCard');
  const resMobileVal = document.getElementById('resMobileVal');
  const resMobileSub = document.getElementById('resMobileSub');
  if (badgeCard && resMobileVal) {
    badgeCard.style.display = 'flex';
    resMobileVal.textContent = `${mobileData.single} (${mobileData.compound})`;
    if (resMobileSub) resMobileSub.textContent = `मोबाईल: ${mobileData.digits}`;
  }

  const overviewBox = document.getElementById('mobileNumOverview');
  if (overviewBox) {
    overviewBox.innerHTML = `
      <div class="mobile-stat-row">
        <div class="mobile-stat-item">
          <div class="label">परीक्षण केलेला मोबाईल:</div>
          <div class="val text-gold">${mobileData.digits}</div>
        </div>
        <div class="mobile-stat-item">
          <div class="label">एकूण बेरीज (Compound):</div>
          <div class="val text-gold">${mobileData.compound}</div>
        </div>
        <div class="mobile-stat-item">
          <div class="label">एकल मूळ अंक (Root):</div>
          <div class="val"><span class="mobile-root-badge">${mobileData.single}</span></div>
        </div>
        <div class="mobile-stat-item">
          <div class="label">सुसंवाद (Harmony):</div>
          <div class="val"><span class="harmony-badge ${mobileData.badgeClass}">${mobileData.badgeText}</span></div>
        </div>
      </div>
      <div class="mobile-harmony-text mt-2">${mobileData.advice}</div>
    `;
  }

  const predGrid = document.getElementById('mobilePredictionGrid');
  if (predGrid && mobileData.details) {
    predGrid.innerHTML = `
      <div class="row">
        <div class="col-md-6 mb-2">
          <div class="info-highlight-card">
            <h5><i class="fas fa-briefcase text-gold"></i> कोणासाठी व कोणत्या व्यवसायासाठी उत्तम:</h5>
            <p>${mobileData.details.suitable_for}</p>
          </div>
        </div>
        <div class="col-md-6 mb-2">
          <div class="info-highlight-card">
            <h5><i class="fas fa-chart-line text-gold"></i> व्यवसायावर व संवादावर होणारा प्रभाव:</h5>
            <p>${mobileData.details.impact}</p>
          </div>
        </div>
      </div>
    `;
  }

  const adviceBox = document.getElementById('mobileAdviceBox');
  if (adviceBox && mobileData.details) {
    adviceBox.innerHTML = `
      <div class="advice-content">
        <div class="advice-head"><i class="fas fa-lightbulb text-gold"></i> मोबाईल अंकशास्त्र विशेष सल्ला व खबरदारी:</div>
        <p class="mb-1">${mobileData.details.advice}</p>
        <p class="mb-0 text-muted"><i class="fas fa-check-double text-gold"></i> <strong>शेवटचे अंक विश्लेषण:</strong> ${mobileData.endNote}</p>
      </div>
    `;
  }
}

// २. चालू वर्षफळ रिपोर्ट
function generatePersonalYearReport() {
  const dobInput = document.getElementById('pyDob')?.value;
  const targetYear = parseInt(document.getElementById('targetYearInput')?.value, 10) || new Date().getFullYear();

  const { day, month } = parseDateInput(dobInput);

  const pyData = calculatePersonalYear(day, month, targetYear);
  const outDiv = document.getElementById('pyOutput');
  if (!outDiv) return;

  const nextYears = [];
  for (let offset = 1; offset <= 3; offset++) {
    const y = targetYear + offset;
    const nextPy = calculatePersonalYear(day, month, y);
    nextYears.push(nextPy);
  }

  outDiv.innerHTML = `
    <div class="card result-card mt-3">
      <div class="card-header bg-gradient-gold">
        <h3><i class="fas fa-calendar-check"></i> वर्ष ${targetYear} चे वर्षफळ - वैयक्तिक अंक ${pyData.personalYearNumber}</h3>
      </div>
      <div class="card-body">
        <div class="py-badge-banner">
          <div class="py-number">${pyData.personalYearNumber}</div>
          <div class="py-theme-wrap">
            <div class="py-label">वर्षाची मुख्य थीम</div>
            <h4>${pyData.theme}</h4>
          </div>
        </div>
        
        <div class="forecast-box mt-3">
          <h5><i class="fas fa-scroll"></i> वास्तुसौख्यम वार्षिक भाकीत:</h5>
          <p class="lead-text">${pyData.forecast}</p>
        </div>

        <div class="next-years-glance mt-4">
          <h5><i class="fas fa-forward"></i> पुढील ३ वर्षांचा संक्षिप्त आढावा:</h5>
          <div class="row">
            ${nextYears.map(ny => `
              <div class="col-md-4 mb-2">
                <div class="mini-year-card">
                  <div class="mini-year-title">वर्ष ${ny.year} (अंक ${ny.personalYearNumber})</div>
                  <div class="mini-year-desc">${ny.theme}</div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;

  setTimeout(() => {
    outDiv.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 50);
}

// ३. नामांक विश्लेषण व स्पेलिंग दुरुस्ती
function generateNameAnalysis() {
  const nameInput = document.getElementById('checkNameInput')?.value || '';
  const dobInput = document.getElementById('checkNameDob')?.value || '';

  if (!nameInput.trim()) {
    alert('कृपया नाव प्रविष्ट करा!');
    return;
  }

  const { day, month, year } = parseDateInput(dobInput);
  const mulank = calculateMulank(day).single;
  const bhagyank = calculateBhagyank(day, month, year).single;

  const namankData = calculateNamank(nameInput);
  const outDiv = document.getElementById('nameAnalysisOutput');
  if (!outDiv) return;

  const compData = (typeof KATAKKAR_DATA !== 'undefined' && KATAKKAR_DATA.compoundNumbers && KATAKKAR_DATA.compoundNumbers[namankData.compound]) || {
    title: 'संयुक्त अंक ' + namankData.compound,
    desc: 'हा अंक व्यक्तीच्या जीवनात विशिष्ट स्पंदने निर्माण करतो.'
  };

  const mMatrix = (typeof KATAKKAR_DATA !== 'undefined' && KATAKKAR_DATA.compatibilityMatrix) ? KATAKKAR_DATA.compatibilityMatrix[namankData.single] : null;
  let harmonyBadge = '';
  let advice = '';

  if (mMatrix && mMatrix.friendly.includes(mulank) && mMatrix.friendly.includes(bhagyank)) {
    harmonyBadge = '<span class="badge badge-success">अतिशय अनुकूल नाव (100% Balanced)</span>';
    advice = 'हे नाव तुमच्या मूलांक आणि भाग्यांकाशी पूर्णपणे सुसंवादी आहे. नावाच्या स्पेलिंगमध्ये कोणताही बदल करण्याची गरज नाही.';
  } else if (mMatrix && (mMatrix.friendly.includes(mulank) || mMatrix.friendly.includes(bhagyank))) {
    harmonyBadge = '<span class="badge badge-info">मध्यम अनुकूल नाव (Balanced)</span>';
    advice = 'हे नाव एका अंकास अनुकूल तर एका अंकास सामान्य आहे. नाव चांगले फळ देईल.';
  } else {
    harmonyBadge = '<span class="badge badge-warning">प्रतिकूल किंवा संघर्षमय स्पंदने (Needs Correction)</span>';
    advice = 'अंकशास्त्र विश्लेषणावर आधारित, हे नाव तुमच्या जन्मांकाशी किंवा भाग्यांकाशी विरोध निर्माण करत आहे. नावात १, ५, किंवा ६ वर येणारे अतिरिक्त अक्षर जोडून नामांक संतुलित करावा.';
  }

  outDiv.innerHTML = `
    <div class="card result-card mt-3">
      <div class="card-header bg-gradient-navy">
        <h3><i class="fas fa-signature"></i> ${namankData.name} - नामांक विश्लेषण अहवाल</h3>
      </div>
      <div class="card-body">
        <div class="name-calc-breakdown">
          <h5>खाल्डियन अक्षर मूल्ये:</h5>
          <div class="letter-tiles">
            ${namankData.breakdown.map(b => `
              <div class="letter-tile ${b.char === ' ' ? 'space' : ''}">
                <div class="letter">${b.char === ' ' ? '&nbsp;' : b.char}</div>
                <div class="value">${b.char === ' ' ? '0' : b.value}</div>
              </div>
            `).join('')}
          </div>
          <div class="name-sum-summary mt-3">
            <span>अक्षरांची एकूण बेरीज: <strong>${namankData.compound}</strong></span>
            <span class="mx-2">&rarr;</span>
            <span>एकल नामांक: <strong class="badge badge-gold font-lg">${namankData.single}</strong></span>
          </div>
        </div>

        <div class="compound-info-box mt-3">
          <h5><i class="fas fa-crown"></i> वैदिक संयुक्त नामांक फळ (${namankData.compound}):</h5>
          <h6><strong>${compData.title}</strong></h6>
          <p>${compData.desc}</p>
        </div>

        <div class="harmony-status mt-3">
          <h5>नावाची अनुकूलता: ${harmonyBadge}</h5>
          <p class="lead-text">${advice}</p>
        </div>
      </div>
    </div>
  `;

  setTimeout(() => {
    outDiv.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 50);
}

// ४. सुसंगतता अहवाल (Compatibility)
function generateCompatibilityReport() {
  const p1Dob = document.getElementById('p1Dob')?.value;
  const p2Dob = document.getElementById('p2Dob')?.value;
  const p1Name = document.getElementById('p1Name')?.value || 'व्यक्ती १';
  const p2Name = document.getElementById('p2Name')?.value || 'व्यक्ती २';

  if (!p1Dob || !p2Dob) {
    alert('कृपया दोन्ही व्यक्तींच्या जन्म तारखा प्रविष्ट करा!');
    return;
  }

  const p1 = parseDateInput(p1Dob);
  const p2 = parseDateInput(p2Dob);

  const m1 = calculateMulank(p1.day).single;
  const b1 = calculateBhagyank(p1.day, p1.month, p1.year).single;

  const m2 = calculateMulank(p2.day).single;
  const b2 = calculateBhagyank(p2.day, p2.month, p2.year).single;

  const comp = calculateCompatibility(m1, b1, m2, b2);
  const outDiv = document.getElementById('compatOutput');
  if (!outDiv) return;

  outDiv.innerHTML = `
    <div class="card result-card mt-3">
      <div class="card-header bg-gradient-navy">
        <h3><i class="fas fa-heart"></i> ${p1Name} & ${p2Name} - अंक जुळवणी अहवाल</h3>
      </div>
      <div class="card-body">
        <div class="row text-center mb-3">
          <div class="col-6 border-right">
            <h5>${p1Name}</h5>
            <span class="badge badge-soft">मूलांक: ${m1} | भाग्यांक: ${b1}</span>
          </div>
          <div class="col-6">
            <h5>${p2Name}</h5>
            <span class="badge badge-soft">मूलांक: ${m2} | भाग्यांक: ${b2}</span>
          </div>
        </div>

        <div class="compat-score-wrapper text-center my-4">
          <div class="score-circle">
            <span class="score-num">${comp.score}%</span>
            <span class="score-lbl">सुसंगतता</span>
          </div>
          <h4 class="mt-2 text-gold">${comp.grade}</h4>
        </div>

        <div class="advice-card p-3 bg-dark-subtle rounded">
          <h5><i class="fas fa-feather-alt"></i> वास्तुसौख्यम मार्गदर्शन:</h5>
          <p class="lead-text">${comp.advice}</p>
        </div>
      </div>
    </div>
  `;

  setTimeout(() => {
    outDiv.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 50);
}

// ५. संयुक्त अंक ज्ञानकोश रेंडर (Compound Numbers)
function renderCompoundNumbersExplorer() {
  const container = document.getElementById('compoundExplorerContainer');
  if (!container || typeof KATAKKAR_DATA === 'undefined' || !KATAKKAR_DATA.compoundNumbers) return;

  const keys = Object.keys(KATAKKAR_DATA.compoundNumbers).sort((a,b) => parseInt(a,10) - parseInt(b,10));
  container.innerHTML = keys.map(k => {
    const item = KATAKKAR_DATA.compoundNumbers[k];
    return `
      <div class="col-md-6 col-lg-4 mb-3">
        <div class="compound-card">
          <div class="compound-num-badge">${k}</div>
          <div class="compound-content">
            <div class="compound-title">${item.title}</div>
            <div class="compound-desc">${item.desc}</div>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

// ६. वास्तुसौख्यम अभ्यास मार्गदर्शक
function renderStudyGuide() {
  const container = document.getElementById('studyGuideContainer');
  if (!container || typeof KATAKKAR_DATA === 'undefined' || !KATAKKAR_DATA.bookChapters) return;

  container.innerHTML = KATAKKAR_DATA.bookChapters.map((ch, idx) => `
    <div class="card study-card mb-3">
      <div class="card-header">
        <h4><i class="fas fa-book-open text-gold"></i> ${ch.title}</h4>
      </div>
      <div class="card-body">
        <p class="chapter-content">${ch.content.replace(/\n/g, '<br>')}</p>
      </div>
    </div>
  `).join('');
}


// ==========================================================================
// वास्तुसौख्यम कन्सल्टन्सी - ब्रँडिंग, पत्ता, फोन व लोगो व्यवस्थापन
// ==========================================================================

const DEFAULT_CONSULTANCY_CONFIG = {
  firmName: 'वास्तुसौख्यम कन्सल्टन्सी',
  tagline: 'वास्तुशास्त्र, अंकशास्त्र व ज्योतिष सल्ला केंद्र',
  address: 'वास्तुसौख्यम कन्सल्टन्सी, मेन रोड, महाराष्ट्र',
  phone: '९६५७१९६३६६',
  email: 'vastusaukhyam@gmail.com',
  logo: 'vastusaukhyam_logo.png'
};

function getConsultancyConfig() {
  try {
    const saved = localStorage.getItem('vastusaukhyam_cfg');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.logo === 'logo.svg' || parsed.logo === 'logo.png') {
        parsed.logo = 'vastusaukhyam_logo.png';
      }
      return Object.assign({}, DEFAULT_CONSULTANCY_CONFIG, parsed);
    }
  } catch (e) {
    console.error('Error reading consultancy config:', e);
  }
  return Object.assign({}, DEFAULT_CONSULTANCY_CONFIG);
}

function applyConsultancyConfig() {
  const cfg = getConsultancyConfig();

  // Ensure official default phone & consultant
  if (!cfg.phone || cfg.phone.includes('XXXXXXXX') || cfg.phone.includes('९८XXXX')) {
    cfg.phone = '९६५७१९६३६६';
  }
  if (!cfg.consultantName || !cfg.consultantName.includes('महेश')) {
    cfg.consultantName = 'डॉ. महेश (काका) कुलकर्णी (M.A., B.Ed.)';
  }

  // Header Elements
  const hFirm = document.getElementById('headerFirmName');
  if (hFirm) hFirm.textContent = cfg.firmName;
  const hTagline = document.getElementById('headerTagline');
  if (hTagline) hTagline.textContent = cfg.tagline;
  const hLogo = document.getElementById('appLogoImg');
  if (hLogo) hLogo.src = cfg.logo;

  // Screen Footer Elements
  const fFirm = document.getElementById('footerFirmName');
  if (fFirm) fFirm.textContent = cfg.firmName;
  const fTagline = document.getElementById('footerTagline');
  if (fTagline) fTagline.textContent = cfg.tagline;
  const fPhone = document.getElementById('footerPhone');
  if (fPhone) fPhone.innerHTML = `<i class="fas fa-phone-alt text-gold"></i> फोन / संपर्क: ${cfg.phone}`;
  const fAddr = document.getElementById('footerAddress');
  if (fAddr) fAddr.innerHTML = `<i class="fas fa-map-marker-alt text-gold"></i> पत्ता: ${cfg.address}`;
  const fLogo = document.getElementById('footerLogoImg');
  if (fLogo) fLogo.src = cfg.logo;
  const fCopy = document.getElementById('footerCopyFirm');
  if (fCopy) fCopy.textContent = cfg.firmName;

  // Print Header & Footer Elements
  const pLogo = document.getElementById('printLogoImg');
  if (pLogo) pLogo.src = cfg.logo;
  const pFirm = document.getElementById('printFirmName');
  if (pFirm) pFirm.textContent = cfg.firmName;
  const pTagline = document.getElementById('printFirmTagline');
  if (pTagline) pTagline.textContent = cfg.tagline;
  const pPhone = document.getElementById('printContactPhone');
  if (pPhone) pPhone.innerHTML = `<i class="fas fa-phone-alt"></i> फोन: ${cfg.phone}`;
  const pAddr = document.getElementById('printContactAddress');
  if (pAddr) pAddr.innerHTML = `<i class="fas fa-map-marker-alt"></i> पत्ता: ${cfg.address}`;

  const pfFirm = document.getElementById('printFooterFirmName');
  if (pfFirm) pfFirm.textContent = cfg.firmName;
  const pfPhone = document.getElementById('printFooterPhone');
  if (pfPhone) pfPhone.textContent = cfg.phone;
  const pfAddr = document.getElementById('printFooterAddress');
  if (pfAddr) pfAddr.innerHTML = `<i class="fas fa-map-marker-alt"></i> ${cfg.address}`;
}

function openConsultancyModal() {
  const cfg = getConsultancyConfig();
  const elFirm = document.getElementById('cfgFirmName');
  if (elFirm) elFirm.value = cfg.firmName;
  const elTag = document.getElementById('cfgTagline');
  if (elTag) elTag.value = cfg.tagline;
  const elPhone = document.getElementById('cfgPhone');
  if (elPhone) elPhone.value = cfg.phone;
  const elAddr = document.getElementById('cfgAddress');
  if (elAddr) elAddr.value = cfg.address;
  const elEmail = document.getElementById('cfgEmail');
  if (elEmail) elEmail.value = cfg.email || '';

  const preview = document.getElementById('cfgLogoPreview');
  if (preview) {
    preview.src = cfg.logo;
    preview.removeAttribute('data-uploaded-logo');
  }

  const modal = document.getElementById('consultancyModal');
  if (modal) modal.style.display = 'flex';
}

function closeConsultancyModal() {
  const modal = document.getElementById('consultancyModal');
  if (modal) modal.style.display = 'none';
}

function handleLogoUpload(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    const dataUrl = e.target.result;
    const preview = document.getElementById('cfgLogoPreview');
    if (preview) {
      preview.src = dataUrl;
      preview.setAttribute('data-uploaded-logo', dataUrl);
    }
  };
  reader.readAsDataURL(file);
}

function resetConsultancyLogo() {
  const preview = document.getElementById('cfgLogoPreview');
  if (preview) {
    preview.src = 'vastusaukhyam_logo.png';
    preview.setAttribute('data-uploaded-logo', 'vastusaukhyam_logo.png');
  }
  const fileInput = document.getElementById('cfgLogoInput');
  if (fileInput) fileInput.value = '';
}

function saveConsultancyDetails() {
  const cfg = getConsultancyConfig();
  const elFirm = document.getElementById('cfgFirmName');
  if (elFirm && elFirm.value.trim()) cfg.firmName = elFirm.value.trim();
  const elTag = document.getElementById('cfgTagline');
  if (elTag && elTag.value.trim()) cfg.tagline = elTag.value.trim();
  const elPhone = document.getElementById('cfgPhone');
  if (elPhone && elPhone.value.trim()) cfg.phone = elPhone.value.trim();
  const elAddr = document.getElementById('cfgAddress');
  if (elAddr && elAddr.value.trim()) cfg.address = elAddr.value.trim();
  const elEmail = document.getElementById('cfgEmail');
  if (elEmail) cfg.email = elEmail.value.trim();

  const preview = document.getElementById('cfgLogoPreview');
  if (preview && preview.getAttribute('data-uploaded-logo')) {
    cfg.logo = preview.getAttribute('data-uploaded-logo');
  }

  try {
    localStorage.setItem('vastusaukhyam_cfg', JSON.stringify(cfg));
  } catch (err) {
    console.warn('Could not save to localStorage:', err);
  }

  applyConsultancyConfig();
  closeConsultancyModal();
  alert('वास्तुसौख्यम कन्सल्टन्सीची माहिती व लोगो यशस्वीरीत्या जतन करण्यात आला आहे!');
}



function renderGemAndBraceletDOM(mulank) {
  if (!document.getElementById('gemstoneImg')) return;
  if (typeof KATAKKAR_DATA === 'undefined' || !KATAKKAR_DATA.gemAndBracelet) return;
  const gb = KATAKKAR_DATA.gemAndBracelet[mulank];
  if (!gb) return;

  // 1. Gemstone details
  const gemImg = document.getElementById('gemstoneImg');
  if (gemImg) gemImg.src = gb.gemstone.image;

  const gemName = document.getElementById('gemstoneName');
  if (gemName) gemName.textContent = gb.gemstone.name;

  const gemSub = document.getElementById('gemSub');
  if (gemSub) gemSub.textContent = gb.gemstone.sub_gem;

  const gemMetal = document.getElementById('gemMetal');
  if (gemMetal) gemMetal.textContent = gb.gemstone.metal;

  const gemFinger = document.getElementById('gemFinger');
  if (gemFinger) gemFinger.textContent = gb.gemstone.finger;

  const gemDay = document.getElementById('gemDay');
  if (gemDay) gemDay.textContent = gb.gemstone.day_time;

  const gemMantra = document.getElementById('gemMantra');
  if (gemMantra) gemMantra.textContent = gb.gemstone.mantra;

  const gemBenList = document.getElementById('gemBenefitsList');
  if (gemBenList) {
    gemBenList.innerHTML = gb.gemstone.benefits.map(function(b) {
      return '<li><i class="fas fa-check-circle"></i> <span>' + b + '</span></li>';
    }).join('');
  }

  // 2. Crystal Bracelet details
  const bImg = document.getElementById('braceletImg');
  if (bImg) bImg.src = gb.crystal_bracelet.image;

  const bName = document.getElementById('braceletName');
  if (bName) bName.textContent = gb.crystal_bracelet.name;

  const bCrystals = document.getElementById('braceletCrystals');
  if (bCrystals) bCrystals.textContent = gb.crystal_bracelet.crystals;

  const bChakra = document.getElementById('braceletChakra');
  if (bChakra) bChakra.textContent = gb.crystal_bracelet.chakra;

  const bWearing = document.getElementById('braceletWearing');
  if (bWearing) bWearing.textContent = gb.crystal_bracelet.wearing_guide;

  const bBenList = document.getElementById('braceletBenefitsList');
  if (bBenList) {
    bBenList.innerHTML = gb.crystal_bracelet.benefits.map(function(b) {
      return '<li><i class="fas fa-check-circle"></i> <span>' + b + '</span></li>';
    }).join('');
  }

  // 3. Render individual crystal component beads
  const beadsContainer = document.getElementById('crystalBeadsGrid');
  if (beadsContainer && gb.crystal_bracelet.crystals_list) {
    beadsContainer.innerHTML = gb.crystal_bracelet.crystals_list.map(function(c) {
      return '<div class="crystal-bead-item">' +
               '<img src="' + c.img + '" alt="' + c.name + '" class="crystal-bead-img">' +
               '<div class="crystal-bead-name">' + c.name + '</div>' +
               '<div class="crystal-bead-desc">' + c.desc + '</div>' +
             '</div>';
    }).join('');
  }
}


// ==========================================================================
// पूर्ण स्क्रीन (Fullscreen / Maximize) व्यवस्थापन
// ==========================================================================
function toggleFullScreen() {
  const doc = document;
  const docEl = doc.documentElement;

  const requestFs = docEl.requestFullscreen || docEl.webkitRequestFullscreen || docEl.mozRequestFullScreen || docEl.msRequestFullscreen;
  const cancelFs = doc.exitFullscreen || doc.webkitExitFullscreen || doc.mozCancelFullScreen || doc.msExitFullscreen;

  const isFs = doc.fullscreenElement || doc.webkitFullscreenElement || doc.mozFullScreenElement || doc.msFullscreenElement;

  if (!isFs) {
    if (requestFs) {
      requestFs.call(docEl).catch(function(e) {
        console.log("Fullscreen request:", e);
      });
    }
  } else {
    if (cancelFs) {
      cancelFs.call(doc).catch(function(e) {
        console.log("Fullscreen exit:", e);
      });
    }
  }
}

function updateFullscreenBtnState() {
  const btn = document.getElementById('btnFullScreen');
  if (!btn) return;
  const isFs = document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement || document.msFullscreenElement;
  if (isFs) {
    btn.innerHTML = '<i class="fas fa-compress"></i> सामान्य स्क्रीन';
    btn.classList.add('fullscreen-active');
  } else {
    btn.innerHTML = '<i class="fas fa-expand"></i> पूर्ण स्क्रीन';
    btn.classList.remove('fullscreen-active');
  }
}

['fullscreenchange', 'webkitfullscreenchange', 'mozfullscreenchange', 'MSFullscreenChange'].forEach(function(evt) {
  document.addEventListener(evt, updateFullscreenBtnState);
});

// सॉफ्टवेअर सुरू होताच विंडो ऑटो-मॅक्सिमाईज करण्याचा प्रयत्न
window.addEventListener('DOMContentLoaded', function() {
  try {
    if (window.screen) {
      window.moveTo(0, 0);
      window.resizeTo(screen.availWidth, screen.availHeight);
    }
  } catch (e) {}
});
