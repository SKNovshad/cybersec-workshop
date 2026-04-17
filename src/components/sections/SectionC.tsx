import { useState } from 'react';

// ======== TCP THREE-WAY HANDSHAKE SIMULATION ========
function TCPHandshakeSimulation() {
  const [step, setStep] = useState(-1);
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState<'setup' | 'data' | 'teardown'>('setup');

  const setupSteps = [
    { label: 'SYN', from: 'client', color: '#06b6d4', detail: 'Client → Server: SYN (seq=1000, ctl=SYN)', desc: 'Client initiates connection. Sends SYN with initial sequence number (ISN). Port 12345 → Port 443.' },
    { label: 'SYN-ACK', from: 'server', color: '#8b5cf6', detail: 'Server → Client: SYN-ACK (seq=5000, ack=1001)', desc: 'Server acknowledges client SYN (ack=ISN+1) and sends its own SYN. Connection half-open.' },
    { label: 'ACK', from: 'client', color: '#10b981', detail: 'Client → Server: ACK (seq=1001, ack=5001)', desc: 'Client acknowledges server SYN. Three-way handshake complete! Connection is ESTABLISHED.' },
  ];

  const teardownSteps = [
    { label: 'FIN', from: 'client', color: '#f59e0b', detail: 'Client → Server: FIN (seq=N)', desc: 'Client initiates graceful close. Done sending data, but can still receive.' },
    { label: 'ACK', from: 'server', color: '#8b5cf6', detail: 'Server → Client: ACK (ack=N+1)', desc: 'Server acknowledges FIN. Half-close state. Server may still send data.' },
    { label: 'FIN', from: 'server', color: '#f59e0b', detail: 'Server → Client: FIN (seq=M)', desc: 'Server signals it is done send. Initiates its close.' },
    { label: 'ACK', from: 'client', color: '#10b981', detail: 'Client → Server: ACK (ack=M+1)', desc: 'Client acknowledges. Enters TIME_WAIT (2x MSL = 120s). Connection fully closed.' },
  ];

  const currentSteps = phase === 'teardown' ? teardownSteps : setupSteps;

  const run = async () => {
    setRunning(true);
    setStep(-1);
    for (let i = 0; i < currentSteps.length; i++) {
      await new Promise(r => setTimeout(r, 900));
      setStep(i);
    }
    setRunning(false);
  };

  return (
    <div className="simulation-wrapper" id="sim-tcp-handshake">
      <div className="simulation-header"><span>🤝</span> TCP Connection Lifecycle Simulator</div>
      <div className="simulation-body">
        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
          <button id="btn-phase-setup" className={`btn ${phase === 'setup' ? 'btn-primary' : 'btn-secondary'} btn-sm`} onClick={() => { setPhase('setup'); setStep(-1); }}>3-Way Handshake</button>
          <button id="btn-phase-teardown" className={`btn ${phase === 'teardown' ? 'btn-primary' : 'btn-secondary'} btn-sm`} onClick={() => { setPhase('teardown'); setStep(-1); }}>4-Way Teardown</button>
          <button id="btn-run-tcp" className="btn btn-success btn-sm" onClick={run} disabled={running}>
            {running ? '⏳ Running...' : '▶ Animate'}
          </button>
          <button id="btn-reset-tcp" className="btn btn-secondary btn-sm" onClick={() => { setStep(-1); setRunning(false); }}>↺ Reset</button>
        </div>

        {/* Diagram */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: '16px', alignItems: 'start', marginBottom: '20px' }}>
          {/* Client */}
          <div style={{ textAlign: 'center', padding: '20px', border: '1px solid var(--border-color)', borderRadius: '12px', background: 'rgba(10,22,40,0.7)' }}>
            <div style={{ fontSize: '2.5rem' }}>🖥️</div>
            <div style={{ fontWeight: 700, marginTop: '8px' }}>Client</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--text-muted)' }}>192.168.1.100:12345</div>
            <div style={{ marginTop: '12px', fontSize: '0.78rem', padding: '6px 10px', borderRadius: '6px', background: step >= 0 ? 'rgba(16,185,129,0.1)' : 'rgba(255,255,255,0.04)', border: `1px solid ${step >= 0 ? 'rgba(16,185,129,0.3)' : 'var(--border-color)'}`, color: step >= currentSteps.length - 1 ? 'var(--accent-green)' : step >= 0 ? 'var(--accent-cyan)' : 'var(--text-muted)' }}>
              {step < 0 ? 'CLOSED' : step >= currentSteps.length - 1 ? (phase === 'teardown' ? 'TIME_WAIT' : 'ESTABLISHED') : 'SYN_SENT'}
            </div>
          </div>

          {/* Arrows */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', paddingTop: '24px' }}>
            {currentSteps.map((s, i) => (
              <div key={i} style={{
                padding: '10px 14px', borderRadius: '8px', fontFamily: 'var(--font-mono)', fontSize: '0.78rem',
                fontWeight: 700, opacity: step >= i ? 1 : 0.2, transition: 'all 0.4s ease',
                background: step === i ? `${s.color}22` : 'rgba(10,22,40,0.5)',
                border: `1px solid ${step >= i ? s.color + '66' : 'var(--border-color)'}`,
                color: step >= i ? s.color : 'var(--text-muted)',
                display: 'flex', alignItems: 'center', gap: '8px', textAlign: 'center',
                boxShadow: step === i ? `0 0 14px ${s.color}44` : 'none',
              }}>
                {s.from === 'client' ? <span>→</span> : <span>←</span>}
                <span>{s.label}</span>
                {s.from === 'client' ? <span>→</span> : <span>←</span>}
              </div>
            ))}
          </div>

          {/* Server */}
          <div style={{ textAlign: 'center', padding: '20px', border: '1px solid var(--border-color)', borderRadius: '12px', background: 'rgba(10,22,40,0.7)' }}>
            <div style={{ fontSize: '2.5rem' }}>🖧</div>
            <div style={{ fontWeight: 700, marginTop: '8px' }}>Server</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--text-muted)' }}>10.0.0.5:443 (HTTPS)</div>
            <div style={{ marginTop: '12px', fontSize: '0.78rem', padding: '6px 10px', borderRadius: '6px', background: step >= 1 ? 'rgba(16,185,129,0.1)' : 'rgba(255,255,255,0.04)', border: `1px solid ${step >= 1 ? 'rgba(16,185,129,0.3)' : 'var(--border-color)'}`, color: step >= currentSteps.length - 1 ? 'var(--accent-green)' : step >= 1 ? 'var(--accent-cyan)' : 'var(--text-muted)' }}>
              {step < 1 ? 'LISTEN' : step >= currentSteps.length - 1 ? (phase === 'teardown' ? 'CLOSED' : 'ESTABLISHED') : 'SYN_RCVD'}
            </div>
          </div>
        </div>

        {/* Detail panel */}
        {step >= 0 && (
          <div className="animate-fade-up" style={{ padding: '16px 20px', borderRadius: '10px', background: `${currentSteps[step].color}11`, border: `1px solid ${currentSteps[step].color}44` }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem', color: currentSteps[step].color, marginBottom: '6px' }}>{currentSteps[step].detail}</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{currentSteps[step].desc}</div>
          </div>
        )}
      </div>
    </div>
  );
}

// ======== HTTP REQUEST SIMULATOR ========
function HTTPSimulator() {
  const [url, setUrl] = useState('https://example.com/api/users');
  const [method, setMethod] = useState('GET');
  const [status, setStatus] = useState<number | null>(null);
  const [logs, setLogs] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const simulate = async () => {
    setLoading(true);
    setLogs([]);
    setStatus(null);

    const steps = [
      `[DNS] Resolving hostname: example.com → 93.184.216.34`,
      `[TCP] Initiating 3-way handshake to 93.184.216.34:443`,
      `[TLS] TLS 1.3 handshake — negotiating cipher suite TLS_AES_256_GCM_SHA384`,
      `[TLS] Certificate verified: CN=example.com, O=IANA, Issuer=DigiCert Global CA`,
      `[HTTP] Sending ${method} ${url}`,
      `[HTTP] Headers: Host: example.com, Accept: application/json, User-Agent: CyberNet/1.0`,
      method !== 'GET' ? `[HTTP] Body: { "key": "value" }` : null,
      `[SERVER] Processing request...`,
      `[HTTP] Response: ${method === 'DELETE' ? '204 No Content' : method === 'POST' ? '201 Created' : '200 OK'}`,
      `[HTTP] Content-Type: application/json, Content-Length: 348 bytes`,
      `[HTTP] Response received in 142ms`,
      `[TCP] Connection kept alive (Keep-Alive: timeout=300)`,
    ].filter(Boolean) as string[];

    for (const s of steps) {
      await new Promise(r => setTimeout(r, 300));
      setLogs(prev => [...prev, s]);
    }
    setStatus(method === 'DELETE' ? 204 : method === 'POST' ? 201 : 200);
    setLoading(false);
  };

  const statusColor = (s: number) => s < 300 ? 'var(--accent-green)' : s < 400 ? 'var(--accent-orange)' : 'var(--accent-red)';

  return (
    <div className="simulation-wrapper" id="sim-http">
      <div className="simulation-header"><span>🌍</span> HTTP/S Request Lifecycle Simulator</div>
      <div className="simulation-body">
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '16px', alignItems: 'flex-end' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px', fontFamily: 'var(--font-mono)' }}>Method</label>
            <select id="sel-http-method" className="cyber-select" value={method} onChange={e => setMethod(e.target.value)}>
              {['GET', 'POST', 'PUT', 'DELETE', 'PATCH'].map(m => <option key={m}>{m}</option>)}
            </select>
          </div>
          <div style={{ flex: 1, minWidth: '200px' }}>
            <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px', fontFamily: 'var(--font-mono)' }}>URL</label>
            <input id="input-http-url" className="cyber-input" value={url} onChange={e => setUrl(e.target.value)} />
          </div>
          <button id="btn-send-http" className="btn btn-primary" onClick={simulate} disabled={loading}>
            {loading ? '⏳ Sending...' : '🚀 Send Request'}
          </button>
        </div>

        <div style={{ background: '#011627', borderRadius: '8px', padding: '16px', minHeight: '200px', fontFamily: 'var(--font-mono)', fontSize: '0.78rem', lineHeight: '1.8' }}>
          {logs.map((log, i) => (
            <div key={i} className="animate-fade-up" style={{ color: log.includes('[HTTP]') ? '#7dd3fc' : log.includes('[TLS]') ? '#c4b5fd' : log.includes('[DNS]') ? '#86efac' : log.includes('[SERVER]') ? '#fb923c' : '#94a3b8' }}>
              &gt; {log}
            </div>
          ))}
          {loading && <div style={{ color: 'var(--accent-cyan)', animation: 'pulse 1s infinite' }}>▋</div>}
        </div>

        {status && (
          <div style={{ marginTop: '12px', padding: '12px 16px', borderRadius: '8px', background: `${statusColor(status)}11`, border: `1px solid ${statusColor(status)}44`, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '1.1rem', fontWeight: 700, color: statusColor(status) }}>{status}</span>
            <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{status === 200 ? 'OK — Request successful' : status === 201 ? 'Created — Resource created' : 'No Content — Resource deleted'}</span>
          </div>
        )}
      </div>
    </div>
  );
}

const topics = [
  { id: 'tcp', title: 'TCP', icon: '🔒', simulation: 'tcp', content: `TCP (Transmission Control Protocol) is a connection-oriented, reliable transport protocol. Before any data is exchanged, a connection is established via the three-way handshake. TCP guarantees delivery through acknowledgments, retransmission, and sequencing.

**TCP Header Fields:**
- Source/Destination Port (16-bit each): Identifies processes
- Sequence Number: Position of first byte in segment
- Acknowledgment Number: Next expected byte from peer
- Flags: SYN, ACK, FIN, RST, PSH, URG
- Window Size: Receiver's buffer size (flow control)
- Checksum: Error detection

**TCP States:** CLOSED → LISTEN → SYN_SENT → SYN_RECEIVED → ESTABLISHED → FIN_WAIT_1 → FIN_WAIT_2 → TIME_WAIT → CLOSED

**TCP Features:** Reliable delivery, ordered data, flow control, congestion control, full duplex, error detection.`,
    keyPoints: ['TCP guarantees ordered, reliable delivery', 'Sequence numbers track byte position', 'ACK = next expected byte (cumulative)', 'PSH flag: deliver to application immediately', 'RST: abrupt connection reset (firewall blocks)', 'TIME_WAIT: 2MSL (120s) to catch late packets', 'TCP uses port numbers 0–65535']
  },
  { id: 'udp', title: 'UDP', icon: '⚡', content: `UDP (User Datagram Protocol) is a connectionless, unreliable transport protocol. No handshake, no ACKs, no retransmission. It's lightweight and fast.

**When to use UDP:**
- VoIP/Video: Real-time, a lost packet is better skipped than retransmitted
- DNS: Short query/response, low overhead needed
- DHCP: Broadcast-based, TCP can't be used pre-IP
- Gaming: Latency more important than reliability
- Streaming: App-level buffering handles loss

**UDP Header (only 8 bytes):** Source Port, Destination Port, Length, Checksum.

**UDP "Reliability" Pattern:** Applications can implement their own reliability on top of UDP — this is how QUIC (HTTP/3) works! It gives more control to the application layer.`,
    keyPoints: ['UDP header: only 8 bytes (vs TCP 20+ bytes min)', 'No connection setup: first packet can carry data', 'Applications handle reliability if needed', 'DNS primarily UDP/53, TCP/53 for large responses', 'QUIC: Google\'s UDP-based reliable transport (HTTP/3)', 'Works well on networks with low packet loss', 'UDP bandwidth rate easily saturates links']
  },
  { id: 'handshake', title: 'TCP 3-Way Handshake', icon: '🤝', simulation: 'tcp', content: `The TCP three-way handshake establishes a reliable connection before data transmission.

**Step 1 — SYN (Synchronize):**
Client sends a SYN segment with a random Initial Sequence Number (ISN). This notifies the server the client wants to connect and shares its starting sequence number.

**Step 2 — SYN-ACK:**
Server responds with SYN=1, ACK=1. ACK acknowledges the client's SYN (client_ISN+1). SYN includes the server's own ISN. Server enters SYN_RECEIVED state.

**Step 3 — ACK:**
Client sends ACK acknowledging the server's SYN (server_ISN+1). Both sides are now ESTABLISHED. Data can flow.

**Why random ISN?** Prevents TCP sequence prediction attacks. RFC 793 specifies ISN selection.

**SYN Flood Attack:** Attacker sends many SYN packets with spoofed IPs. Server holds half-open connections until timeout. Mitigated with SYN cookies.`,
    keyPoints: ['SYN flood: fill server\'s connection queue', 'SYN cookies: eliminate state storage (DoS protection)', '4-way teardown: FIN, ACK, FIN, ACK', 'RST terminates without formal teardown', 'ISN randomization prevents sequence attacks', 'Established state = bidirectional data flow', 'Half-open scan (nmap -sS): SYN only, no ACK']
  },
  { id: 'flow', title: 'Flow & Congestion Control', icon: '📊', content: `**Flow Control:** Prevents the sender from overwhelming the receiver's buffer. Uses the TCP **Window Size** field.

- Receiver advertises how much buffer space it has
- Sender limits unacknowledged data to the window size
- Zero window: receiver tells sender to stop

**Sliding Window:** Allows multiple segments in-flight simultaneously (pipelining), increasing throughput.

**Congestion Control:** Prevents overwhelming the network (not just the receiver).

**Phases:**
1. **Slow Start:** Begin with cwnd=1 MSS, double each RTT until threshold or loss
2. **Congestion Avoidance:** After threshold, increase cwnd by 1 MSS per RTT (linear)
3. **Fast Retransmit:** 3 duplicate ACKs → retransmit without waiting for timeout
4. **Fast Recovery:** After fast retransmit, halve cwnd (don't go back to slow start)

**Algorithms:** TCP Reno, TCP Cubic (Linux default), TCP BBR (Google).`,
    keyPoints: ['Receive Window (rwnd): flow control', 'Congestion Window (cwnd): network control', 'Effective window = min(rwnd, cwnd)', 'ssthresh: slow start threshold', 'Nagle algorithm: aggregates small segments', 'Delayed ACK: waits up to 200ms to batch ACKs', 'ECN: explicit congestion notification bits']
  },
  { id: 'ports', title: 'Ports & Sockets', icon: '🔌', content: `A **port** is a 16-bit number (0–65535) that identifies a specific process on a host. Combined with an IP address, it forms a **socket**.

**Port Ranges:**
- **Well-Known Ports (0–1023):** Assigned by IANA. HTTP=80, HTTPS=443, SSH=22, DNS=53, FTP=20/21
- **Registered Ports (1024–49151):** Registered but not reserved. MySQL=3306, Redis=6379
- **Ephemeral/Dynamic (49152–65535):** Temporary client-side ports assigned by OS

**Socket = (Protocol, Local IP, Local Port, Remote IP, Remote Port)**

A server listening on port 80 can handle thousands of simultaneous connections — each is a unique TCP socket 4-tuple.

**netstat -an** shows all listening ports and established connections.`,
    keyPoints: ['Socket uniquely identifies a TCP connection', 'Server binds to a port; client gets ephemeral port', 'Multiple clients → same server port = OK (unique socket)', 'Port scanning: nmap discovers open ports', 'UDP ports are stateless; no connection tracking', '/etc/services: maps port names to numbers', 'IANA port assignments: iana.org/assignments/service-names-port-numbers']
  },
  { id: 'http', title: 'HTTP / HTTPS', icon: '🌐', simulation: 'http', content: `**HTTP (Hypertext Transfer Protocol):** Application-layer protocol for web communication. Stateless request-response protocol.

**HTTP/1.1:** Persistent connections, chunked transfer. One request at a time per connection.
**HTTP/2:** Multiplexing, header compression (HPACK), server push. Multiple requests over one TCP connection.
**HTTP/3:** Based on QUIC (UDP). Eliminates head-of-line blocking. Faster handshake.

**HTTP Methods:** GET (retrieve), POST (create), PUT (update), DELETE (remove), PATCH (partial update), HEAD (headers only), OPTIONS (CORS preflight).

**Status Codes:**
- 1xx: Informational (100 Continue)
- 2xx: Success (200 OK, 201 Created, 204 No Content)
- 3xx: Redirect (301 Moved, 302 Found, 304 Not Modified)
- 4xx: Client Error (400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found)
- 5xx: Server Error (500 Internal Server Error, 502 Bad Gateway, 503 Service Unavailable)

**HTTPS = HTTP + TLS.** Port 443. TLS certificate provides authentication, encryption, integrity.`,
    keyPoints: ['HTTP is stateless — cookies maintain sessions', 'HSTS: forces HTTPS for a domain', 'CORS: browser security for cross-origin requests', 'Cache-Control headers manage caching', 'Content-Type header specifies data format', 'HTTPS prevents eavesdropping and MITM', 'Certificate Pinning: prevents rogue certs']
  },
  { id: 'dns', title: 'DNS Deep Dive', icon: '📖', content: `DNS translates domain names (google.com) to IP addresses. It's hierarchical and distributed — no single server knows everything.

**DNS Resolution Process:**
1. Browser checks local DNS cache
2. Query goes to OS resolver cache
3. OS queries configured recursive resolver (usually ISP or 8.8.8.8)
4. Recursive resolver checks its cache
5. If not cached: queries Root server → TLD server (.com) → Authoritative server
6. Returns IP, cached with TTL

**Key DNS Record Types:**
| Record | Purpose | Example |
|---|---|---|
| A | IPv4 address | google.com → 142.250.80.46 |
| AAAA | IPv6 address | google.com → 2404:6800::4001 |
| CNAME | Alias | www → mysite.com |
| MX | Mail server | gmail.com → smtp.google.com |
| TXT | SPF, DKIM, verification | "v=spf1 include:... ~all" |
| NS | Nameserver | google.com → ns1.google.com |
| PTR | Reverse lookup | 142.250.80.46 → google.com |

**DNS attacks:** Cache poisoning, DNS tunneling, NXDOMAIN attacks, DNS amplification DDoS.`,
    keyPoints: ['dig, nslookup: DNS query tools', 'Short TTL: faster updates, more DNS queries', '/etc/hosts: local override (checked before DNS)', 'DNSSEC: signs DNS responses cryptographically', 'DNS over HTTPS (DoH): encrypted DNS', 'DNS over TLS (DoT): port 853', 'Split-horizon DNS: different answers inside/outside firewall']
  },
  { id: 'email', title: 'Email Protocols', icon: '📧', content: `Email uses multiple protocols for different functions.

**SMTP (Simple Mail Transfer Protocol) — Port 25/587/465:**
- Sends mail from client to server, and between mail servers
- SMTP AUTH on port 587 (submission): authenticated clients
- SMTPS on port 465: SMTP over TLS

**IMAP (Internet Message Access Protocol) — Port 143/993:**
- Retrieves email while keeping it on server
- Supports folders, flags, synchronization across devices
- IMAPS: port 993 (TLS)

**POP3 (Post Office Protocol) — Port 110/995:**
- Downloads email and (usually) deletes from server
- Simple, works offline
- Less common now (IMAP preferred)

**Email Security:**
- SPF: Specifies authorized sending IPs
- DKIM: Cryptographically signs emails
- DMARC: Policy enforcement for SPF/DKIM failures
- S/MIME: End-to-end email encryption`,
    keyPoints: ['SMTP: sending only', 'IMAP: server-side storage, multi-device sync', 'POP3: downloads and removes from server', 'SPF + DKIM + DMARC: anti-spoofing trio', 'Email header: From, To, Date, Message-ID, Received', 'Open relay: SMTP server forwarding without auth (abuse)', 'Email phishing: spoofed From headers (check envelope-from)']
  },
  { id: 'ssh', title: 'SSH & Secure Channels', icon: '🔐', content: `**SSH (Secure Shell):** Encrypted replacement for Telnet. Port 22. Provides confidentiality, integrity, and authentication.

**SSH Features:**
- Remote shell access
- File transfer (SCP, SFTP)
- Port forwarding (tunneling)
- Key-based authentication (preferred over passwords)

**SSH Authentication Methods:**
1. Password (vulnerable to brute force)
2. Public key (ed25519, RSA 4096-bit)
3. Certificate-based (SSH CA)
4. GSSAPI/Kerberos

**SSH Key Pair:**
- Private key: stays on client, never shared
- Public key: placed on server in ~/.ssh/authorized_keys
- Server verifies: can you prove you have the private key?

**Telnet:** Unencrypted, plaintext. Credentials visible in packet capture. **Never use on production systems.**

**Port Forwarding:** SSH tunnels can forward local/remote ports through encrypted channels — useful for secure access to internal services.`,
    keyPoints: ['ssh-keygen -t ed25519: generate ED25519 key pair', 'Fail2Ban: blocks repeated failed SSH logins', 'AllowUsers, DenyUsers: SSH config restrictions', 'Port 22 default — attackers scan this; change it', 'SSH multiplexing: reuse connections (ControlMaster)', 'SCP: secure copy (deprecated, use SFTP/rsync)', 'Jump host (-J): SSH proxy through bastion']
  },
  { id: 'tls', title: 'TLS & Secure Web', icon: '🛡️', content: `**TLS (Transport Layer Security)** provides encrypted, authenticated communication over the Internet. HTTPS = HTTP over TLS.

**TLS 1.3 Handshake (simplified):**
1. Client Hello: supported cipher suites, random, supported groups
2. Server Hello: chosen cipher, random, certificate, key share
3. Client verifies certificate (chain of trust to trusted CA)
4. Key exchange: ECDHE generates shared secret
5. Both sides derive session keys and switch to encrypted comm

**What TLS Provides:**
- **Confidentiality**: AES-256-GCM encryption
- **Integrity**: HMAC/AEAD prevents tampering
- **Authentication**: PKI certificate verifies server identity
- **Forward Secrecy** (TLS 1.3): Compromise of server key doesn't expose past traffic

**Common Vulnerabilities:**
- POODLE: SSL 3.0 downgrade attack
- BEAST: CBC mode attack (TLS 1.0)
- HEARTBLEED: OpenSSL memory leak bug
- CRIME/BREACH: Compression oracle attacks`,
    keyPoints: ['TLS 1.2 still common, TLS 1.3 preferred', 'Cipher suite: key exchange + auth + encryption + MAC', 'Certificate chain: leaf → intermediate → root CA', 'SNI: Server Name Indication (hostname in ClientHello)', 'HSTS prevents downgrade to HTTP', 'Certificate pinning: app-level certificate validation', 'mTLS: mutual TLS, both parties authenticate']
  },
];

export default function SectionC() {
  const [activeTopic, setActiveTopic] = useState(topics[0]);
  const [showSim, setShowSim] = useState(false);

  return (
    <div className="section-page">
      <div className="container">
        <div className="section-header animate-fade-up">
          <div className="section-tag"><span>📅</span> Day 3–4 &nbsp;·&nbsp; Section C</div>
          <h1 className="section-title">Transport & Application Layer</h1>
          <p className="section-desc">
            Master TCP/UDP, the three-way handshake, application protocols, and how TLS
            secures modern web communication from end to end.
          </p>
        </div>

        <div className="topic-nav animate-fade-up">
          {topics.map(t => (
            <button key={t.id} id={`btn-topic-c-${t.id}`} className={`topic-btn ${activeTopic.id === t.id ? 'active' : ''}`}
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
            <div className="topic-body">
              {activeTopic.content.split('\n').map((para, i) => (
                para.trim() ? (
                  <p key={i} dangerouslySetInnerHTML={{ __html: para.replace(/\*\*(.+?)\*\*/g, '<strong style="color:var(--text-primary)">$1</strong>') }} />
                ) : <br key={i} />
              ))}
            </div>

            {activeTopic.simulation && (
              <div style={{ marginBottom: '8px' }}>
                <button id={`btn-sim-c-${activeTopic.id}`} className="btn btn-primary" onClick={() => setShowSim(!showSim)}>
                  {showSim ? '🔼 Hide Simulation' : '⚡ Launch Interactive Simulation'}
                </button>
              </div>
            )}

            {showSim && activeTopic.simulation === 'tcp' && <TCPHandshakeSimulation />}
            {showSim && activeTopic.simulation === 'http' && <HTTPSimulator />}

            {/* Always show TCP for handshake topic */}
            {activeTopic.id === 'handshake' && <TCPHandshakeSimulation />}
            {activeTopic.id === 'http' && !showSim && <HTTPSimulator />}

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

          {/* Port reference table */}
          {activeTopic.id === 'ports' && (
            <div className="glass-card" style={{ padding: '28px' }}>
              <h3 style={{ color: 'var(--accent-cyan)', fontSize: '1rem', marginBottom: '16px', fontFamily: 'var(--font-mono)' }}>// WELL-KNOWN PORT REFERENCE</h3>
              <div style={{ overflowX: 'auto' }}>
                <table className="cyber-table">
                  <thead><tr><th>Port</th><th>Protocol</th><th>Service</th><th>Notes</th></tr></thead>
                  <tbody>
                    {[['20/21','TCP','FTP','Data/Control - unencrypted'],['22','TCP','SSH/SFTP','Encrypted shell & file transfer'],['23','TCP','Telnet','Unencrypted - NEVER use'],['25','TCP','SMTP','Mail relay between servers'],['53','UDP/TCP','DNS','UDP for queries, TCP for zone xfer'],['67/68','UDP','DHCP','Server/Client ports'],['80','TCP','HTTP','Unencrypted web'],['110','TCP','POP3','Download email from server'],['143','TCP','IMAP','Sync email with server'],['443','TCP','HTTPS','Encrypted web (TLS)'],['445','TCP','SMB','Windows file sharing'],['514','UDP','Syslog','Remote logging'],['587','TCP','SMTP Submission','Auth email send (STARTTLS)'],['993','TCP','IMAPS','IMAP over TLS'],['995','TCP','POP3S','POP3 over TLS'],['3306','TCP','MySQL','Database'],['3389','TCP','RDP','Remote Desktop Protocol'],['5432','TCP','PostgreSQL','Database'],['6379','TCP','Redis','Cache/DB'],['8080','TCP','HTTP Alt','Dev/proxy server'],].map(row => (
                      <tr key={row[0]}>{row.map((c,i)=><td key={i}>{c}</td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
