import { useNavigate } from 'react-router-dom';
import { useEffect, useRef } from 'react';

const days = [
  {
    day: 'Day 1–2',
    section: 'A',
    icon: '🌐',
    title: 'Networking Fundamentals',
    desc: 'OSI & TCP/IP models, addressing (IPv4/v6), subnetting, ARP/DHCP/DNS, Ethernet, VLANs, NAT.',
    topics: 20,
    color: '#06b6d4',
    path: '/section-a',
    gradient: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
  },
  {
    day: 'Day 2–3',
    section: 'B',
    icon: '🔀',
    title: 'Switching & Routing',
    desc: 'MAC learning, STP, VLANs, static & dynamic routing, RIP/OSPF/EIGRP/BGP, QoS, load balancing.',
    topics: 20,
    color: '#8b5cf6',
    path: '/section-b',
    gradient: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
  },
  {
    day: 'Day 3–4',
    section: 'C',
    icon: '📡',
    title: 'Transport & App Layer',
    desc: 'TCP/UDP, three-way handshake, HTTP/S, DNS, SMTP, FTP, SSH, SNMP, API traffic, TLS.',
    topics: 20,
    color: '#10b981',
    path: '/section-c',
    gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
  },
  {
    day: 'Day 4–5',
    section: 'D',
    icon: '🔒',
    title: 'Network Security',
    desc: 'CIA triad, malware, MITM, DoS/DDoS, phishing, PKI, encryption, hashing, secure protocols.',
    topics: 20,
    color: '#f59e0b',
    path: '/section-d',
    gradient: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
  },
  {
    day: 'Day 5–6',
    section: 'E',
    icon: '🛡️',
    title: 'Core Network Defenses',
    desc: 'Firewalls, ACLs, IDS/IPS, SIEM, VPNs, IPsec, DMZ, NAC, Proxy, incident response.',
    topics: 20,
    color: '#ef4444',
    path: '/section-e',
    gradient: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
  },
  {
    day: 'All Days',
    section: '?',
    icon: '🎯',
    title: 'Knowledge Quiz',
    desc: '10 challenging questions across all 5 sections. Test your understanding with instant feedback.',
    topics: 10,
    color: '#06b6d4',
    path: '/quiz',
    gradient: 'linear-gradient(135deg, #06b6d4 0%, #8b5cf6 100%)',
  },
];

export default function Home() {
  const navigate = useNavigate();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Matrix rain effect
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%^&*()あいうえお';
    const fontSize = 13;
    const cols = Math.floor(canvas.width / fontSize);
    const drops: number[] = Array(cols).fill(1);

    const draw = () => {
      ctx.fillStyle = 'rgba(5, 10, 20, 0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#06b6d4';
      ctx.font = `${fontSize}px JetBrains Mono`;
      drops.forEach((y, i) => {
        const text = chars[Math.floor(Math.random() * chars.length)];
        ctx.fillText(text, i * fontSize, y * fontSize);
        if (y * fontSize > canvas.height && Math.random() > 0.975) drops[i] = 0;
        drops[i]++;
      });
    };

    const interval = setInterval(draw, 50);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="home-hero">
      <canvas ref={canvasRef} className="matrix-canvas" style={{ position: 'fixed', top: 0, left: 0, zIndex: 0, opacity: 0.07 }} />

      <div style={{ position: 'relative', zIndex: 1, width: '100%' }}>
        <div className="hero-badge animate-fade">
          <span>⚡</span>
          <span>6-Day Professional Cybersecurity Workshop</span>
        </div>

        <h1 className="hero-title animate-fade-up">
          <span className="line1">Master Network</span>
          <span className="line2">Security & Defense</span>
        </h1>

        <p className="hero-subtitle animate-fade-up" style={{ animationDelay: '0.1s' }}>
          Hands-on training workbook with interactive simulations, real-world attack
          demonstrations, command cheat sheets, and knowledge assessments.
        </p>

        <div className="hero-stats animate-fade-up" style={{ animationDelay: '0.2s' }}>
          {[
            { number: '100+', label: 'Topics Covered' },
            { number: '10', label: 'Simulations' },
            { number: '6', label: 'Day Program' },
            { number: '10', label: 'Quiz Questions' },
          ].map(stat => (
            <div key={stat.label} className="stat-item">
              <span className="stat-number">{stat.number}</span>
              <span className="stat-label">{stat.label}</span>
            </div>
          ))}
        </div>

        <div className="hero-days animate-fade-up" style={{ animationDelay: '0.3s' }}>
          {days.map((day, idx) => (
            <div
              key={day.section}
              className="glass-card day-card"
              onClick={() => navigate(day.path)}
              style={{ animationDelay: `${idx * 0.06}s`, cursor: 'pointer' }}
              id={`home-card-${day.section.toLowerCase()}`}
            >
              <div className="day-card-header">
                <div className="day-icon" style={{ background: `${day.color}22`, border: `1px solid ${day.color}44` }}>
                  {day.icon}
                </div>
                <span className="day-number">{day.day}</span>
              </div>
              <div className="day-title">{day.title}</div>
              <div className="day-desc">{day.desc}</div>
              <div className="day-topics-count">
                <span style={{ color: day.color }}>●</span>
                {day.topics} {day.path === '/quiz' ? 'Questions' : 'Topics'}
              </div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: '48px', display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button id="btn-start-workshop" className="btn btn-primary" onClick={() => navigate('/section-a')}>
            🚀 Start Workshop
          </button>
          <button id="btn-go-quiz" className="btn btn-secondary" onClick={() => navigate('/quiz')}>
            🎯 Take Quiz
          </button>
          <button id="btn-cheatsheet" className="btn btn-secondary" onClick={() => navigate('/cheatsheet')}>
            📋 Cheat Sheets
          </button>
        </div>
      </div>
    </div>
  );
}
