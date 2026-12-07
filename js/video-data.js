/* ==========================================================================
   Module 6 Data: 9 Syllabus Modules (M1-M9), Topic Mapper & Curated Library
   ========================================================================== */
(function () {
  const VIDEO_MODULES = [
    { code: 'M1', name: '1. Foundations & Common Logs (lg)' },
    { code: 'M2', name: '2. Laws of Logarithms' },
    { code: 'M3', name: '3. Change of Base Mastery' },
    { code: 'M4', name: '4. Natural Logarithms (ln & e)' },
    { code: 'M5', name: '5. Functions, Inverses & Graphs' },
    { code: 'M6', name: '6. Log & Exponential Equations' },
    { code: 'M7', name: '7. Real-World Word Problems' },
    { code: 'M8', name: '8. Add Math: Calculus with ln(x)' },
    { code: 'M9', name: '9. Past Papers, HOTS & Exam Tips' }
  ];

  // Maps raw Topic Focus strings (from the 200-video CSV or custom files) into M1-M9
  function mapTopicToModule(topicFocus = '', title = '') {
    const t = `${topicFocus} ${title}`.toLowerCase();
    if (/calculus|differentiat|integrat|gradient of ln|d\/dx/.test(t)) return 'M8';
    if (/past paper|exam|calculator tip|hots|challenging|revision|masterclass|full chapter|paper 1|paper 2|0606\/|4037\//.test(t) && /past|exam|hots|challenging|paper|calculator|masterclass/.test(topicFocus.toLowerCase())) {
      return 'M9';
    }
    if (/change of base|reciprocal base/.test(t)) return 'M3';
    if (/natural log|\bln\b|euler|base e/.test(t)) return 'M4';
    if (/graph|function|inverse|asymptote|sketch/.test(t)) return 'M5';
    if (/application|word problem|compound|decay|half-life|richter|ph\b|growth/.test(t)) return 'M7';
    if (/equation|simultaneous|hidden quadratic|solve/.test(t)) return 'M6';
    if (/law|product|quotient|power|simplif|expand|express in terms of/.test(t)) return 'M2';
    if (/past paper|exam|hots|challenging|practice question/.test(t)) return 'M9';
    return 'M1';
  }

  function ytSearchUrl(query) {
    return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
  }

  // Curated 54-lesson starter catalog covering all 9 modules & exam boards
  // Every link opens a reliable YouTube search query; importing the user's 200-video CSV replaces these with exact watch URLs.
  const RAW_STARTER = [
    // M1: Foundations & Common Logs (lg)
    ['Introduction to Logarithms — Power to Log Conversion', 'O Level Math Concepts', '11:20', 'Class 9 / General O Level Math', 'Introduction & Basics', 'concept'],
    ['Logarithms Made Easy for Class 9 & O Level Beginners', 'Math Antics / O Level', '14:05', 'Class 9 / General O Level Math', 'Introduction & Basics', 'concept'],
    ['Evaluating Logarithms with Negative & Fractional Powers', 'IGCSE Add Math Guide', '12:40', 'O Level / IGCSE Add Math (4037/0606)', 'Concepts & Basics', 'concept'],
    ['Common Logarithms (Base 10 / lg) Complete Walkthrough', 'O Level Add Math Tutor', '10:35', 'O Level Add Math (4037)', 'Common Logarithms', 'concept'],
    ['Domain & Base Restrictions: Why b > 0, b ≠ 1, and y > 0', 'Cambridge Add Math', '09:15', 'IGCSE Add Math (0606)', 'Concepts & Basics', 'concept'],
    ['Indices and Logarithms Full Chapter Foundation Review', 'Singapore A-Math Hub', '26:10', 'Singapore O Level A-Math (4049)', 'Concepts & Revision', 'concept'],

    // M2: Laws of Logarithms
    ['The Three Laws of Logarithms (Product, Quotient, Power) Proved', 'O Level / IGCSE Add Math', '15:30', 'O Level / IGCSE Add Math (4037/0606)', 'Laws of Logarithms', 'concept'],
    ['Combining Multiple Logarithms into a Single Log Term', 'IGCSE Add Math 0606', '13:45', 'IGCSE Add Math (0606)', 'Laws of Logarithms', 'concept'],
    ['Expanding Complex Logarithmic Expressions Step-by-Step', 'Class 9 Math Studio', '11:50', 'Class 9 / General O Level Math', 'Laws of Logarithms', 'concept'],
    ['Expressing Logs in Terms of p and q (Classic Exam Drill)', 'O Level Add Math 4037', '16:20', 'O Level Add Math (4037)', 'Laws of Logarithms', 'concept'],
    ['Avoiding the 5 Most Common Illegal Log Moves in Exams', 'SPM & O Level Add Math', '12:10', 'SPM Add Math', 'Laws of Logarithms', 'concept'],
    ['Simplifying Surds & Fractions Inside Logarithms', 'Singapore A-Math 4049', '14:15', 'Singapore O Level A-Math (4049)', 'Laws of Logarithms', 'concept'],

    // M3: Change of Base Mastery
    ['Change of Base Formula Derived & Applied to Exam Questions', 'O Level / IGCSE Add Math', '13:00', 'O Level / IGCSE Add Math (4037/0606)', 'Change of Base', 'concept'],
    ['Reciprocal Swap Identity: log_a(b) = 1 / log_b(a) Tricks', 'IGCSE Add Math 0606', '11:25', 'IGCSE Add Math (0606)', 'Change of Base', 'concept'],
    ['Multiplying Chains of Logs with Different Bases', 'O Level Add Math 4037', '10:50', 'O Level Add Math (4037)', 'Change of Base', 'concept'],
    ['Converting Between Base 2, Base 4, Base 8 and Base 16', 'SPM Add Math Mastery', '14:30', 'SPM Add Math', 'Change of Base', 'concept'],
    ['Solving Mixed-Base Equations Using Change of Base', 'Singapore A-Math 4049', '16:05', 'Singapore O Level A-Math (4049)', 'Change of Base', 'concept'],

    // M4: Natural Logarithms (ln & e)
    ['What Is Euler’s Number e and Natural Logarithm ln(x)?', 'General O Level / Add Math', '12:55', 'Class 9 / General O Level Math', 'Natural Logarithms (ln)', 'concept'],
    ['Inverse Cancellation Rules: ln(e^x) = x and e^(ln x) = x', 'O Level / IGCSE Add Math', '10:40', 'O Level / IGCSE Add Math (4037/0606)', 'Natural Logarithms (ln)', 'concept'],
    ['Solving Exponential Equations with Base e Using ln', 'IGCSE Add Math 0606', '15:10', 'IGCSE Add Math (0606)', 'Natural Logarithms (ln)', 'concept'],
    ['Hidden Quadratics in e^(2x) and Why e^x > 0 Rejects Roots', 'O Level Add Math 4037', '14:25', 'O Level Add Math (4037)', 'Natural Logarithms (ln)', 'concept'],
    ['Simplifying e^(k ln x) Expressions Without a Calculator', 'Singapore A-Math 4049', '09:50', 'Singapore O Level A-Math (4049)', 'Natural Logarithms (ln)', 'concept'],

    // M5: Functions, Inverses & Graphs
    ['Sketching y = a^x and y = log_a(x) — Intercepts & Asymptotes', 'O Level / IGCSE Add Math', '17:15', 'O Level / IGCSE Add Math (4037/0606)', 'Logarithmic Graphs', 'concept'],
    ['Finding Inverse Functions of Exponential & Logarithmic Maps', 'IGCSE Add Math 0606', '14:50', 'IGCSE Add Math (0606)', 'Logarithmic Functions', 'concept'],
    ['Transformations of y = ln(ax + b) + c and Vertical Asymptotes', 'Singapore A-Math 4049', '16:40', 'Singapore O Level A-Math (4049)', 'Logarithmic Graphs', 'concept'],
    ['Domain and Range of Composite Log & Exponential Functions', 'O Level Add Math 4037', '15:20', 'O Level Add Math (4037)', 'Logarithmic Functions', 'concept'],
    ['Linear Law: Turning y = ab^x and y = ax^n into Straight Lines', 'O Level / IGCSE Add Math', '19:30', 'O Level / IGCSE Add Math (4037/0606)', 'Logarithmic Graphs', 'concept'],

    // M6: Logarithmic & Exponential Equations
    ['Solving Product & Quotient Log Equations with Domain Checks', 'O Level / IGCSE Add Math', '16:10', 'O Level / IGCSE Add Math (4037/0606)', 'Logarithmic Equations', 'concept'],
    ['Exponential Equations with Unmatched Bases (e.g. 3^(2x-1) = 5^(x+1))', 'IGCSE Add Math 0606', '13:35', 'IGCSE Add Math (0606)', 'Logarithmic Equations', 'concept'],
    ['Hidden Quadratics in 2^(2x) and 3^(2x) — Substitution Method', 'O Level Add Math 4037', '15:45', 'O Level Add Math (4037)', 'Logarithmic Equations', 'concept'],
    ['Equations Containing log_2(x) + k log_x(2) = c', 'SPM Add Math', '14:20', 'SPM Add Math', 'Logarithmic Equations', 'concept'],
    ['Simultaneous Logarithmic & Exponential Equations Walkthrough', 'O Level / IGCSE Add Math', '18:05', 'O Level / IGCSE Add Math (4037/0606)', 'Logarithmic Equations', 'concept'],
    ['Solving Equations Involving (lg x)^2 vs lg(x^2)', 'Class 9 / General O Level Math', '12:00', 'Class 9 / General O Level Math', 'Logarithmic Equations', 'concept'],
    ['Inequalities with Exponential Growth: Flipping Sign When Dividing by ln(0.8)', 'Singapore A-Math 4049', '13:50', 'Singapore O Level A-Math (4049)', 'Logarithmic Equations', 'concept'],

    // M7: Real-World Applications & Word Problems
    ['Compound Interest & Population Growth Word Problems with Logs', 'Class 9 / General O Level Math', '15:15', 'Class 9 / General O Level Math', 'Applications & Word Problems', 'concept'],
    ['Radioactive Half-Life & Exponential Decay Exam Questions', 'O Level / IGCSE Add Math', '16:30', 'O Level / IGCSE Add Math (4037/0606)', 'Applications & Equations', 'concept'],
    ['Richter Earthquake Magnitude & Chemistry pH Log Scales Explained', 'General O Level / High School Math', '12:45', 'Class 9 / General O Level Math', 'Applications & Word Problems', 'concept'],
    ['Newton’s Law of Cooling & Continuous Decay Models (A = A0 e^-kt)', 'Singapore A-Math 4049', '17:20', 'Singapore O Level A-Math (4049)', 'Applications & Word Problems', 'concept'],

    // M8: Add Math Extension: Calculus with ln(x)
    ['Differentiating ln(ax + b) and ln(f(x)) Using Chain & Log Laws', 'O Level / IGCSE Add Math', '16:50', 'O Level / IGCSE Add Math (4037/0606)', 'Calculus with Logs', 'concept'],
    ['Integrating 1/(ax + b) to Get (1/a) ln|ax + b| + c (Definite & Indefinite)', 'IGCSE Add Math 0606', '18:10', 'IGCSE Add Math (0606)', 'Calculus with Logs', 'concept'],
    ['Simplifying ln Derivatives First Using Product/Quotient Log Laws', 'O Level Add Math 4037', '14:00', 'O Level Add Math (4037)', 'Calculus with Logs', 'concept'],
    ['Equations of Tangents & Normals to y = ln(ax + b) Curves', 'Singapore A-Math 4049', '15:35', 'Singapore O Level A-Math (4049)', 'Calculus with Logs', 'concept'],

    // M9: Past Papers, HOTS & Exam Techniques
    ['Cambridge 4037 / 0606 Past Paper Marathon — Logarithms & Indices', 'Cambridge Add Math Past Papers', '34:20', 'O Level / IGCSE Add Math (4037/0606)', 'Past Papers', 'past-paper'],
    ['IGCSE Add Math 0606 Paper 1 & 2 Log Equations Solved Live', 'IGCSE 0606 Past Papers', '28:45', 'IGCSE Add Math (0606)', 'Past Papers', 'past-paper'],
    ['O Level Add Math 4037 Full Chapter Revision + Past Questions', 'O Level 4037 Mastery', '42:10', 'O Level Add Math (4037)', 'Full Chapter Masterclass', 'past-paper'],
    ['Singapore O Level A-Math 4049 Logarithms Past Paper Drill', 'SG A-Math 4049', '25:30', 'Singapore O Level A-Math (4049)', 'Past Papers', 'past-paper'],
    ['SPM Add Math Indices & Logarithms KBAT / HOTS Questions', 'SPM Add Math Clinic', '22:15', 'SPM Add Math', 'Challenging Questions', 'past-paper'],
    ['ZIMSEC & General O Level Logarithms Past Paper Solutions', 'ZIMSEC O Level Math', '19:40', 'ZIMSEC O Level Math', 'Past Papers', 'past-paper'],
    ['Scientific Calculator Mastery for Logs (Casio fx-991EX / CW / 82MS)', 'Exam & Calculator Tips', '08:50', 'Class 9 / General O Level Math', 'Exam & Calculator Tips', 'concept'],
    ['Top 10 Hardest O Level Logarithm Exam Questions (Step-by-Step)', 'O Level / IGCSE Add Math', '31:05', 'O Level / IGCSE Add Math (4037/0606)', 'Challenging Questions', 'past-paper'],
    ['Linear Law + Logarithms Past Paper Questions (0606 / 4037)', 'IGCSE 0606 Past Papers', '24:50', 'IGCSE Add Math (0606)', 'Past Papers', 'past-paper'],
    ['Simultaneous Log Equations Past Paper Compilation (4037)', 'O Level 4037 Mastery', '21:15', 'O Level Add Math (4037)', 'Past Papers', 'past-paper'],
    ['Calculus with ln(x) & e^x Past Paper Solutions (0606/4037)', 'Cambridge Add Math Past Papers', '27:30', 'O Level / IGCSE Add Math (4037/0606)', 'Past Papers', 'past-paper'],
    ['Complete Class 9 & O Level Logarithms One-Shot Exam Revision', 'O Level Math Masterclass', '48:00', 'Class 9 / General O Level Math', 'Full Chapter Masterclass', 'past-paper']
  ];

  const STARTER_VIDEOS = RAW_STARTER.map((row, idx) => {
    const [title, channel, duration, board, topic, kind] = row;
    return {
      id: `starter_${idx + 1}`,
      num: idx + 1,
      title,
      channel,
      duration,
      board,
      topic,
      type: kind,
      module: mapTopicToModule(topic, title),
      url: ytSearchUrl(`${title} ${board}`)
    };
  });

  window.LogLabVideoData = {
    VIDEO_MODULES,
    STARTER_VIDEOS,
    mapTopicToModule
  };
})();
