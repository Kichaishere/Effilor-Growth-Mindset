import React, { useState, useEffect } from 'react';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Download, ArrowRight, CheckCircle2, ExternalLink, FileText } from 'lucide-react';
import { jsPDF } from 'jspdf';
import emailjs from '@emailjs/browser';

// ── EmailJS config (same service as STA / LCI) ─────────────────────────────
const EMAILJS_PUBLIC_KEY  = 'OK4o_i29xl3-iy5Pj';
const EMAILJS_SERVICE_ID  = 'service_ljbt169';
const EMAILJS_TEMPLATE_KRISHNA      = 'template_2zatemi';   // Notification → Krishna
const EMAILJS_TEMPLATE_RESPONDENT   = 'template_nbjim2v';   // Confirmation → respondent

// Logo in public folder
const LOGO_URL = '/effilor-logo.jpg';

// ── Scoring constants (derived, not hardcoded) ─────────────────────────────
// 16 questions × 4 options max = 64 total max
// 4 pillars × 4 questions × 4 max = 16 per pillar
const QUESTIONS_PER_PILLAR = 4;
const MAX_OPTION_VALUE     = 4;
const PILLAR_MAX           = QUESTIONS_PER_PILLAR * MAX_OPTION_VALUE; // 16

const App = () => {
  const [currentScreen, setCurrentScreen]   = useState('welcome');
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers]               = useState({});
  const [userData, setUserData]             = useState({ name: '', email: '', company: '', designation: '', phone: '' });
  const [isSending, setIsSending]           = useState(false);

  // Initialise EmailJS once on mount
  useEffect(() => {
    emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
  }, []);

  // ── Questions ──────────────────────────────────────────────────────────────
  const questions = [
    // Pillar 1: Beliefs About Potential
    {
      id: 1,
      pillar: 'Beliefs About Potential',
      text: "Our organization's view on employee capabilities is:",
      options: [
        { value: 1, label: "People have natural strengths that should be leveraged in their current roles" },
        { value: 2, label: "Core competencies are mostly fixed, but can be enhanced with targeted training" },
        { value: 3, label: "Capabilities can be significantly developed with the right opportunities and support" },
        { value: 4, label: "Almost any capability can be built if people are willing to invest effort and time" }
      ]
    },
    {
      id: 2,
      pillar: 'Beliefs About Potential',
      text: "Our organization believes that exceptional performance comes from:",
      options: [
        { value: 1, label: "Hiring people with the right natural talents and aptitudes" },
        { value: 2, label: "A combination of innate talent and learned skills (60/40 split)" },
        { value: 3, label: "Primarily from developed skills, discipline, and deliberate practice" },
        { value: 4, label: "Continuous learning and growth mindset regardless of starting point" }
      ]
    },
    {
      id: 3,
      pillar: 'Beliefs About Potential',
      text: "When we identify capability gaps in our teams, our approach is:",
      options: [
        { value: 1, label: "Reorganize or hire to bring in people who already have those capabilities" },
        { value: 2, label: "Provide training but maintain realistic expectations about improvement" },
        { value: 3, label: "Invest in development programs believing significant growth is possible" },
        { value: 4, label: "View gaps as exciting development opportunities with high confidence in transformation" }
      ]
    },
    {
      id: 4,
      pillar: 'Beliefs About Potential',
      text: "Our leadership communicates that employee potential is:",
      options: [
        { value: 1, label: "Largely determined by their background, education, and early career experiences" },
        { value: 2, label: "Somewhat flexible within the boundaries of their core strengths" },
        { value: 3, label: "Expandable through dedicated effort and the right support systems" },
        { value: 4, label: "Nearly unlimited when combined with commitment, coaching, and practice" }
      ]
    },
    // Pillar 2: Valuing Effort
    {
      id: 5,
      pillar: 'Valuing Effort',
      text: "When recognizing employee achievements, we emphasize:",
      options: [
        { value: 1, label: "Outcomes and results achieved" },
        { value: 2, label: "Skills and competencies demonstrated" },
        { value: 3, label: "Both results and the effort invested" },
        { value: 4, label: "Effort, learning, improvement, and perseverance above results" }
      ]
    },
    {
      id: 6,
      pillar: 'Valuing Effort',
      text: "In our organization, employees who consistently put in extra effort but don't immediately succeed:",
      options: [
        { value: 1, label: "Are viewed as less capable than naturally talented high performers" },
        { value: 2, label: "Are appreciated but may not advance as quickly as those with better results" },
        { value: 3, label: "Are recognized for their commitment and given continued opportunities" },
        { value: 4, label: "Are celebrated as role models and given high-visibility growth opportunities" }
      ]
    },
    {
      id: 7,
      pillar: 'Valuing Effort',
      text: "When setting goals and targets, we:",
      options: [
        { value: 1, label: "Set achievable targets within current team capabilities to ensure success" },
        { value: 2, label: "Set moderately challenging targets that require solid effort" },
        { value: 3, label: "Set ambitious targets that require substantial effort and new approaches" },
        { value: 4, label: "Set breakthrough goals that demand extraordinary effort and innovative thinking" }
      ]
    },
    {
      id: 8,
      pillar: 'Valuing Effort',
      text: "Our approach to persistence and 'trying hard' is:",
      options: [
        { value: 1, label: "Work smart, not hard - efficiency matters more than effort" },
        { value: 2, label: "Effort is valued but shouldn't come at the cost of work-life balance" },
        { value: 3, label: "We encourage sustained effort and view persistence as a key success factor" },
        { value: 4, label: "We celebrate grit and determination as core cultural values, even through setbacks" }
      ]
    },
    // Pillar 3: Thriving on Challenges
    {
      id: 9,
      pillar: 'Thriving on Challenges',
      text: "When filling challenging roles, we:",
      options: [
        { value: 1, label: "Only consider candidates who already possess 90%+ of required skills" },
        { value: 2, label: "Prefer proven talent with a strong track record in similar roles" },
        { value: 3, label: "Consider high-potential candidates who have 70-80% of required skills" },
        { value: 4, label: "Actively place talented individuals in stretch roles to accelerate their growth" }
      ]
    },
    {
      id: 10,
      pillar: 'Thriving on Challenges',
      text: "In our organization, the relationship between efficiency and innovation is:",
      options: [
        { value: 1, label: "Efficiency and productivity always take priority over experimentation" },
        { value: 2, label: "Innovation is encouraged, but not at the cost of current performance" },
        { value: 3, label: "We balance both, with dedicated time/resources for new ideas" },
        { value: 4, label: "We actively encourage experimentation even if it temporarily impacts efficiency" }
      ]
    },
    {
      id: 11,
      pillar: 'Thriving on Challenges',
      text: "Our approach to encouraging new ideas and experiments:",
      options: [
        { value: 1, label: "We support ideas only when success probability is high (>70%)" },
        { value: 2, label: "We're open to pilots if business cases show reasonable ROI potential" },
        { value: 3, label: "We encourage calculated experiments even with moderate uncertainty" },
        { value: 4, label: "We actively create safe spaces for bold experiments, expecting some failures" }
      ]
    },
    {
      id: 12,
      pillar: 'Thriving on Challenges',
      text: "When assigning important projects, we:",
      options: [
        { value: 1, label: "Choose proven performers to minimize risk" },
        { value: 2, label: "Prefer experienced people but consider risks carefully" },
        { value: 3, label: "Balance project success with opportunities for high-potential team members" },
        { value: 4, label: "View stretch assignments as essential for development, even with higher risk" }
      ]
    },
    // Pillar 4: Learning from Failures
    {
      id: 13,
      pillar: 'Learning from Failures',
      text: "When projects or initiatives don't succeed as planned, we typically:",
      options: [
        { value: 1, label: "Look for external factors and circumstances that caused the failure" },
        { value: 2, label: "Acknowledge both external factors and internal missteps" },
        { value: 3, label: "Focus primarily on what we could have done differently" },
        { value: 4, label: "Conduct deep retrospectives focused entirely on learning and growth" }
      ]
    },
    {
      id: 14,
      pillar: 'Learning from Failures',
      text: "Our organization's approach to failures and setbacks:",
      options: [
        { value: 1, label: "Failures are rarely discussed openly to avoid demotivating teams" },
        { value: 2, label: "Failures are acknowledged privately within teams" },
        { value: 3, label: "We discuss failures openly to extract lessons learned" },
        { value: 4, label: "We actively celebrate intelligent failures as vital learning moments" }
      ]
    },
    {
      id: 15,
      pillar: 'Learning from Failures',
      text: "Our culture around critical/developmental feedback:",
      options: [
        { value: 1, label: "We prefer positive reinforcement; critical feedback is rare" },
        { value: 2, label: "Critical feedback is given privately and carefully to avoid discouragement" },
        { value: 3, label: "We encourage balanced feedback including constructive criticism" },
        { value: 4, label: "We actively seek and normalize critical feedback as essential for growth" }
      ]
    },
    {
      id: 16,
      pillar: 'Learning from Failures',
      text: "In our organization, when someone takes a calculated risk and fails:",
      options: [
        { value: 1, label: "There are consequences; failure affects their reputation and future opportunities" },
        { value: 2, label: "It's noted but won't significantly impact their career if it's rare" },
        { value: 3, label: "It's accepted as part of growth if they demonstrate learning from it" },
        { value: 4, label: "They're respected for trying; intelligent failures enhance their credibility" }
      ]
    }
  ];

  // Derived totals — never hardcoded
  const TOTAL_MAX = questions.length * MAX_OPTION_VALUE; // 64

  // ── Scoring ────────────────────────────────────────────────────────────────
  const calculateResults = () => {
    const pillarScores = {
      'Beliefs About Potential': 0,
      'Valuing Effort': 0,
      'Thriving on Challenges': 0,
      'Learning from Failures': 0
    };

    questions.forEach((question, index) => {
      const answer = answers[index] || 1;
      pillarScores[question.pillar] += answer;
    });

    const totalScore     = Object.values(pillarScores).reduce((a, b) => a + b, 0);
    const maxScore       = TOTAL_MAX;
    const percentageScore = Math.round((totalScore / maxScore) * 100);

    return { pillarScores, totalScore, maxScore, percentageScore, level: getLevel(percentageScore) };
  };

  const getLevel = (pct) => {
    if (pct >= 80) return { name: 'Growth Champion',        color: 'bg-green-500',  textColor: 'text-green-700'  };
    if (pct >= 65) return { name: 'Growth-Oriented',        color: 'bg-blue-500',   textColor: 'text-blue-700'   };
    if (pct >= 50) return { name: 'Mixed Mindset',          color: 'bg-yellow-500', textColor: 'text-yellow-700' };
    if (pct >= 35) return { name: 'Predominantly Fixed',    color: 'bg-orange-500', textColor: 'text-orange-700' };
    return           { name: 'Fixed Dominant',              color: 'bg-red-500',    textColor: 'text-red-700'    };
  };

  const getPillarLevel = (score) => {
    if (score >= 14) return { name: 'Strong',      color: 'bg-green-100 text-green-800'  };
    if (score >= 11) return { name: 'Developing',  color: 'bg-blue-100 text-blue-800'    };
    if (score >= 8)  return { name: 'Emerging',    color: 'bg-yellow-100 text-yellow-800'};
    return                  { name: 'Needs Focus', color: 'bg-red-100 text-red-800'      };
  };

  // ── Helpers ────────────────────────────────────────────────────────────────
  const handleAnswer = (value) => {
    setAnswers({ ...answers, [currentQuestion]: value });
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      setCurrentScreen('results');
    }
  };

  const results = (currentScreen === 'results' || currentScreen === 'email' || currentScreen === 'thankyou')
    ? calculateResults()
    : null;

  const getTopStrength = () => {
    if (!results) return null;
    return Object.entries(results.pillarScores).reduce((max, curr) => curr[1] > max[1] ? curr : max);
  };

  const getPriorityArea = () => {
    if (!results) return null;
    return Object.entries(results.pillarScores).reduce((min, curr) => curr[1] < min[1] ? curr : min);
  };

  // ── PDF generator (branded, STA-style) ────────────────────────────────────
  const generatePDF = () => {
    const r         = calculateResults();
    const topS      = Object.entries(r.pillarScores).reduce((max, curr) => curr[1] > max[1] ? curr : max);
    const priA      = Object.entries(r.pillarScores).reduce((min, curr) => curr[1] < min[1] ? curr : min);
    const doc       = new jsPDF();
    const NAVY      = [45, 45, 143];
    const PURPLE    = [107, 61, 122];
    const pageW     = doc.internal.pageSize.getWidth();

    // ── Header band ──
    doc.setFillColor(255, 255, 255);
    doc.rect(0, 0, pageW, 36, 'F');

    // Logo (loaded from public URL — jsPDF needs a loaded Image element)
    // We embed as a reference URL; if it fails, we gracefully skip
    try {
      const img = new Image();
      img.src = LOGO_URL;
      doc.addImage(img, 'JPEG', pageW - 54, 4, 40, 14);
    } catch (_) { /* logo optional */ }

    // www.effilor.com under logo
    doc.setTextColor(...PURPLE);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text('www.effilor.com', pageW - 14, 33, { align: 'right' });

    // Divider
    doc.setDrawColor(...NAVY);
    doc.setLineWidth(0.8);
    doc.line(14, 37, pageW - 14, 37);

    // Assessment title
    doc.setTextColor(...NAVY);
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text('Growth Mindset Assessment', 14, 14);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(120, 120, 120);
    doc.text('Effilor Consulting Services', 14, 22);

    // Date
    doc.setTextColor(120, 120, 120);
    doc.setFontSize(9);
    doc.text('Generated: ' + new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), 14, 44);

    // ── Overall score box ──
    doc.setFillColor(245, 240, 250);
    doc.roundedRect(14, 50, pageW - 28, 38, 3, 3, 'F');
    doc.setTextColor(...PURPLE);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('OVERALL SCORE', 20, 62);
    doc.setFontSize(32);
    doc.text(String(r.totalScore), 20, 78);
    doc.setFontSize(14);
    doc.setTextColor(100, 100, 100);
    doc.text('/ ' + r.maxScore, 20 + (String(r.totalScore).length * 8) + 2, 78);
    doc.setFontSize(11);
    doc.setTextColor(...PURPLE);
    doc.setFont('helvetica', 'bold');
    doc.text(r.level.name, pageW - 20, 66, { align: 'right' });
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 100, 100);
    doc.text(r.percentageScore + '% overall', pageW - 20, 76, { align: 'right' });

    // ── Pillar scores ──
    let y = 100;
    doc.setTextColor(...NAVY);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Pillar Scores', 14, y);
    y += 6;
    doc.setDrawColor(...NAVY);
    doc.setLineWidth(0.4);
    doc.line(14, y, pageW - 14, y);
    y += 8;

    Object.entries(r.pillarScores).forEach(([pillar, score]) => {
      const pct   = Math.round((score / PILLAR_MAX) * 100);
      const level = getPillarLevel(score);
      doc.setTextColor(...NAVY);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.text(pillar, 14, y);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(80, 80, 80);
      doc.text(score + ' / ' + PILLAR_MAX + '  (' + pct + '%)  —  ' + level.name, 90, y);

      // Mini progress bar
      const barX = 14, barY = y + 2, barW = pageW - 28, barH = 3;
      doc.setFillColor(230, 230, 230);
      doc.rect(barX, barY, barW, barH, 'F');
      doc.setFillColor(...PURPLE);
      doc.rect(barX, barY, (score / PILLAR_MAX) * barW, barH, 'F');
      y += 14;
    });

    // ── Key insights ──
    y += 4;
    doc.setTextColor(...NAVY);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Key Insights', 14, y);
    y += 6;
    doc.line(14, y, pageW - 14, y);
    y += 8;

    // Top strength
    doc.setFillColor(240, 253, 244);
    doc.roundedRect(14, y, (pageW - 32) / 2, 26, 2, 2, 'F');
    doc.setTextColor(22, 101, 52);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('Top Strength', 18, y + 7);
    doc.setFont('helvetica', 'normal');
    doc.text(topS[0], 18, y + 14);
    doc.text(topS[1] + '/' + PILLAR_MAX + ' (' + Math.round((topS[1] / PILLAR_MAX) * 100) + '%)', 18, y + 21);

    // Priority area
    const col2X = 14 + (pageW - 32) / 2 + 4;
    doc.setFillColor(255, 247, 237);
    doc.roundedRect(col2X, y, (pageW - 32) / 2, 26, 2, 2, 'F');
    doc.setTextColor(154, 52, 18);
    doc.setFont('helvetica', 'bold');
    doc.text('Priority Area', col2X + 4, y + 7);
    doc.setFont('helvetica', 'normal');
    doc.text(priA[0], col2X + 4, y + 14);
    doc.text(priA[1] + '/' + PILLAR_MAX + ' (' + Math.round((priA[1] / PILLAR_MAX) * 100) + '%)', col2X + 4, y + 21);
    y += 34;

    // ── Footer ──
    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.3);
    doc.line(14, 282, pageW - 14, 282);
    doc.setTextColor(150, 150, 150);
    doc.setFontSize(7);
    doc.text('© Effilor Consulting Services  |  www.effilor.com  |  This is a summary report. A full report will be shared by Effilor.', pageW / 2, 287, { align: 'center' });

    doc.save('Growth-Mindset-Summary-' + (userData.name ? userData.name.replace(/\s+/g, '-') : 'Report') + '.pdf');
  };

  // ── Email submit — fires EmailJS, no PDF ──────────────────────────────────
  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setIsSending(true);

    const r = calculateResults();

    // Build pillar scores text
    const pillarScoresText = Object.entries(r.pillarScores)
      .map(([pillar, score]) => {
        const pct   = Math.round((score / PILLAR_MAX) * 100);
        const level = getPillarLevel(score);
        return '  ' + pillar + ': ' + score + '/' + PILLAR_MAX + ' (' + pct + '%) — ' + level.name;
      })
      .join('\n');

    // Build answer breakdown
    const optionLabels = ['', 'Fixed (1)', 'Mostly Fixed (2)', 'Mostly Growth (3)', 'Growth (4)'];
    const answerBreakdown = questions
      .map((q, idx) => {
        const val   = answers[idx] || 1;
        const label = optionLabels[val] || String(val);
        return '  Q' + (idx + 1) + ' (' + q.pillar + '): ' + label + ' (' + val + ')';
      })
      .join('\n');

    const templateParams = {
      from_name:        userData.name,
      from_email:       userData.email,
      company:          userData.company,
      role:             userData.designation,
      phone:            userData.phone || 'Not provided',
      submitted_at:     new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) + ' IST',
      total_score:      r.totalScore,
      max_score:        r.maxScore,
      level:            r.level.name,
      pillar_scores:    pillarScoresText,
      answer_breakdown: answerBreakdown,
      assessment_name:  'Growth Mindset Assessment',
      assessment_abbr:  'GMA',
    };

    try {
      // Email 1 — Notification to Krishna
      await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_KRISHNA, templateParams);
      // Email 2 — Confirmation to respondent
      await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_RESPONDENT, templateParams);

      setCurrentScreen('thankyou');
    } catch (error) {
      console.error('EmailJS error:', error);
      alert('There was an issue submitting your details. Please try again.');
    } finally {
      setIsSending(false);
    }
  };

  // ── Chart data ─────────────────────────────────────────────────────────────
  const radarData = results ? [
    { pillar: 'Beliefs',    score: Math.round((results.pillarScores['Beliefs About Potential']  / PILLAR_MAX) * 100) },
    { pillar: 'Effort',     score: Math.round((results.pillarScores['Valuing Effort']            / PILLAR_MAX) * 100) },
    { pillar: 'Challenges', score: Math.round((results.pillarScores['Thriving on Challenges']    / PILLAR_MAX) * 100) },
    { pillar: 'Failures',   score: Math.round((results.pillarScores['Learning from Failures']    / PILLAR_MAX) * 100) },
  ] : [];

  const barData = results ? [
    { name: 'Beliefs About Potential', score: results.pillarScores['Beliefs About Potential'],  max: PILLAR_MAX },
    { name: 'Valuing Effort',          score: results.pillarScores['Valuing Effort'],            max: PILLAR_MAX },
    { name: 'Thriving on Challenges',  score: results.pillarScores['Thriving on Challenges'],    max: PILLAR_MAX },
    { name: 'Learning from Failures',  score: results.pillarScores['Learning from Failures'],    max: PILLAR_MAX },
  ] : [];

  // ── Sub-components ─────────────────────────────────────────────────────────
  const Logo = ({ size = 'large' }) => (
    <img
      src={LOGO_URL}
      alt="Effilor Consulting Services"
      style={{ width: size === 'large' ? '300px' : '120px', height: 'auto' }}
      className="object-contain"
    />
  );

  const Header = () => (
    <div className="w-full flex justify-center py-4">
      <Logo size="small" />
    </div>
  );

  // ══════════════════════════════════════════════════════════════════════════
  // WELCOME SCREEN
  // ══════════════════════════════════════════════════════════════════════════
  if (currentScreen === 'welcome') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
        <div className="max-w-4xl mx-auto px-4 py-12">
          <div className="text-center mb-8">
            <div className="flex justify-center mb-6">
              <Logo size="large" />
            </div>
            <p style={{ color: '#6B3D7A' }} className="text-lg">
              <span className="font-bold">Eff</span>ective{' '}
              <span className="font-bold">I</span>ndividuals{' '}
              <span className="font-bold">L</span>eaders &{' '}
              <span className="font-bold">Or</span>ganisations
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 mb-8">
            <h1 className="text-4xl font-bold mb-4 text-center" style={{ color: '#3D3D7A' }}>
              Growth Mindset Assessment
            </h1>
            <p className="text-xl text-gray-600 text-center mb-8">
              Discover how your organisation embraces growth across 4 key dimensions
            </p>

            <div className="grid md:grid-cols-2 gap-6 mb-8">
              {[
                { icon: '🧠', title: 'Beliefs About Potential',   desc: 'How your org views capability development' },
                { icon: '💪', title: 'Valuing Effort',            desc: 'How effort and persistence are recognised' },
                { icon: '🎯', title: 'Thriving on Challenges',    desc: 'Your appetite for stretch and risk' },
                { icon: '📚', title: 'Learning from Failures',    desc: 'How setbacks are treated as learning fuel' },
              ].map(({ icon, title, desc }) => (
                <div key={title} className="flex items-start p-4 bg-purple-50 rounded-xl">
                  <span className="text-2xl mr-3">{icon}</span>
                  <div>
                    <h3 className="font-bold text-gray-900">{title}</h3>
                    <p className="text-sm text-gray-600">{desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-8">
              <p className="text-blue-900 text-sm">
                ✨ <strong>You'll see your complete results immediately — no email required.</strong> We'll only ask for your contact details if you want the full report.
              </p>
            </div>

            <div className="text-center text-gray-500 text-sm mb-6">
              16 questions · ~5 minutes · Answer from your organisation's perspective
            </div>

            <button
              onClick={() => setCurrentScreen('questions')}
              className="w-full py-4 px-8 text-xl font-bold text-white rounded-xl hover:opacity-90 transition-opacity flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #2D2D8F, #6B3D7A)' }}
            >
              Start Assessment <ArrowRight className="ml-2" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════════════════
  // QUESTIONS SCREEN
  // ══════════════════════════════════════════════════════════════════════════
  if (currentScreen === 'questions') {
    const question = questions[currentQuestion];
    const progress = ((currentQuestion) / questions.length) * 100;

    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
        <Header />
        <div className="max-w-3xl mx-auto px-4 py-8 pt-24">
          {/* Progress */}
          <div className="mb-8">
            <div className="flex justify-between text-sm text-gray-500 mb-2">
              <span>Question {currentQuestion + 1} of {questions.length}</span>
              <span>{Math.round(progress)}% complete</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%`, background: 'linear-gradient(135deg, #2D2D8F, #6B3D7A)' }}
              />
            </div>
            <div className="mt-2">
              <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold text-white" style={{ background: '#6B3D7A' }}>
                {question.pillar}
              </span>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-2xl font-bold text-gray-900 leading-tight mb-8 text-center">
              {question.text}
            </h2>

            <div className="space-y-4">
              {question.options.map((option) => {
                const isSelected = answers[currentQuestion] === option.value;
                return (
                  <button
                    key={option.value}
                    onClick={() => handleAnswer(option.value)}
                    className={`w-full text-left p-5 rounded-xl border-2 transition-all duration-200 ${
                      isSelected
                        ? 'border-purple-600 bg-purple-50'
                        : 'border-gray-200 hover:border-purple-400 hover:bg-purple-50'
                    }`}
                  >
                    <div className="flex items-center">
                      <div className={`w-5 h-5 rounded-full border-2 mr-4 flex-shrink-0 ${
                        isSelected ? 'border-purple-600 bg-purple-600' : 'border-gray-300'
                      }`} />
                      <span className="text-gray-800">{option.label}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {currentQuestion > 0 && (
              <button
                onClick={() => setCurrentQuestion(currentQuestion - 1)}
                className="mt-6 w-full py-3 px-6 text-lg font-bold rounded-xl border-2 transition-all"
                style={{ borderColor: '#6B3D7A', color: '#6B3D7A' }}
              >
                ← Previous Question
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════════════════
  // RESULTS SCREEN
  // ══════════════════════════════════════════════════════════════════════════
  if (currentScreen === 'results') {
    const topStrength  = getTopStrength();
    const priorityArea = getPriorityArea();

    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
        <Header />
        <div className="max-w-6xl mx-auto px-4 py-12 pt-24">

          {/* Title */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold mb-2" style={{ color: '#3D3D7A' }}>
              Your Growth Mindset Results
            </h1>
            <p className="text-gray-600">Based on your responses across 4 key dimensions</p>
          </div>

          {/* Overall score */}
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-8 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Overall Growth Mindset Score</h2>
            <div className="text-7xl font-bold mb-4" style={{ color: '#6B3D7A' }}>
              {results.percentageScore}%
            </div>
            <div className={`inline-block px-6 py-3 rounded-full text-xl font-bold ${results.level.color} text-white mb-4`}>
              {results.level.name}
            </div>
            <p className="text-gray-600 max-w-2xl mx-auto">
              {results.percentageScore >= 80 && "Your organization demonstrates exceptional commitment to growth mindset principles across all dimensions."}
              {results.percentageScore >= 65 && results.percentageScore < 80 && "Your organization shows strong growth mindset orientation with room for continued development."}
              {results.percentageScore >= 50 && results.percentageScore < 65 && "Your organization exhibits a mix of growth and fixed mindset practices with significant opportunity for improvement."}
              {results.percentageScore >= 35 && results.percentageScore < 50 && "Your organization leans toward fixed mindset practices but has potential to shift toward growth orientation."}
              {results.percentageScore < 35 && "Your organization shows predominantly fixed mindset characteristics with substantial opportunity for cultural transformation."}
            </p>

            {/* ── PDF Download button — ungated, instant ── */}
            <div className="mt-6">
              <button
                onClick={generatePDF}
                className="inline-flex items-center gap-3 px-8 py-4 rounded-xl font-bold text-lg text-white transition-all hover:opacity-90 shadow-lg"
                style={{ background: 'linear-gradient(135deg, #2D2D8F, #6B3D7A)' }}
              >
                <FileText className="w-5 h-5" />
                Download PDF Summary
              </button>
              <p className="text-sm text-gray-500 mt-2">Instant download — no sign-up required</p>
            </div>
          </div>

          {/* Charts */}
          <div className="grid md:grid-cols-2 gap-8 mb-8">
            <div className="bg-white rounded-2xl shadow-xl p-8">
              <h3 className="text-xl font-bold text-gray-900 mb-6 text-center">Growth Mindset Profile</h3>
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={radarData}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="pillar" />
                  <PolarRadiusAxis angle={90} domain={[0, 100]} />
                  <Radar name="Your Score" dataKey="score" stroke="#6B3D7A" fill="#6B3D7A" fillOpacity={0.6} />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white rounded-2xl shadow-xl p-8">
              <h3 className="text-xl font-bold text-gray-900 mb-6 text-center">Pillar Breakdown</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={barData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" angle={-45} textAnchor="end" height={120} interval={0} style={{ fontSize: '12px' }} />
                  <YAxis domain={[0, PILLAR_MAX]} />
                  <Tooltip />
                  <Bar dataKey="score" fill="#6B3D7A" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Key Insights */}
          <div className="grid md:grid-cols-2 gap-8 mb-8">
            <div className="bg-green-50 border-2 border-green-200 rounded-2xl p-6">
              <h3 className="text-xl font-bold text-green-800 mb-3">🎯 Top Strength</h3>
              <p className="text-lg font-semibold text-green-900 mb-2">{topStrength[0]}</p>
              <p className="text-green-700">Score: {topStrength[1]}/{PILLAR_MAX} ({Math.round((topStrength[1] / PILLAR_MAX) * 100)}%)</p>
              <p className="text-green-800 mt-3">This is your strongest dimension. Leverage it as a foundation for developing other areas.</p>
            </div>

            <div className="bg-orange-50 border-2 border-orange-200 rounded-2xl p-6">
              <h3 className="text-xl font-bold text-orange-800 mb-3">🎯 Priority Area</h3>
              <p className="text-lg font-semibold text-orange-900 mb-2">{priorityArea[0]}</p>
              <p className="text-orange-700">Score: {priorityArea[1]}/{PILLAR_MAX} ({Math.round((priorityArea[1] / PILLAR_MAX) * 100)}%)</p>
              <p className="text-orange-800 mt-3">Focus here for maximum impact. Improving this dimension will significantly shift your growth culture.</p>
            </div>
          </div>

          {/* Detailed Breakdown */}
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">Detailed Pillar Analysis</h3>
            <div className="space-y-6">
              {Object.entries(results.pillarScores).map(([pillar, score]) => {
                const level = getPillarLevel(score);
                return (
                  <div key={pillar} className="border-l-4 pl-6" style={{ borderColor: '#6B3D7A' }}>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-xl font-bold text-gray-900">{pillar}</h4>
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${level.color}`}>{level.name}</span>
                    </div>
                    <div className="flex items-center mb-3">
                      <div className="text-2xl font-bold mr-2" style={{ color: '#6B3D7A' }}>{score}</div>
                      <div className="text-gray-500">/ {PILLAR_MAX}</div>
                      <div className="ml-4 text-lg text-gray-600">({Math.round((score / PILLAR_MAX) * 100)}%)</div>
                    </div>
                    <p className="text-gray-700">
                      {pillar === 'Beliefs About Potential' && (score >= 14 ? "Your organization strongly believes in people's ability to grow and develop capabilities." : score >= 11 ? "Your organization shows good belief in development potential with room to strengthen." : score >= 8 ? "Your organization has emerging belief in growth potential that needs reinforcement." : "Your organization tends toward fixed beliefs about capabilities — significant opportunity for mindset shift.")}
                      {pillar === 'Valuing Effort' && (score >= 14 ? "Your organization consistently recognizes and celebrates effort and persistence." : score >= 11 ? "Your organization values effort but could strengthen this emphasis." : score >= 8 ? "Your organization shows some appreciation for effort but needs more consistent practice." : "Your organization primarily focuses on outcomes over effort — opportunity to rebalance recognition.")}
                      {pillar === 'Thriving on Challenges' && (score >= 14 ? "Your organization actively seeks challenges and creates opportunities through stretch assignments." : score >= 11 ? "Your organization is reasonably comfortable with challenges but could push boundaries more." : score >= 8 ? "Your organization shows moderate comfort with challenges but tends toward safer choices." : "Your organization prioritizes safety over challenge — opportunity to build a risk-taking culture.")}
                      {pillar === 'Learning from Failures' && (score >= 14 ? "Your organization has created exceptional psychological safety and truly learns from setbacks." : score >= 11 ? "Your organization handles failures constructively with room to celebrate learning more openly." : score >= 8 ? "Your organization acknowledges failures but could do more to extract and share learnings." : "Your organization struggles with failure — building psychological safety should be a priority.")}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ── Full report CTA ── */}
          <div className="rounded-2xl shadow-xl p-8 text-center text-white mb-8"
            style={{ background: 'linear-gradient(135deg, #2D2D8F, #6B3D7A)' }}>
            <h3 className="text-3xl font-bold mb-4">Want a Full Summary Report?</h3>
            <p className="text-xl mb-2">Our team will compile a comprehensive analysis and send it to you within 2 business days.</p>
            <p className="text-sm mb-6 opacity-80">Share your details below — no PDF download will happen at this step.</p>
            <button
              onClick={() => setCurrentScreen('email')}
              className="bg-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-gray-100 transition-colors inline-flex items-center"
              style={{ color: '#6B3D7A' }}
            >
              <Download className="mr-2" />
              I need a full summary report
            </button>
          </div>

          {/* Explore resources */}
          <div className="max-w-xl mx-auto">
            <div className="bg-white rounded-2xl shadow-xl p-6 border-2 border-blue-200 text-center">
              <h3 className="text-xl font-bold text-gray-900 mb-3">💡 Explore More Resources</h3>
              <p className="text-gray-700 mb-4">Discover our full library of assessments, toolkits, and insights.</p>
              <a
                href="https://effilor.com/resources"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block px-6 py-3 rounded-xl font-bold border-2 transition-all"
                style={{ borderColor: '#6B3D7A', color: '#6B3D7A' }}
              >
                Browse Resources
              </a>
            </div>
          </div>

        </div>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════════════════
  // EMAIL / LEAD CAPTURE SCREEN
  // ══════════════════════════════════════════════════════════════════════════
  if (currentScreen === 'email') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
        <Header />
        <div className="max-w-2xl mx-auto px-4 py-12 pt-24">
          <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4 text-center">Get Your Full Report</h2>
            <p className="text-gray-600 text-center mb-8">
              Enter your details below. We'll compile your comprehensive assessment and send it within 2 business days.
            </p>

            <form onSubmit={handleEmailSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Full Name *</label>
                <input
                  type="text" required
                  value={userData.name}
                  onChange={(e) => setUserData({ ...userData, name: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-purple-500 focus:outline-none"
                  placeholder="Your full name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email Address *</label>
                <input
                  type="email" required
                  value={userData.email}
                  onChange={(e) => setUserData({ ...userData, email: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-purple-500 focus:outline-none"
                  placeholder="your.email@company.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Organization Name *</label>
                <input
                  type="text" required
                  value={userData.company}
                  onChange={(e) => setUserData({ ...userData, company: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-purple-500 focus:outline-none"
                  placeholder="Your organization name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Designation *</label>
                <input
                  type="text" required
                  value={userData.designation}
                  onChange={(e) => setUserData({ ...userData, designation: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-purple-500 focus:outline-none"
                  placeholder="Your job title"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number <span className="text-gray-400">(optional)</span></label>
                <input
                  type="tel"
                  value={userData.phone}
                  onChange={(e) => setUserData({ ...userData, phone: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-purple-500 focus:outline-none"
                  placeholder="Optional"
                />
              </div>

              <button
                type="submit"
                disabled={isSending}
                className="w-full py-4 px-8 text-xl font-bold text-white rounded-xl hover:opacity-90 transition-opacity flex items-center justify-center disabled:opacity-60"
                style={{ background: 'linear-gradient(135deg, #2D2D8F, #6B3D7A)' }}
              >
                {isSending ? 'Sending…' : (
                  <><ArrowRight className="mr-2" /> Submit Request</>
                )}
              </button>
            </form>

            <p className="text-sm text-gray-500 text-center mt-6">
              Your information will only be used to send you the assessment report and occasional insights from Effilor. We respect your privacy.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════════════════
  // THANK YOU SCREEN
  // ══════════════════════════════════════════════════════════════════════════
  if (currentScreen === 'thankyou') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
        <Header />
        <div className="max-w-3xl mx-auto px-4 py-12 pt-24">
          <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 text-center">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-12 h-12 text-green-500" />
            </div>

            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Thank You, {userData.name.split(' ')[0]}!
            </h2>
            <p className="text-xl text-gray-600 mb-8">Your request has been received.</p>

            <div className="bg-purple-50 rounded-xl p-6 mb-8">
              <p className="text-gray-700 mb-2">
                Your full report will be sent to <strong>{userData.email}</strong>
              </p>
              <p className="text-sm text-gray-600">
                Please allow up to 2 business days for your personalised report to arrive.
              </p>
            </div>

            {/* Still offer the PDF summary on thank you */}
            <div className="mb-8">
              <button
                onClick={generatePDF}
                className="inline-flex items-center gap-3 px-8 py-4 rounded-xl font-bold text-lg text-white transition-all hover:opacity-90 shadow-lg"
                style={{ background: 'linear-gradient(135deg, #2D2D8F, #6B3D7A)' }}
              >
                <FileText className="w-5 h-5" />
                Download PDF Summary
              </button>
              <p className="text-sm text-gray-500 mt-2">Your quick-reference summary while you wait for the full report</p>
            </div>

            <div className="space-y-4">
              <h3 className="text-2xl font-bold text-gray-900 mb-4">What's Next?</h3>

              <a
                href="https://effilor.com/resources"
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full py-4 px-6 text-lg font-bold rounded-xl border-2 transition-all hover:scale-105"
                style={{ borderColor: '#6B3D7A', color: '#6B3D7A' }}
              >
                <div className="flex items-center justify-center">
                  <span>📚 Explore More Resources</span>
                  <ExternalLink className="ml-2 w-5 h-5" />
                </div>
              </a>

              <a
                href="https://calendar.app.google/zCBe4tkGuv5TeyhE7"
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full py-4 px-6 text-lg font-bold text-white rounded-xl transition-all hover:opacity-90"
                style={{ backgroundColor: '#6B3D7A' }}
              >
                <div className="flex items-center justify-center">
                  <span>📅 Schedule a Consultation</span>
                  <ExternalLink className="ml-2 w-5 h-5" />
                </div>
              </a>

              <a
                href="https://effilor.com"
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full py-4 px-6 text-lg font-bold rounded-xl bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
              >
                <div className="flex items-center justify-center">
                  <span>🏠 Back to Effilor.com</span>
                  <ExternalLink className="ml-2 w-5 h-5" />
                </div>
              </a>
            </div>
          </div>

          <div className="text-center mt-8">
            <p className="text-sm text-gray-500">
              At Effilor Consulting Services, we specialise in Growth &amp; Strategy, Organisational Culture transformation and Leadership Development.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default App;
