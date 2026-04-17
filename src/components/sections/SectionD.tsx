import { useState, useEffect, useRef } from 'react';

// ======== PASSWORD STRENGTH METER ========
function PasswordMeter() {
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);

  const checks = [
    { label: 'At least 8 characters', pass: password.length >= 8 },
    { label: 'At least 12 characters', pass: password.length >= 12 },
    { label: 'Uppercase letters (A-Z)', pass: /[A-Z]/.test(password) },
    { label: 'Lowercase letters (a-z)', pass: /[a-z]/.test(password) },
    { label: 'Numbers (0-9)', pass: /\d/.test(password) },
    { label: 'Special characters (!@#$...)', pass: /[^a-zA-Z0-9]/.test(password) },
    { label: 'Not a common pattern', pass: password.length > 0 && !/^(password|123456|qwerty|abc123|letmein)/i.test(password) },
  ];

  const score = checks.filter(c => c.pass).length;
  const strength = score <= 2 ? 'Very Weak' : score <= 3 ? 'Weak' : score <= 4 ? 'Fair' : score <= 5 ? 'Good' : score <= 6 ? 'Strong' : 'Very Strong';
  const strengthColor = score <= 2 ? '#ef4444' : score <= 3 ? '#f97316' : score <= 4 ? '#f59e0b' : score <= 5 ? '#84cc16' : '#10b981';

  const entropy = password.length > 0
    ? Math.floor(password.length * Math.log2((/[A-Z]/.test(password) ? 26 : 0) + (/[a-z]/.test(password) ? 26 : 0) + (/\d/.test(password) ? 10 : 0) + (/[^a-zA-Z0-9]/.test(password) ? 32 : 0) || 26))
    : 0;

  const crackTime = entropy < 28 ? 'Milliseconds' : entropy < 36 ? 'Seconds' : entropy < 60 ? 'Hours to Days' : entropy < 80 ? 'Years' : 'Centuries+';

  return (
    <div className="simulation-wrapper" id="sim-password">
      <div className="simulation-header"><span>🔑</span> Password Strength Analyzer</div>
      <div className="simulation-body">
        <div style={{ position: 'relative', marginBottom: '16px' }}>
          <input
            id="input-password-check"
            className="cyber-input"
            type={show ? 'text' : 'password'}
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Enter a password to analyze..."
            style={{ paddingRight: '50px' }}
          />
          <button onClick={() => setShow(!show)} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1rem' }}>
            {show ? '🙈' : '👁️'}
          </button>
        </div>

        {password.length > 0 && (
          <div className="animate-fade">
            {/* Strength bar */}
            <div style={{ display: 'flex', gap: '12px', marginBottom: '16px', alignItems: 'center' }}>
              <div className="password-strength-bar" style={{ flex: 1 }}>
                {[...Array(7)].map((_, i) => (
                  <div key={i} className="strength-segment" style={{ background: i < score ? strengthColor : 'rgba(255,255,255,0.08)', transition: 'background 0.3s ease' }} />
                ))}
              </div>
              <span style={{ fontWeight: 700, color: strengthColor, minWidth: '90px', fontSize: '0.88rem' }}>{strength}</span>
            </div>

            {/* Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '10px', marginBottom: '16px' }}>
              {[
                { label: 'Length', value: password.length + ' chars' },
                { label: 'Entropy', value: entropy + ' bits' },
                { label: 'Est. Crack Time', value: crackTime },
                { label: 'Score', value: `${score}/7` },
              ].map(s => (
                <div key={s.label} style={{ padding: '10px 14px', borderRadius: '8px', background: 'rgba(10,22,40,0.7)', border: '1px solid var(--border-color)' }}>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '4px', fontFamily: 'var(--font-mono)' }}>{s.label}</div>
                  <div style={{ fontFamily: 'var(--font-mono)', color: strengthColor, fontWeight: 700 }}>{s.value}</div>
                </div>
              ))}
            </div>

            {/* Checks */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {checks.map((c, i) => (
                <div key={i} style={{ display: 'flex', gap: '8px', alignItems: 'center', fontSize: '0.83rem', color: c.pass ? 'var(--accent-green)' : 'var(--text-muted)' }}>
                  <span>{c.pass ? '✅' : '⬜'}</span>
                  <span>{c.label}</span>
                </div>
              ))}
            </div>

            <div className="info-box info-box-note" style={{ marginTop: '16px' }}>
              <span>💡</span>
              <div>Use a <strong>passphrase</strong> like "coffee-mountain-7-sky!" — long, memorable, and strong. Enable MFA for any critical account.</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ======== MITM DEMO ========
function MITMDemo() {
  const [mode, setMode] = useState<'normal' | 'attack'>('normal');
  const [step, setStep] = useState(-1);
  const [running, setRunning] = useState(false);

  const normalSteps = [
    { msg: 'Alice sends: "Transfer $500 to Bob" (encrypted with HTTPS)', color: 'var(--accent-green)' },
    { msg: 'Bank receives encrypted message → decrypts → processes request', color: 'var(--accent-cyan)' },
    { msg: '✅ Secure: Attacker can only see encrypted ciphertext — useless without key', color: 'var(--accent-green)' },
  ];

  const attackSteps = [
    { msg: 'ARP Spoofing: Attacker broadcasts "I am the gateway" — poisons Alice\'s ARP cache', color: 'var(--accent-red)' },
    { msg: 'Alice\'s traffic now flows through Attacker\'s machine (transparent proxy)', color: 'var(--accent-orange)' },
    { msg: 'Attacker presents fake certificate for bank.com (if Alice ignores cert warning!)', color: 'var(--accent-red)' },
    { msg: '⚠️ Alice sends credentials to attacker, who forwards to bank', color: 'var(--accent-orange)' },
    { msg: '💢 Attacker captures: username, password, session tokens, credit card numbers', color: 'var(--accent-red)' },
    { msg: '🛡️ Defense: Certificate pinning, HSTS, DNSSEC, network monitoring (ARP watch)', color: 'var(--accent-green)' },
  ];

  const currentSteps = mode === 'normal' ? normalSteps : attackSteps;

  const run = async () => {
    setRunning(true);
    setStep(-1);
    for (let i = 0; i < currentSteps.length; i++) {
      await new Promise(r => setTimeout(r, 1000));
      setStep(i);
    }
    setRunning(false);
  };

  return (
    <div className="simulation-wrapper" id="sim-mitm">
      <div className="simulation-header"><span>⚠️</span> Man-in-the-Middle (MITM) Attack Simulator</div>
      <div className="simulation-body">
        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
          <button id="btn-mitm-normal" className={`btn ${mode === 'normal' ? 'btn-success' : 'btn-secondary'} btn-sm`} onClick={() => { setMode('normal'); setStep(-1); }}>✅ Normal Traffic</button>
          <button id="btn-mitm-attack" className={`btn ${mode === 'attack' ? 'btn-danger' : 'btn-secondary'} btn-sm`} onClick={() => { setMode('attack'); setStep(-1); }}>☠️ MITM Attack</button>
          <button id="btn-run-mitm" className="btn btn-primary btn-sm" onClick={run} disabled={running}>▶ Animate</button>
          <button className="btn btn-secondary btn-sm" onClick={() => { setStep(-1); setRunning(false); }}>↺ Reset</button>
        </div>

        {/* Diagram */}
        <div className="mitm-diagram">
          <div className="mitm-node">
            <div style={{ fontSize: '2rem' }}>👩</div>
            <div style={{ fontWeight: 700, fontSize: '0.9rem', marginTop: '4px' }}>Alice</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--text-muted)' }}>192.168.1.10</div>
          </div>

          {mode === 'attack' && (
            <>
              <div className="mitm-arrow" style={{ color: 'var(--accent-red)' }}>→</div>
              <div className="mitm-node mitm-attacker">
                <div style={{ fontSize: '2rem' }}>💀</div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--accent-red)', marginTop: '4px' }}>ATTACKER</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--text-muted)' }}>192.168.1.50</div>
                {step >= 2 && <div style={{ fontSize: '0.7rem', color: 'var(--accent-red)', marginTop: '4px', animation: 'pulse 1s infinite' }}>Intercepting...</div>}
              </div>
            </>
          )}

          <div className="mitm-arrow">→</div>

          <div className="mitm-node">
            <div style={{ fontSize: '2rem' }}>🏦</div>
            <div style={{ fontWeight: 700, fontSize: '0.9rem', marginTop: '4px' }}>Bank Server</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--text-muted)' }}>203.0.113.10</div>
          </div>
        </div>

        {/* Steps */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '16px' }}>
          {currentSteps.slice(0, step + 1).map((s, i) => (
            <div key={i} className="animate-fade-up" style={{ padding: '10px 16px', borderRadius: '8px', background: `${s.color}11`, borderLeft: `3px solid ${s.color}`, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              <span style={{ color: s.color, marginRight: '6px', fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}>Step {i+1}</span> {s.msg}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ======== DDoS SIMULATOR ========
function DDoSSimulator() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [attacking, setAttacking] = useState(false);
  const [attackType, setAttackType] = useState('SYN Flood');
  const [pps, setPps] = useState(0);
  const animRef = useRef<number>(0);
  const packetsRef = useRef<Array<{x: number; y: number; vx: number; vy: number; color: string; size: number}>>([]);

  const serverX = 550;
  const serverY = 140;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw server
      ctx.fillStyle = attacking ? '#ef444444' : '#06b6d422';
      ctx.beginPath();
      ctx.roundRect(serverX - 40, serverY - 30, 80, 60, 8);
      ctx.fill();
      ctx.strokeStyle = attacking ? '#ef4444' : '#06b6d4';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = attacking ? '#ef4444' : '#06b6d4';
      ctx.font = '11px JetBrains Mono';
      ctx.textAlign = 'center';
      ctx.fillText('SERVER', serverX, serverY - 8);
      ctx.fillText(attacking ? '⚠️ OVERLOADED' : '✅ ONLINE', serverX, serverY + 8);

      // Attacker nodes (botnet)
      if (attacking) {
        const colors = ['#ef4444', '#f97316', '#f59e0b'];
        [[60,40],[60,120],[60,200],[60,260],[120,80],[120,180]].forEach(([ax,ay], i) => {
          ctx.fillStyle = colors[i % 3] + '33';
          ctx.beginPath();
          ctx.arc(ax, ay, 18, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = colors[i % 3];
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.fillStyle = colors[i % 3];
          ctx.font = '10px Inter';
          ctx.textAlign = 'center';
          ctx.fillText('BOT', ax, ay + 4);
        });
      }

      // Animate packets
      packetsRef.current = packetsRef.current.filter(p => {
        p.x += p.vx;
        p.y += p.vy;
        const dx = serverX - p.x;
        const dy = serverY - p.y;
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return false;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        return true;
      });

      // Spawn packets when attacking
      if (attacking && packetsRef.current.length < 80) {
        const sources = [[60,40],[60,120],[60,200],[60,260],[120,80],[120,180]];
        const src = sources[Math.floor(Math.random() * sources.length)];
        const dx = serverX - src[0];
        const dy = serverY - src[1];
        const dist = Math.sqrt(dx*dx + dy*dy);
        const speed = 3 + Math.random() * 2;
        packetsRef.current.push({
          x: src[0], y: src[1],
          vx: (dx/dist) * speed, vy: (dy/dist) * speed,
          color: ['#ef444488','#f9731688','#f59e0b88'][Math.floor(Math.random()*3)],
          size: 3 + Math.random() * 3,
        });
      }

      setPps(attacking ? packetsRef.current.length * 1200 + Math.floor(Math.random() * 100) : 0);
      animRef.current = requestAnimationFrame(animate);
    };

    animRef.current = requestAnimationFrame(animate);
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
  }, [attacking]);

  const stopAttack = () => {
    setAttacking(false);
    packetsRef.current = [];
    setPps(0);
  };

  return (
    <div className="simulation-wrapper" id="sim-ddos">
      <div className="simulation-header"><span>💣</span> DDoS Attack Visualizer</div>
      <div className="simulation-body">
        <div style={{ display: 'flex', gap: '10px', marginBottom: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
          <select id="sel-ddos-type" className="cyber-select" value={attackType} onChange={e => setAttackType(e.target.value)}>
            {['SYN Flood', 'UDP Flood', 'HTTP Flood', 'ICMP Flood', 'DNS Amplification', 'Smurf Attack'].map(t => <option key={t}>{t}</option>)}
          </select>
          <button id="btn-start-ddos" className={`btn ${attacking ? 'btn-danger' : 'btn-primary'}`} onClick={() => attacking ? stopAttack() : setAttacking(true)}>
            {attacking ? '🛑 Stop Attack' : '💣 Launch DDoS'}
          </button>
          {attacking && (
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', color: 'var(--accent-red)', animation: 'pulse 0.5s infinite' }}>
              ⚡ {(pps).toLocaleString()} pkts/s
            </div>
          )}
        </div>

        <canvas ref={canvasRef} width={640} height={290} style={{ width: '100%', borderRadius: '8px', background: 'rgba(1,11,23,0.9)', border: '1px solid var(--border-color)' }} />

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '10px', marginTop: '16px' }}>
          {[
            { label: 'Attack Type', value: attackType, color: attacking ? 'var(--accent-red)' : 'var(--text-muted)' },
            { label: 'Server Status', value: attacking ? 'UNDER ATTACK' : 'ONLINE', color: attacking ? 'var(--accent-red)' : 'var(--accent-green)' },
            { label: 'Mitigation', value: 'Rate Limiting, CDN, Anycast', color: 'var(--accent-cyan)' },
          ].map(s => (
            <div key={s.label} style={{ padding: '10px 14px', borderRadius: '8px', background: 'rgba(10,22,40,0.7)', border: `1px solid ${s.color}33` }}>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginBottom: '4px' }}>{s.label}</div>
              <div style={{ fontWeight: 600, color: s.color, fontSize: '0.85rem' }}>{s.value}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const topics = [
  { id: 'cia', title: 'CIA Triad', icon: '🛡️', content: `The CIA Triad is the foundational framework for information security. Every security control, policy, or measure can be traced back to protecting one or more of these three properties.

**Confidentiality:** Ensures that information is accessible only to those authorized to access it. Achieved through encryption, access controls, authentication, and data classification. Breached by eavesdropping, data theft, and unauthorized access.

**Integrity:** Ensures that data has not been altered or tampered with in an unauthorized manner. Achieved through hashing (SHA-256, HMAC), digital signatures, and checksums. Breached by man-in-the-middle attacks, database tampering, and malware.

**Availability:** Ensures that systems and data are accessible to authorized users when needed. Achieved through redundancy, backups, failover, and DDoS mitigation. Breached by DoS attacks, hardware failures, and ransomware.

**AAA Framework:** Authentication, Authorization, Accounting — often added as the operational security model.

**Parkerian Hexad (extended model):** Confidentiality, Integrity, Availability + Possession, Authenticity, Utility.`,
    keyPoints: ['CIA = Confidentiality, Integrity, Availability', 'Non-repudiation: proof user performed an action', 'Encryption → Confidentiality', 'Hashing/signatures → Integrity', 'Redundancy/backups → Availability', 'AAA: RADIUS/TACACS+ implement authorization', 'Risk = Threat × Vulnerability × Impact'] },

  { id: 'threats', title: 'Threats & Vulnerabilities', icon: '⚠️', content: `**Threat:** Any potential danger that could exploit a vulnerability. Can be natural (flood), human (hacker), or technical (software bug).

**Vulnerability:** A weakness in a system that can be exploited by a threat. CVE (Common Vulnerabilities and Exposures) system tracks known vulns.

**Risk:** The probability that a threat will exploit a vulnerability and the resulting impact. Risk = Likelihood × Impact.

**Risk Management:**
- **Accept**: Risk is below threshold, no action
- **Transfer**: Cyber insurance
- **Mitigate**: Apply controls to reduce risk
- **Avoid**: Stop the risky activity entirely

**Attack Surface:** The sum of all attack vectors an attacker can use. Includes open ports, web forms, user accounts, APIs, physical access, supply chain.

**Threat Actors:**
- Script kiddies: Low-skill, use existing tools
- Hacktivists: Political motivation
- Cybercriminals: Financial gain
- Nation-state: Espionage, disruption
- Insiders: Employees, contractors`,
    keyPoints: ['CVE: public database of known vulnerabilities (cve.mitre.org)', 'CVSS score: 0-10 severity rating system', 'Zero-day: vulnerability unknown to vendor', 'APT: Advanced Persistent Threat — nation-state level', 'Threat modeling: STRIDE (Spoofing, Tampering, Repudiation, InfoDisclosure, DoS, ElevationOfPrivilege)', 'Attack vector: local, adjacent, network, physical', 'Exploit = code that triggers vulnerability'] },

  { id: 'malware', title: 'Malware & Attack Types', icon: '🦠', content: `**Virus:** Attaches to legitimate programs. Requires user action to execute and spread. Can corrupt files, steal data.

**Worm:** Self-replicating, spreads across networks without user interaction. Exploits vulnerabilities in services. (e.g., WannaCry, Conficker)

**Trojan:** Disguised as legitimate software. Creates backdoors, enables remote access.

**Ransomware:** Encrypts victim's files, demands payment for decryption key. Modern variants exfiltrate data too (double extortion). (e.g., REvil, Conti, LockBit)

**Spyware/Keylogger:** Monitors user activity, captures keystrokes, screenshots.

**Rootkit:** Hides attacker's presence at OS or kernel level. Very difficult to detect/remove.

**Botnet:** Network of infected machines (bots) controlled by C2 (Command & Control) server. Used for DDoS, spam, credential stuffing.

**Fileless Malware:** Runs in memory only (PowerShell, WMI). No file on disk — evades signature-based AV.`,
    keyPoints: ['Living-off-the-land: using legitimate OS tools for malicious purposes', 'C2 frameworks: Cobalt Strike, Metasploit, Empire', 'AV bypass: obfuscation, polymorphism, encryption', 'Memory injection: shellcode injected into running processes', 'Persistence: registry run keys, scheduled tasks, services', 'Lateral movement: pivot through network after initial access', 'Indicators of Compromise (IOCs): IPs, hashes, domains'] },

  { id: 'sniffing', title: 'Sniffing & Eavesdropping', icon: '👂', content: `**Packet Sniffing:** Capturing and analyzing network traffic. On switched networks, a switch only sends frames to the intended recipient — but attackers circumvent this.

**Methods:**
- **Promiscuous Mode:** NIC receives all frames, not just those addressed to it
- **ARP Spoofing/Poisoning:** Attacker redirects traffic through their machine by poisoning ARP caches
- **SPAN/Mirror Port:** Switch configured to copy traffic to a monitoring port (legitimate — used by admins)
- **Rogue Hub:** Insert a hub to create a shared medium (all traffic visible)
- **Wireless Sniffing:** Wi-Fi in monitor mode captures all nearby frames

**Tools:** Wireshark (GUI), tcpdump (CLI), tshark, Ettercap (MITM+sniffing), Bettercap.

**What Attackers Capture:** Credentials in plaintext (HTTP, FTP, Telnet), session cookies, API keys, email contents, NTLMv2 hashes.

**Defense:** Use encrypted protocols (HTTPS, SSH, TLS), 802.1X port authentication, dynamic ARP inspection (DAI).`,
    keyPoints: ['Only unencrypted traffic is readable', 'tcpdump -i eth0 -w capture.pcap: save capture', 'Wireshark display filter: http.request.method == "POST"', 'DAI: validates ARP packets against DHCP snooping table', 'DHCP snooping: prevents rogue DHCP servers', 'SSL stripping: attacker downgrades HTTPS→HTTP', 'HSTS prevents SSL stripping for known domains'] },

  { id: 'spoofing', title: 'Spoofing Attacks', icon: '🎭', content: `Spoofing means impersonating something to deceive a target — IP, MAC, DNS, ARP, email, caller ID.

**IP Spoofing:** Attacker forges source IP in packets. Used in DDoS reflection/amplification attacks. TCP sessions can't be spoofed easily (three-way handshake requires replies).

**ARP Spoofing:** Send gratuitous ARP replies mapping attacker MAC to victim or gateway IP. Poisons ARP caches. Enables MITM, DoS.

**DNS Spoofing:** Inject false DNS responses to redirect users to malicious servers. Requires being on the network path or exploiting unprotected DNS.

**MAC Spoofing:** Change NIC's MAC address to bypass MAC-based filters. Easy with macchanger or OS settings.

**Email Spoofing:** Forge the From header in email. SPF, DKIM, DMARC prevent this in properly configured domains.

**Prevention:** Ingress filtering (RFC 2827) — ISPs drop packets with spoofed source IPs; DAI, DHCP snooping; DNSSEC, DMARC.`,
    keyPoints: ['IP spoofing: UDP/ICMP easy, TCP hard (needs handshake)', 'Amplification DDoS: spoof victim IP, send to reflectors', 'arpspoof / scapy: tools for ARP spoofing', 'macchanger: MAC address spoofing tool', 'RFC 2827: Best Current Practice for ingress filtering', 'BGP hijacking: rogue AS announces victim\'s prefixes', 'RPKI: prevents BGP prefix hijacking'] },

  { id: 'mitm', title: 'Man-in-the-Middle Attacks', icon: '🕵️', content: `A Man-in-the-Middle (MITM) attack occurs when an attacker secretly intercepts and possibly alters communications between two parties.

**Attack Chain:**
1. Position: Get between victim and destination (ARP spoofing, evil twin Wi-Fi, DNS poisoning, BGP hijacking)
2. Intercept: Capture traffic passing through
3. Decrypt/Modify: If HTTPS, may attempt SSL stripping or fake certificate
4. Forward: Pass traffic to real destination to avoid detection

**Methods:**
- ARP Cache Poisoning: Redirect LAN traffic
- Evil Twin: Rogue Wi-Fi AP with same SSID
- SSL Stripping: Downgrade HTTPS to HTTP
- Session Hijacking: Steal authenticated session cookies
- HTTPS Certificate Spoofing: Install rogue CA cert

**Real-world tools:** Ettercap, Bettercap, mitmproxy, SSLstrip.

**Detection:** Unexpected ARP entries, certificate warnings, unexpected network hops in traceroute.`,
    keyPoints: ['MITM is a position, not one specific attack', 'SSL stripping: sslstrip intercepts redirects to HTTPS', 'HSTS preloading prevents SSL stripping for major sites', 'mitmproxy: legitimate proxy/testing tool', 'mTLS: mutual authentication prevents MITM', 'VPN: encrypted tunnel protects against LAN MITM', 'Certificate transparency: public log of issued certs'],
    simulation: 'mitm' },

  { id: 'dos', title: 'DoS & DDoS', icon: '💣', content: `**DoS (Denial of Service):** Attacker sends overwhelming traffic or exploits vulnerabilities to make a resource unavailable to legitimate users.

**DDoS (Distributed DoS):** Same goal, but attack traffic comes from thousands or millions of compromised machines (botnets). Much harder to block.

**Attack Types:**
- **Volumetric:** Raw bandwidth flood (UDP flood, ICMP flood, DNS amplification). Goal: saturate bandwidth.
- **Protocol:** Exploit protocol weaknesses (SYN flood, Ping of Death, Smurf attack). Goal: exhaust server resources.
- **Application Layer (Layer 7):** HTTP flood, Slowloris. Look like legitimate traffic. Very hard to filter.

**Amplification Attacks:** Send small request with spoofed source IP → server sends large response to victim. DNS (amplification 60x), NTP monlist (556x), memcached (51,000x!).

**SYN Flood:** Fill server's SYN backlog queue. Server holds half-open connections until timeout.

**Mitigations:** Rate limiting, SYN cookies, anycast routing, CDN/scrubbing centers (Cloudflare, Akamai), traffic analysis.`,
    keyPoints: ['Amplification = small request → large response to victim', 'Botnet sizes: Mirai reached 400,000+ devices', 'Cloudflare/Akamai: absorb Tbps-level DDoS attacks', 'BGP blackhole: route attack traffic to null', 'Rate limiting: tokens per IP per second', 'WAF: filters layer 7 attacks', 'Slowloris: keep HTTP connections open, exhaust threads'],
    simulation: 'ddos' },

  { id: 'passwords', title: 'Password Attacks', icon: '🔑', content: `Password attacks are among the most common attack vectors. Weak or reused passwords are the #1 entry point for attackers.

**Attack Types:**
- **Brute Force:** Try every possible combination. Time depends on password length and character set.
- **Dictionary Attack:** Try common words and passwords from wordlist (rockyou.txt has 14M passwords).
- **Credential Stuffing:** Use leaked username/password pairs from breaches on other sites.
- **Rainbow Tables:** Precomputed hash-to-plaintext mappings. Defeated by salted hashes.
- **Password Spraying:** Try a few common passwords against many accounts. Avoids lockout.
- **Hybrid:** Dictionary + mutations (p@ssw0rd, Password123!).

**Password Storage:**
- Plain text: Never (LinkedIn, Adobe breached this way)
- MD5/SHA1 alone: Insecure (no salt, fast to crack)
- bcrypt/scrypt/Argon2: Proper password hashing (intentionally slow)

**NTLM Hashes:** Windows password hashes. Captured on network = Pass-the-Hash attack — no password cracking needed!`,
    keyPoints: ['HaveIBeenPwned.com: check if email is in a breach', 'Hashcat: GPU password cracking (billions/sec)', 'John the Ripper: CPU-based password cracking', 'Salting: random value appended before hashing', 'bcrypt work factor: adjustable to slow hash computation', 'MFA: credential theft alone doesn\'t give access', 'Pass-the-Hash: authenticate with NTLM hash directly'],
    simulation: 'password' },

  { id: 'phishing', title: 'Phishing & Social Engineering', icon: '🎣', content: `Social engineering exploits human psychology rather than technical vulnerabilities. It's the most effective attack because humans are the weakest link.

**Phishing Types:**
- **Phishing:** Mass email impersonating trusted entity (bank, Microsoft, PayPal)
- **Spear Phishing:** Targeted, personalized attack using research about the victim
- **Whaling:** Targeting C-level executives (CEO, CFO)
- **Vishing:** Voice phishing via phone call
- **Smishing:** Phishing via SMS
- **Pharming:** DNS poisoning redirects users to fake site even with correct URL

**Pretexting:** Fabricating a scenario (fake IT support, delivery needed)

**Common Lures:** Urgent security alert, package delivery, password expiry, account suspension, tax refund, lucrative opportunity.

**Social Engineering Techniques:**
- Authority: "I'm from IT/Microsoft/IRS"
- Urgency: "Act NOW or lose access"
- Intimidation: "Legal consequences if not done"
- Reciprocity: Give something small → ask for something big`,
    keyPoints: ['95% of successful breaches begin with phishing', 'URL analysis: check domain carefully (paypal-secure.com)', 'Hover over links before clicking', 'Security awareness training: phishing simulation', 'DMARC/DKIM/SPF: prevent email spoofing', 'Multi-factor auth: phished password alone is useless', 'Vishing: IT helpdesk impersonation most common'] },

  { id: 'encryption', title: 'Encryption & PKI', icon: '🔐', content: `**Symmetric Encryption:** Same key for encryption and decryption. Fast. Problem: how to securely share the key?
- AES-256-GCM: Gold standard. Used in TLS, disk encryption, VPNs.
- ChaCha20-Poly1305: Mobile-optimized alternative to AES.

**Asymmetric Encryption:** Key pair: public key (encrypt) + private key (decrypt). Slow but solves key distribution.
- RSA: Based on prime factorization. 2048/4096-bit key sizes.
- ECC (ECDH, ECDSA): Smaller keys, same security. Ed25519 for signatures.

**Hybrid Encryption (TLS model):**
1. Asymmetric to securely exchange a symmetric key
2. Symmetric key used for bulk data encryption

**PKI (Public Key Infrastructure):**
- CA (Certificate Authority): Trusted third party that signs certificates
- Certificate: Binds a public key to an identity (domain, person, device)
- Certificate Chain: Leaf → Intermediate CA → Root CA (pre-installed in browsers)
- CRL/OCSP: Check if certificate has been revoked`,
    keyPoints: ['AES-256 is quantum-resistant (for now)', 'RSA-1024 is broken; use 2048+ or ECC', 'Forward secrecy: TLS 1.3 ephemeral key exchange', 'Diffie-Hellman: key agreement without sending the key', 'Hash ≠ Encryption (one-way, can\'t decrypt)', 'X.509: standard certificate format', 'Self-signed certs: no CA trust chain (ok for internal)'] },
];

export default function SectionD() {
  const [activeTopic, setActiveTopic] = useState(topics[0]);
  const [showSim, setShowSim] = useState(false);

  return (
    <div className="section-page">
      <div className="container">
        <div className="section-header animate-fade-up">
          <div className="section-tag"><span>📅</span> Day 4–5 &nbsp;·&nbsp; Section D</div>
          <h1 className="section-title">Network Security Fundamentals</h1>
          <p className="section-desc">
            Understand the threat landscape — from the CIA triad and malware categories to real attack simulations
            of MITM, DDoS, password cracking, and phishing.
          </p>
        </div>

        <div className="topic-nav animate-fade-up">
          {topics.map(t => (
            <button key={t.id} id={`btn-topic-d-${t.id}`} className={`topic-btn ${activeTopic.id === t.id ? 'active' : ''}`}
              onClick={() => { setActiveTopic(t); setShowSim(false); }}>
              {t.icon} {t.title}
            </button>
          ))}
        </div>

        <div className="topic-content animate-fade">
          <div className="glass-card topic-card">
            <h2 className="topic-card-title">
              <span className="topic-icon">{activeTopic.icon}</span>
              {activeTopic.title}
            </h2>

            {/* CIA Triad visual */}
            {activeTopic.id === 'cia' && (
              <div className="cia-grid" style={{ marginBottom: '24px' }}>
                {[
                  { letter: 'C', title: 'Confidentiality', icon: '🔒', desc: 'Only authorized users can access data. Encryption, access controls, MFA.', color: '#06b6d4' },
                  { letter: 'I', title: 'Integrity', icon: '✅', desc: 'Data has not been altered. Hashing, digital signatures, checksums.', color: '#10b981' },
                  { letter: 'A', title: 'Availability', icon: '⚡', desc: 'Systems accessible when needed. Redundancy, backups, DDoS protection.', color: '#8b5cf6' },
                ].map(c => (
                  <div key={c.letter} className="cia-card" style={{ borderColor: c.color + '44' }}>
                    <div className="cia-icon">{c.icon}</div>
                    <div className="cia-title" style={{ color: c.color }}>{c.title}</div>
                    <div className="cia-desc">{c.desc}</div>
                  </div>
                ))}
              </div>
            )}

            <div className="topic-body">
              {activeTopic.content.split('\n').map((para, i) => (
                para.trim() ? <p key={i} dangerouslySetInnerHTML={{ __html: para.replace(/\*\*(.+?)\*\*/g, '<strong style="color:var(--text-primary)">$1</strong>') }} /> : <br key={i} />
              ))}
            </div>

            {activeTopic.simulation && (
              <button id={`btn-sim-d-${activeTopic.id}`} className="btn btn-primary" onClick={() => setShowSim(!showSim)} style={{ marginBottom: '12px' }}>
                {showSim ? '🔼 Hide Simulation' : '⚡ Launch Simulation'}
              </button>
            )}

            {(showSim || activeTopic.id === 'passwords') && activeTopic.simulation === 'password' && <PasswordMeter />}
            {(showSim || activeTopic.id === 'mitm') && activeTopic.simulation === 'mitm' && <MITMDemo />}
            {(showSim || activeTopic.id === 'dos') && activeTopic.simulation === 'ddos' && <DDoSSimulator />}

            {activeTopic.keyPoints && (
              <div style={{ marginTop: '28px' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '14px', fontFamily: 'var(--font-mono)' }}>// KEY POINTS</div>
                <div className="topic-keypoints">
                  {activeTopic.keyPoints.map((kp, i) => (
                    <div key={i} className="keypoint"><div className="keypoint-dot" /><span>{kp}</span></div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
