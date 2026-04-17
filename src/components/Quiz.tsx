import { useState } from 'react';

const questions = [
  {
    id: 1,
    section: 'A – Networking Basics',
    question: 'A host sends an ARP request. Which statement is TRUE about how this request is delivered?',
    options: [
      'It is sent to a specific MAC address that the host already knows',
      'It is broadcast to all devices on the local network segment (FF:FF:FF:FF:FF:FF)',
      'It is sent to the default gateway, which resolves the MAC address',
      'It is sent to the DNS server for MAC-to-IP resolution',
    ],
    answer: 1,
    explanation: 'ARP requests are Layer 2 broadcasts (destination MAC = FF:FF:FF:FF:FF:FF). All devices on the local network segment receive the request, but only the device with the matching IP address responds with its MAC address. ARP operates entirely on the local segment and does not involve the gateway or DNS server for MAC resolution.',
  },
  {
    id: 2,
    section: 'A – Networking Basics',
    question: 'A host is configured with IP 192.168.10.50/26. What is the valid host range for this subnet?',
    options: [
      '192.168.10.1 – 192.168.10.126',
      '192.168.10.33 – 192.168.10.62',
      '192.168.10.1 – 192.168.10.62',
      '192.168.10.33 – 192.168.10.63',
    ],
    answer: 2,
    explanation: 'A /26 mask (255.255.255.192) gives a block size of 64. Starting from 0: subnets are .0–.63, .64–.127, .128–.191, .192–.255. The IP 192.168.10.50 falls in the .0–.63 block. Network address = 192.168.10.0, broadcast = 192.168.10.63, valid host range = 192.168.10.1 – 192.168.10.62 (62 usable hosts). Option A (.1–.126) is a /25. Option B (.33–.62) would correspond to a /27 subnet. Option D (.33–.63) includes the broadcast address.',
  },
  {
    id: 3,
    section: 'B – Switching & Routing',
    question: 'Which STP port state allows a port to forward data frames and participate in the active spanning tree topology?',
    options: [
      'Blocking',
      'Listening',
      'Learning',
      'Forwarding',
    ],
    answer: 3,
    explanation: 'In classic 802.1D STP: Blocking — receives BPDUs only, no data forwarding, no MAC learning. Listening — processes BPDUs, no data forwarding, no MAC learning. Learning — processes BPDUs, no data forwarding, DOES build MAC table. Forwarding — fully operational: forwards data frames, builds MAC table, and participates in the active topology. This is the only state where user traffic is forwarded.',
  },
  {
    id: 4,
    section: 'B – Switching & Routing',
    question: 'Router R1 has three routes to 10.10.10.0/24: OSPF (metric 20), RIP (metric 5), and a static route (AD 1). Which route will R1 install in its routing table?',
    options: [
      'The RIP route, because it has the lowest metric (5)',
      'The OSPF route, because OSPF is more reliable than RIP',
      'The static route, because it has the lowest Administrative Distance (AD=1)',
      'All three are installed simultaneously through load balancing',
    ],
    answer: 2,
    explanation: 'Administrative Distance (AD) determines which routing source is preferred — it is compared BEFORE the metric. Static routes have AD=1 (very trusted), OSPF has AD=110, RIP has AD=120. So the static route wins regardless of the metric values. Metrics are only compared between routes from the SAME routing protocol. The router installs the static route into the routing table.',
  },
  {
    id: 5,
    section: 'C – Transport Layer',
    question: 'During a TCP three-way handshake, what does the client send in the THIRD step of the process?',
    options: [
      'SYN with the client\'s Initial Sequence Number',
      'SYN-ACK acknowledging the server\'s SYN',
      'ACK acknowledging the server\'s SYN-ACK, completing connection establishment',
      'FIN to begin graceful connection teardown',
    ],
    answer: 2,
    explanation: 'The TCP three-way handshake: (1) Client → Server: SYN (with client ISN). (2) Server → Client: SYN-ACK (acknowledges client ISN, provides server ISN). (3) Client → Server: ACK (acknowledges server ISN with ack=server_ISN+1). After step 3, the connection is in ESTABLISHED state and bidirectional data transfer can begin. FIN is used later during connection teardown (four-way close), not during setup.',
  },
  {
    id: 6,
    section: 'C – Application Layer',
    question: 'What HTTP status code indicates that a resource has been permanently moved to a new URL, and the client should update its bookmarks?',
    options: [
      '200 OK',
      '301 Moved Permanently',
      '302 Found (Temporary Redirect)',
      '404 Not Found',
    ],
    answer: 1,
    explanation: '301 Moved Permanently tells the client the resource has permanently moved to the URL in the Location header. Browsers cache this redirect and future requests go directly to the new URL. 302 Found is a temporary redirect — the client should continue using the original URL for future requests. 200 is success. 404 means resource not found. SEO-wise, a 301 passes "link juice" while 302 does not.',
  },
  {
    id: 7,
    section: 'D – Network Security',
    question: 'An attacker sends thousands of forged ARP replies claiming their MAC address corresponds to the gateway\'s IP. What is the PRIMARY goal of this attack?',
    options: [
      'To crash the network switch by overflowing the MAC address table',
      'To intercept traffic destined for the gateway by poisoning victims\' ARP caches (MITM)',
      'To perform a DoS by exhausting DHCP address leases',
      'To bypass firewall rules by changing the source MAC address',
    ],
    answer: 1,
    explanation: 'ARP cache poisoning (ARP spoofing) sends gratuitous/unsolicited ARP replies that associate the attacker\'s MAC address with the gateway\'s IP. Victim hosts update their ARP cache and begin sending traffic intended for the gateway to the attacker instead — enabling a Man-in-the-Middle position. The attacker can then intercept, read, modify, or drop traffic. Note: MAC table overflow (option A) is a separate attack (MAC flooding) using random source MACs.',
  },
  {
    id: 8,
    section: 'D – Attacks',
    question: 'A DDoS attacker sends small DNS requests with a spoofed victim source IP to thousands of open resolvers. The resolvers send large DNS responses to the victim. What attack technique is this?',
    options: [
      'SYN Flood attack targeting the victim\'s TCP stack',
      'DNS Cache Poisoning to redirect the victim\'s traffic',
      'DNS Amplification / Reflection DDoS attack',
      'BGP Hijacking to reroute the victim\'s traffic',
    ],
    answer: 2,
    explanation: 'DNS Amplification is a reflection/amplification DDoS attack. The attacker spoofs the victim\'s IP as the source in small DNS queries (typically ANY queries). DNS resolvers send large responses (up to 60x the query size) to the victim. With thousands of open resolvers, this generates massive traffic directed at the victim. SYN Flood targets TCP connection state. Cache poisoning injects false DNS records. BGP hijacking reroutes prefixes at the routing layer.',
  },
  {
    id: 9,
    section: 'E – Defenses',
    question: 'A stateful firewall rule allows outbound HTTPS (port 443) connections. An external server initiates a direct inbound connection to an internal host on port 443. How does the stateful firewall handle this?',
    options: [
      'It allows the connection because port 443 is permitted in the outbound rule',
      'It blocks the connection because there is no matching established session in the state table',
      'It routes the packet to the DMZ instead of the internal network',
      'It allows the connection after completing a TCP three-way handshake check',
    ],
    answer: 1,
    explanation: 'A stateful firewall tracks connection state. The outbound HTTPS rule only allows connections INITIATED from inside. An inbound connection from an external server to port 443 does not match any existing session in the state table (because no internal host initiated a connection to this external IP:port). The firewall drops it — no explicit inbound rule exists for this unsolicited traffic. This is the key advantage of stateful inspection over stateless packet filtering.',
  },
  {
    id: 10,
    section: 'E – Incident Response',
    question: 'During incident response, what is the CORRECT priority order when first containing an active breach in a corporate environment?',
    options: [
      'Reimage all affected systems immediately, then collect logs',
      'Preserve forensic evidence first, then isolate affected systems from the network',
      'Isolate affected systems to stop spread, while preserving as much forensic evidence as possible',
      'Notify law enforcement first, then take any technical action',
    ],
    answer: 2,
    explanation: 'The NIST IR framework prioritizes containing the threat to stop spread (short-term containment: network isolation) while preserving forensic evidence (memory dump, packet captures, logs) as much as possible — because re-imaging destroys evidence. Option A is wrong: reimaging before evidence collection destroys forensics. Option B is wrong: isolating takes precedence over pure evidence preservation when an active breach is occurring. Option D: law enforcement may be involved but is not the first technical step. Balance containment + forensics simultaneously.',
  },
];

export default function Quiz() {
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [answers, setAnswers] = useState<Array<number | null>>([]);
  const [finished, setFinished] = useState(false);

  const q = questions[current];
  const score = answers.filter((a, i) => a === questions[i].answer).length;
  const percentage = Math.round((score / questions.length) * 100);

  const confirmAnswer = () => {
    if (selected === null) return;
    setConfirmed(true);
  };

  const next = () => {
    const newAnswers = [...answers];
    newAnswers[current] = selected;
    setAnswers(newAnswers);

    if (current < questions.length - 1) {
      setCurrent(current + 1);
      setSelected(null);
      setConfirmed(false);
    } else {
      setFinished(true);
    }
  };

  const restart = () => {
    setCurrent(0);
    setSelected(null);
    setConfirmed(false);
    setAnswers([]);
    setFinished(false);
  };

  const gradeLabel = percentage >= 90 ? 'Expert' : percentage >= 70 ? 'Proficient' : percentage >= 50 ? 'Developing' : 'Needs Review';
  const gradeColor = percentage >= 90 ? 'var(--accent-green)' : percentage >= 70 ? 'var(--accent-cyan)' : percentage >= 50 ? 'var(--accent-orange)' : 'var(--accent-red)';

  if (finished) {
    return (
      <div style={{ padding: '60px 0', minHeight: 'calc(100vh - 72px)' }}>
        <div className="container">
          <div className="quiz-container">
            <div className="glass-card quiz-result-card animate-fade-up">
              <div className="score-circle" style={{ borderColor: gradeColor, boxShadow: `0 0 30px ${gradeColor}44` }}>
                <span className="score-number" style={{ color: gradeColor }}>{score}</span>
                <span className="score-total">/ {questions.length}</span>
              </div>

              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 900, marginBottom: '8px' }}>
                {gradeLabel}
              </h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '8px' }}>
                You scored <span style={{ color: gradeColor, fontWeight: 700 }}>{percentage}%</span> — {gradeLabel}
              </p>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '32px' }}>
                {percentage >= 90 ? '🏆 Outstanding! You have mastered the material across all 5 sections.' :
                 percentage >= 70 ? '✅ Good job! Review the topics where you got answers wrong.' :
                 percentage >= 50 ? '📚 Keep studying! Focus on the sections where you struggled.' :
                 '🔁 Don\'t give up — review the content and try again!'}
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '32px', textAlign: 'left', width: '100%', maxWidth: '500px' }}>
                {questions.map((q, i) => (
                  <div key={i} style={{ display: 'flex', gap: '10px', alignItems: 'center', padding: '10px 14px', borderRadius: '8px', background: answers[i] === q.answer ? 'rgba(16,185,129,0.08)' : 'rgba(239,68,68,0.08)', border: `1px solid ${answers[i] === q.answer ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)'}` }}>
                    <span>{answers[i] === q.answer ? '✅' : '❌'}</span>
                    <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', flex: 1 }}>Q{i + 1}: {q.section}</span>
                    {answers[i] !== q.answer && <span style={{ fontSize: '0.75rem', color: 'var(--accent-green)' }}>Correct: {String.fromCharCode(65 + q.answer)}</span>}
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
                <button id="btn-quiz-restart" className="btn btn-primary" onClick={restart}>🔁 Try Again</button>
                <button id="btn-quiz-home" className="btn btn-secondary" onClick={() => window.location.href = '/'}>🏠 Back to Home</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '40px 0 80px', minHeight: 'calc(100vh - 72px)' }}>
      <div className="container">
        <div className="quiz-container">
          <div className="quiz-header animate-fade-up">
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(6,182,212,0.1)', border: '1px solid rgba(6,182,212,0.25)', color: 'var(--accent-cyan)', padding: '6px 16px', borderRadius: '50px', fontSize: '0.82rem', fontWeight: 600, marginBottom: '20px' }}>
              🎯 Knowledge Assessment
            </div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 900, marginBottom: '10px' }}>
              Workshop Quiz
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              10 questions across all 5 sections — read carefully, real-world scenarios!
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '28px' }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--text-muted)' }}>{current + 1}/{questions.length}</span>
            <div className="progress-bar" style={{ flex: 1 }}>
              <div className="progress-fill" style={{ width: `${((current) / questions.length) * 100}%` }} />
            </div>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--accent-cyan)' }}>
              {Math.round((current / questions.length) * 100)}%
            </span>
          </div>

          <div className="glass-card quiz-card animate-fade-up">
            <div className="question-number">&lt; Question {current + 1} of {questions.length} &gt; — {q.section}</div>
            <div className="question-text">{q.question}</div>
            <div className="quiz-options">
              {q.options.map((opt, idx) => {
                let cls = 'quiz-option';
                if (confirmed) {
                  if (idx === q.answer) cls += ' correct';
                  else if (idx === selected) cls += ' wrong';
                } else if (idx === selected) {
                  cls += ' selected';
                }
                return (
                  <button
                    key={idx}
                    id={`quiz-option-${idx}`}
                    className={cls}
                    onClick={() => !confirmed && setSelected(idx)}
                    disabled={confirmed}
                  >
                    <span className="option-letter">{String.fromCharCode(65 + idx)}</span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>

            {confirmed && (
              <div className="quiz-explanation animate-fade-up">
                <strong style={{ color: 'var(--accent-green)', display: 'block', marginBottom: '6px' }}>
                  {selected === q.answer ? '✅ Correct!' : `❌ Incorrect — Correct answer: ${String.fromCharCode(65 + q.answer)}`}
                </strong>
                <p style={{ margin: 0 }}>{q.explanation}</p>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '20px' }}>
            {!confirmed ? (
              <button id="btn-confirm-answer" className="btn btn-primary" onClick={confirmAnswer} disabled={selected === null}>
                ✔ Confirm Answer
              </button>
            ) : (
              <button id="btn-next-question" className="btn btn-primary" onClick={next}>
                {current < questions.length - 1 ? 'Next Question →' : '📊 See Results'}
              </button>
            )}
          </div>

          {/* Section breakdown indicator */}
          <div style={{ display: 'flex', gap: '6px', marginTop: '32px', flexWrap: 'wrap' }}>
            {questions.map((_, i) => (
              <div key={i} style={{
                width: '32px', height: '6px', borderRadius: '3px',
                background: i < current ? (answers[i] === questions[i].answer ? 'var(--accent-green)' : 'var(--accent-red)') :
                            i === current ? 'var(--accent-cyan)' : 'rgba(255,255,255,0.1)',
                transition: 'all 0.3s ease',
              }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
