import { useState } from 'react';

// ======== FIREWALL RULE TESTER ========
function FirewallSimulator() {
  const [srcIP, setSrcIP] = useState('192.168.1.50');
  const [dstIP, setDstIP] = useState('10.0.0.80');
  const [dstPort, setDstPort] = useState('443');
  const [protocol, setProtocol] = useState('TCP');
  const [result, setResult] = useState<{ action: string; rule: string; color: string } | null>(null);

  const rules = [
    { id: 1, action: 'ALLOW', srcZone: 'ANY', dstZone: 'ANY', srcIP: '10.0.0.0/8', dstIP: 'ANY', port: 'ANY', proto: 'ANY', desc: 'Allow all from internal 10.0.0.0/8' },
    { id: 2, action: 'ALLOW', srcZone: 'ANY', dstZone: 'ANY', srcIP: '192.168.0.0/16', dstIP: 'ANY', port: '80,443', proto: 'TCP', desc: 'Allow LAN web traffic (HTTP/S)' },
    { id: 3, action: 'ALLOW', srcZone: 'ANY', dstZone: 'ANY', srcIP: '192.168.0.0/16', dstIP: 'ANY', port: '22', proto: 'TCP', desc: 'Allow LAN SSH outbound' },
    { id: 4, action: 'DENY', srcZone: 'ANY', dstZone: 'ANY', srcIP: '0.0.0.0/0', dstIP: 'ANY', port: '23', proto: 'TCP', desc: 'Block Telnet everywhere' },
    { id: 5, action: 'DENY', srcZone: 'ANY', dstZone: 'ANY', srcIP: '0.0.0.0/0', dstIP: 'ANY', port: '4444,8888,1234', proto: 'ANY', desc: 'Block common malware ports' },
    { id: 6, action: 'ALLOW', srcZone: 'ANY', dstZone: 'ANY', srcIP: '0.0.0.0/0', dstIP: 'ANY', port: '53', proto: 'UDP', desc: 'Allow DNS queries' },
    { id: 7, action: 'DENY', srcZone: 'ANY', dstZone: 'ANY', srcIP: '0.0.0.0/0', dstIP: 'ANY', port: 'ANY', proto: 'ANY', desc: 'Default DENY all (implicit)' },
  ];

  const ipToInt = (ip: string) => ip.split('.').reduce((a, b) => (a << 8) + parseInt(b), 0) >>> 0;

  const matchesNet = (ip: string, net: string) => {
    if (net === 'ANY') return true;
    if (!net.includes('/')) return ip === net;
    const [netAddr, cidr] = net.split('/');
    const mask = cidr === '0' ? 0 : (0xFFFFFFFF << (32 - parseInt(cidr))) >>> 0;
    return ((ipToInt(ip) & mask) >>> 0) === ((ipToInt(netAddr) & mask) >>> 0);
  };

  const matchesPort = (port: string, rulePort: string) => {
    if (rulePort === 'ANY') return true;
    return rulePort.split(',').includes(port);
  };

  const testPacket = () => {
    for (const rule of rules) {
      const srcMatch = matchesNet(srcIP, rule.srcIP);
      const portMatch = matchesPort(dstPort, rule.port);
      const protoMatch = rule.proto === 'ANY' || rule.proto === protocol;
      if (srcMatch && portMatch && protoMatch) {
        setResult({
          action: rule.action,
          rule: `Rule #${rule.id}: ${rule.desc}`,
          color: rule.action === 'ALLOW' ? 'var(--accent-green)' : 'var(--accent-red)',
        });
        return;
      }
    }
    setResult({ action: 'DENY', rule: 'Rule #7: Default implicit deny', color: 'var(--accent-red)' });
  };

  return (
    <div className="simulation-wrapper" id="sim-firewall">
      <div className="simulation-header"><span>🔥</span> Stateful Firewall Rule Tester</div>
      <div className="simulation-body">
        <div style={{ overflowX: 'auto', marginBottom: '20px' }}>
          <table className="cyber-table">
            <thead><tr><th>#</th><th>Action</th><th>Source IP</th><th>Dst Port</th><th>Proto</th><th>Description</th></tr></thead>
            <tbody>
              {rules.map(r => (
                <tr key={r.id}>
                  <td>{r.id}</td>
                  <td><span className={r.action === 'ALLOW' ? 'rule-action-allow' : 'rule-action-deny'}>{r.action}</span></td>
                  <td>{r.srcIP}</td>
                  <td>{r.port}</td>
                  <td>{r.proto}</td>
                  <td style={{ fontFamily: 'inherit', color: 'var(--text-secondary)', fontSize: '0.82rem' }}>{r.desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'flex-end', marginBottom: '16px' }}>
          {[
            { label: 'Source IP', val: srcIP, set: setSrcIP, id: 'fw-src' },
            { label: 'Destination IP', val: dstIP, set: setDstIP, id: 'fw-dst' },
            { label: 'Dst Port', val: dstPort, set: setDstPort, id: 'fw-port' },
          ].map(f => (
            <div key={f.id} style={{ minWidth: '160px' }}>
              <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px', fontFamily: 'var(--font-mono)' }}>{f.label}</label>
              <input id={`input-${f.id}`} className="cyber-input" value={f.val} onChange={e => f.set(e.target.value)} />
            </div>
          ))}
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px', fontFamily: 'var(--font-mono)' }}>Protocol</label>
            <select id="sel-fw-proto" className="cyber-select" value={protocol} onChange={e => setProtocol(e.target.value)}>
              <option>TCP</option><option>UDP</option><option>ICMP</option>
            </select>
          </div>
          <button id="btn-test-packet" className="btn btn-primary" onClick={testPacket}>🔍 Test Packet</button>
        </div>

        {result && (
          <div className={`animate-fade`} style={{ padding: '16px 20px', borderRadius: '10px', background: `${result.color}11`, border: `2px solid ${result.color}44`, display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '1.5rem' }}>{result.action === 'ALLOW' ? '✅' : '🚫'}</span>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 900, color: result.color }}>{result.action}</span>
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{result.rule}</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Packet: {protocol} {srcIP} → {dstIP}:{dstPort}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ======== VPN TUNNEL VISUALIZATION ========
function VPNDemo() {
  const [vpnOn, setVpnOn] = useState(false);
  const [step, setStep] = useState(-1);
  const [running, setRunning] = useState(false);

  const noVpnSteps = [
    { msg: 'Browser → HTTP GET http://bank.com/account', color: 'var(--accent-orange)', tag: 'PLAINTEXT' },
    { msg: 'ISP router: sees full request content and destination', color: 'var(--accent-red)', tag: 'EXPOSED' },
    { msg: 'Attacker on network: captures credentials and cookies', color: 'var(--accent-red)', tag: 'INTERCEPTED' },
    { msg: 'Bank server receives request (maybe)', color: 'var(--text-muted)', tag: 'UNRELIABLE' },
  ];

  const vpnSteps = [
    { msg: 'VPN client connects to VPN server via TLS/IKEv2 handshake', color: 'var(--accent-cyan)', tag: 'HANDSHAKE' },
    { msg: 'Session keys derived: AES-256-GCM + HMAC-SHA256', color: 'var(--accent-purple)', tag: 'KEY_EXCHANGE' },
    { msg: 'Browser request encrypted: [ENCR: 7a3f2c...] → VPN server', color: 'var(--accent-green)', tag: 'ENCRYPTED' },
    { msg: 'ISP sees only: traffic → VPN_IP:443 — content is unreadable ciphertext', color: 'var(--accent-green)', tag: 'HIDDEN' },
    { msg: 'VPN server decrypts, forwards to bank.com on your behalf', color: 'var(--accent-cyan)', tag: 'FORWARDED' },
    { msg: '✅ Bank sees VPN server IP (not yours). Full privacy from local network.', color: 'var(--accent-green)', tag: 'PRIVATE' },
  ];

  const currentSteps = vpnOn ? vpnSteps : noVpnSteps;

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
    <div className="simulation-wrapper" id="sim-vpn">
      <div className="simulation-header"><span>🔒</span> VPN Tunnel vs. No VPN Interactive Demo</div>
      <div className="simulation-body">
        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
          <button id="btn-vpn-off" className={`btn ${!vpnOn ? 'btn-danger' : 'btn-secondary'} btn-sm`} onClick={() => { setVpnOn(false); setStep(-1); }}>☠️ No VPN</button>
          <button id="btn-vpn-on" className={`btn ${vpnOn ? 'btn-success' : 'btn-secondary'} btn-sm`} onClick={() => { setVpnOn(true); setStep(-1); }}>🔒 VPN Active</button>
          <button id="btn-run-vpn" className="btn btn-primary btn-sm" onClick={run} disabled={running}>▶ Animate Traffic</button>
          <button className="btn btn-secondary btn-sm" onClick={() => { setStep(-1); setRunning(false); }}>↺ Reset</button>
        </div>

        {/* Network diagram */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px', background: 'rgba(1,11,23,0.7)', borderRadius: '10px', marginBottom: '20px', flexWrap: 'wrap', justifyContent: 'center' }}>
          {(['🖥️\nYour PC', vpnOn ? '🔒\nVPN Client' : null, '📡\nLocal Network', vpnOn ? '🌐\nVPN Server' : null, '🦹\nISP + Attacker', '🏦\nBank Server'].filter(Boolean) as string[]).map((node, i, arr) => (
            <>
              <div key={i} style={{ textAlign: 'center', padding: '10px 14px', minWidth: '80px', borderRadius: '8px', border: `1px solid ${vpnOn && (i === 1 || i === 3) ? 'rgba(16,185,129,0.4)' : !vpnOn && i === 2 ? 'rgba(239,68,68,0.4)' : 'var(--border-color)'}`, background: vpnOn && (i === 1 || i === 3) ? 'rgba(16,185,129,0.08)' : 'rgba(10,22,40,0.7)' }}>
                {node.split('\n').map((l, j) => <div key={j} style={{ fontSize: j === 0 ? '1.5rem' : '0.72rem', color: j === 0 ? 'inherit' : 'var(--text-muted)' }}>{l}</div>)}
              </div>
              {i < arr.length - 1 && (
                <div style={{ color: vpnOn ? 'var(--accent-green)' : 'var(--accent-red)', fontSize: '1.2rem' }}>
                  {vpnOn ? '🔒→' : '→'}
                </div>
              )}
            </>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {currentSteps.slice(0, step + 1).map((s, i) => (
            <div key={i} className="animate-fade-up" style={{ display: 'flex', gap: '10px', alignItems: 'center', padding: '10px 16px', borderRadius: '8px', background: `${s.color}0d`, borderLeft: `3px solid ${s.color}` }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: s.color, background: `${s.color}22`, padding: '2px 6px', borderRadius: '4px', font: 'bold', minWidth: '80px', textAlign: 'center' }}>{s.tag}</span>
              <span style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>{s.msg}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ======== IDS/IPS SIGNATURE DEMO ========
function IDSDemo() {
  const [log, setLog] = useState<Array<{ pkt: string; alert: string; severity: string; action: string }>>([]);
  const [running, setRunning] = useState(false);

  const signatures = [
    { pattern: 'nmap', desc: 'Port scan detected', severity: 'MEDIUM', action: 'ALERT' },
    { pattern: 'UNION SELECT', desc: 'SQL Injection attempt', severity: 'HIGH', action: 'BLOCK' },
    { pattern: '<script>', desc: 'XSS attempt in HTTP body', severity: 'HIGH', action: 'BLOCK' },
    { pattern: '/etc/passwd', desc: 'LFI (Local File Inclusion)', severity: 'CRITICAL', action: 'BLOCK' },
    { pattern: '../..', desc: 'Path Traversal attempt', severity: 'HIGH', action: 'BLOCK' },
    { pattern: 'cmd.exe', desc: 'Windows command injection', severity: 'CRITICAL', action: 'BLOCK' },
  ];

  const packets = [
    'GET /index.html HTTP/1.1',
    'GET /search?q=UNION SELECT * FROM users HTTP/1.1',
    'GET /page?name=<script>alert(1)</script> HTTP/1.1',
    'GET /products?id=3 HTTP/1.1',
    'GET /file?path=../../../etc/passwd HTTP/1.1',
    'POST /login username=admin&password=123 HTTP/1.1',
    'SYN SYN SYN SYN SYN (nmap port scan detected)',
    'GET /shell?cmd=cmd.exe%20/c%20whoami HTTP/1.1',
  ];

  const simulate = async () => {
    setRunning(true);
    setLog([]);
    for (const pkt of packets) {
      await new Promise(r => setTimeout(r, 550));
      const match = signatures.find(s => pkt.toLowerCase().includes(s.pattern.toLowerCase()));
      setLog(prev => [...prev, {
        pkt: pkt.length > 55 ? pkt.slice(0, 52) + '...' : pkt,
        alert: match ? match.desc : 'No signature match',
        severity: match ? match.severity : 'INFO',
        action: match ? match.action : 'PASS',
      }]);
    }
    setRunning(false);
  };

  const severityColor = (s: string) => ({ CRITICAL: '#ef4444', HIGH: '#f97316', MEDIUM: '#f59e0b', INFO: '#10b981' }[s] || '#94a3b8');

  return (
    <div className="simulation-wrapper" id="sim-ids">
      <div className="simulation-header"><span>🚨</span> IDS/IPS Signature Detection Engine</div>
      <div className="simulation-body">
        <button id="btn-run-ids" className="btn btn-primary" onClick={simulate} disabled={running} style={{ marginBottom: '16px' }}>
          {running ? '⏳ Analyzing traffic...' : '▶ Run Traffic Analysis'}
        </button>
        {log.length > 0 && (
          <div style={{ overflowX: 'auto' }}>
            <table className="cyber-table">
              <thead><tr><th>Packet Snippet</th><th>Alert</th><th>Severity</th><th>Action</th></tr></thead>
              <tbody>
                {log.map((l, i) => (
                  <tr key={i} className="animate-fade-up">
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.77rem', maxWidth: '260px', overflow: 'hidden' }}>{l.pkt}</td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>{l.alert}</td>
                    <td><span style={{ color: severityColor(l.severity), fontWeight: 700, fontSize: '0.78rem' }}>{l.severity}</span></td>
                    <td><span className={l.action === 'BLOCK' ? 'rule-action-deny' : l.action === 'ALERT' ? 'tag tag-orange' : 'rule-action-allow'}>{l.action}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

const topics = [
  { id: 'firewalls', title: 'Firewalls & ACLs', icon: '🔥', simulation: 'firewall', content: `A firewall filters network traffic based on predefined rules — the first line of defense.

**Packet Filtering Firewall (Stateless):**
Inspects individual packets against ACL rules. Does NOT track connection state. Fast but limited. Example: router ACLs.

**Stateful Firewall:**
Tracks the state of TCP connections (SYN→SYN-ACK→ACK). Allows return traffic automatically for established connections. Cannot see inside encrypted payloads.

**Next-Generation Firewall (NGFW):**
Adds application awareness (Layer 7), intrusion prevention (IPS), SSL/TLS inspection, user-identity-based rules, URL filtering, and threat intelligence feeds. Examples: Palo Alto, Fortinet, Cisco FTD.

**ACL (Access Control List):**
Ordered list of permit/deny rules. Processed top-to-bottom, stops at first match. Implicit deny-all at the end. Standard ACLs: source IP only. Extended ACLs: source, destination, port, protocol.`,
    keyPoints: ['Stateful tracks sessions; stateless matches single packets', 'NGFW: app-ID, user-ID, URL categories, SSL inspection', 'Default deny posture: deny all, permit by exception', 'Zone-based firewall: policies between security zones', 'Implicit deny: always last rule (not visible)', 'Reflexive ACLs: stateful-like for standard ACLs', 'Firewall does NOT replace encryption'] },

  { id: 'ids', title: 'IDS & IPS', icon: '🚨', simulation: 'ids', content: `**IDS (Intrusion Detection System):** Monitors network traffic or host activity for suspicious patterns and generates alerts. Passive — does not block traffic.

**IPS (Intrusion Prevention System):** Inline device that can actively block or drop malicious traffic based on detected patterns. Must be in the traffic path.

**Detection Methods:**
- **Signature-Based:** Matches known attack patterns (like antivirus). Fast, low false positives, useless against unknown attacks. (Snort, Suricata rules)
- **Anomaly-Based:** Builds a baseline of "normal" and alerts on deviations. Detects zero-days but high false positives.
- **Behavioral:** Watches for sequences of suspicious behavior (rarely triggering alone).

**HIDS vs NIDS:** Host-based (monitors OS/logs/files) vs Network-based (monitors traffic on segment).

**Snort:** Most popular open-source NIDS/IPS. Rule syntax: alert tcp any any → any 80 (msg:"HTTP access"; sid:1000001;)`,
    keyPoints: ['IDS alerts; IPS blocks (inline)', 'False positive: legitimate traffic flagged as attack', 'False negative: real attack missed', 'Snort/Suricata: open-source NIDS/IPS', 'OSSEC/Wazuh: popular open-source HIDS', 'Tuning rules reduces false positive rate', 'IPS failure = loss of connectivity (fail-open vs fail-closed)'] },

  { id: 'siem', title: 'SIEM Basics', icon: '📊', content: `**SIEM (Security Information and Event Management):** Centralized platform that aggregates, correlates, and analyzes log data from across the infrastructure.

**SIEM Functions:**
- **Log Aggregation:** Collects logs from firewalls, IDS/IPS, servers, endpoints, cloud services
- **Normalization:** Converts heterogeneous log formats to a common schema
- **Correlation:** Links related events across time and systems (e.g., failed login → lateral movement → data exfiltration)
- **Alerting:** Triggers alerts when correlated events match a rule
- **Retention:** Stores logs for compliance (PCI-DSS: 1 year, HIPAA: 6 years)
- **Forensics:** Search and replay events for incident investigation

**Popular SIEMs:** Splunk, IBM QRadar, Microsoft Sentinel, Elastic SIEM, LogRhythm.

**Key Metrics:** MTTD (Mean Time to Detect), MTTR (Mean Time to Respond).`,
    keyPoints: ['SIEM = centralized visibility across all security tools', 'SOAR: Security Orchestration, Automation, Response (automates playbooks)', 'Use case: detect impossible travel (login from two countries simultaneously)', 'Syslog: protocol for log forwarding (UDP 514, TCP 514/601)', 'Log sources: firewall, AD, DNS, web proxy, endpoint', 'SOC: team of analysts who use SIEM to investigate alerts', 'Alert fatigue: too many false positives → analysts ignore real alerts'] },

  { id: 'vpn', title: 'VPNs & IPsec', icon: '🔒', simulation: 'vpn', content: `**VPN (Virtual Private Network):** Creates an encrypted tunnel over a public network, providing confidentiality, integrity, and authentication.

**VPN Types:**
- **Site-to-Site VPN:** Connects two networks permanently (HQ to branch). IPsec tunnel mode.
- **Remote Access VPN:** Individual users connect to corporate network (IPsec IKEv2, SSL/TLS).
- **SSL/TLS VPN:** Uses web browser or lightweight client. Easier to deploy through firewalls.
- **MPLS VPN:** Carrier-provided private WAN (Layer 3 MPLS VPN via BGP).

**IPsec:**
- **IKE (Internet Key Exchange):** Negotiates security association and keys (Phase 1: auth; Phase 2: data encryption)
- **AH (Authentication Header):** Integrity and authentication, no encryption
- **ESP (Encapsulating Security Payload):** Encryption + integrity + auth. Most used.
- **Transport Mode:** Encrypts payload only (host-to-host)
- **Tunnel Mode:** Encrypts entire packet + new IP header (site-to-site VPN)

**WireGuard:** Modern VPN protocol. Simpler (4000 lines vs 400,000 for OpenVPN). Faster. Uses ChaCha20 + Curve25519.`,
    keyPoints: ['Split tunneling: only corporate traffic through VPN', 'Full tunnel: ALL traffic through VPN (default for corporate)', 'VPN does NOT make you anonymous (VPN provider logs)', 'IKEv2/IPsec: standard, fast, used by mobile clients', 'OpenVPN: open-source, SSL/TLS based, port 1194 UDP', 'WireGuard: modern, minimal, fast (kernel-level)', 'Zero Trust: VPN is giving way to ZTNA (Zero Trust Network Access)'] },

  { id: 'dmz', title: 'DMZ & Network Segmentation', icon: '🏗️', content: `**DMZ (Demilitarized Zone):** A network segment that sits between the internal trusted network and the untrusted Internet. Hosts public-facing services (web servers, mail servers, DNS servers) that need to be reachable from the Internet.

**DMZ Design:**
- Dual-firewall DMZ: Two separate firewalls — outer (Internet→DMZ) and inner (DMZ→LAN). Most secure.
- Single-firewall DMZ: One firewall with three interfaces. Simpler but riskier.

**Network Segmentation Benefits:**
- Limits blast radius of a breach
- Isolates sensitive systems (payment servers, SCADA)
- Enables granular access control
- Simplifies compliance (PCI-DSS requires cardholder data isolation)

**Microsegmentation:** Segmentation at the workload level (VM, container). Software-defined. Key for Zero Trust.

**VLAN Segmentation:** Layer 2 segmentation within a campus. Requires L3 routing for communication between segments.`,
    keyPoints: ['Web servers in DMZ: reachable from Internet, isolated from LAN', 'Database servers: NEVER in DMZ (should be internal)', 'East-west traffic: lateral movement within data center', 'North-south: Internet to data center (traditional perimeter)', 'Zero Trust: verify every request regardless of source', 'VXLAN: Layer 2 overlays for data center segmentation', 'Micro-segmentation tools: VMware NSX, Cisco ACI'] },

  { id: 'nac', title: 'NAC & Endpoint Security', icon: '🔍', content: `**NAC (Network Access Control):** Ensures only authorized and compliant endpoints can connect to the network.

**NAC Checks:**
- Is the device registered/managed?
- Current OS patch level? (no missing critical patches)
- AV installed and signatures current?
- Firewall enabled?
- No prohibited software running?
- Certificate-based device authentication?

**802.1X Port-Based Authentication:**
- Supplicant (endpoint) authenticates to Authenticator (switch/AP) via RADIUS server (Authentication Server)
- EAP (Extensible Authentication Protocol) is the framework: EAP-TLS (cert-based), PEAP (user+pass)
- Until authenticated: port is in restricted VLAN (limited access)

**Posture Assessment:** Device health check before granting network access. Fail → quarantine VLAN with remediation resources.

**Tools:** Cisco ISE, Aruba ClearPass, ForeScout, PacketFence (open-source).`,
    keyPoints: ['802.1X: network access via RADIUS authentication', 'EAP-TLS: strongest — mutual certificate auth', 'PEAP: user credentials over protected TLS tunnel', 'MAB: MAC Authentication Bypass (for non-802.1X devices)', 'Quarantine VLAN: remediation for non-compliant devices', 'MDM: Mobile Device Management (corporate devices)', 'BYOD: personal devices need special NAC policies'] },

  { id: 'proxy', title: 'Proxy & Web Filtering', icon: '🌐', content: `**Forward Proxy:** Sits between internal clients and the Internet. Clients send requests to proxy, which fetches on their behalf.

**Benefits:**
- URL/content filtering (blacklist malicious/inappropriate sites)
- SSL inspection (decrypt HTTPS to scan content)
- Caching (reduce bandwidth)
- Authentication (log who accessed what)
- Anonymization (hide internal IPs)

**Reverse Proxy:** Sits in front of web servers. Clients connect to reverse proxy, which forwards to backend servers. Used for load balancing, SSL termination, DDoS protection, WAF (Web Application Firewall).

**MITM Proxy (Corporate SSL Inspection):**
- Corporate CA certificate installed on endpoints
- Proxy intercepts HTTPS, re-encrypts to server
- Allows malware scanning in encrypted traffic
- Privacy concern: proxy sees all HTTPS content

**Tools:** Squid (open-source forward proxy), mitmproxy (testing), Nginx/HAProxy (reverse proxy), Cloudflare, Akamai.`,
    keyPoints: ['Explicit proxy: client configured to use proxy', 'Transparent proxy: intercepts traffic without client config', 'SOCKS5 proxy: supports any protocol (not just HTTP)', 'PAC file: Proxy Auto-Configuration JavaScript', 'WAF rules: OWASP top 10 protection', 'Cloudflare WAF: protects against SQLi, XSS, RCE', 'Squid: most widely deployed forward proxy'] },

  { id: 'incident', title: 'Incident Response', icon: '🚑', content: `**Incident Response (IR):** The structured process to detect, contain, eradicate, and recover from security incidents.

**IR Lifecycle (NIST SP 800-61):**

1. **Preparation:** IR plan, team (CIRT/CSIRT), tools, contact lists, runbooks, tabletop exercises
2. **Detection & Analysis:** Identify incident via SIEM, IDS, user report. Triage severity. Preserve evidence.
3. **Containment:** Short-term (isolate affected system) → Long-term (close attack vector). Avoid destroying forensic evidence.
4. **Eradication:** Remove malware, close vulnerability, reset compromised credentials, rebuild affected systems.
5. **Recovery:** Restore from clean backup. Monitor for re-infection. Phased return to production.
6. **Post-Incident Activity (Lessons Learned):** Root cause analysis, timeline, what worked/didn't, update playbooks.

**Chain of Custody:** Forensic evidence must be documented, collected, and preserved in legally admissible way.

**Indicators of Compromise (IoCs):** IP addresses, domains, file hashes, mutexes, registry keys associated with attack.`,
    keyPoints: ['NIST IR lifecycle: Prepare→Detect→Contain→Eradicate→Recover→Lessons', 'Threat hunting: proactive search for hidden attackers', 'Digital forensics: preserving evidence for legal proceedings', 'Write blocker: prevents changes to forensic drive images', 'MITRE ATT&CK: framework of attacker TTPs', 'Kill chain: recon→weaponize→deliver→exploit→install→C2→exfiltrate', 'SOAR automates repetitive IR tasks (playbooks)'] },
];

export default function SectionE() {
  const [activeTopic, setActiveTopic] = useState(topics[0]);
  const [showSim, setShowSim] = useState(false);

  return (
    <div className="section-page">
      <div className="container">
        <div className="section-header animate-fade-up">
          <div className="section-tag"><span>📅</span> Day 5–6 &nbsp;·&nbsp; Section E</div>
          <h1 className="section-title">Core Network Defenses</h1>
          <p className="section-desc">
            Learn to build layered defenses: firewalls, IDS/IPS, SIEM, VPNs, DMZs, NAC, 
            and incident response — with hands-on simulations.
          </p>
        </div>

        <div className="topic-nav animate-fade-up">
          {topics.map(t => (
            <button key={t.id} id={`btn-topic-e-${t.id}`} className={`topic-btn ${activeTopic.id === t.id ? 'active' : ''}`}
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
                para.trim() ? <p key={i} dangerouslySetInnerHTML={{ __html: para.replace(/\*\*(.+?)\*\*/g, '<strong style="color:var(--text-primary)">$1</strong>') }} /> : <br key={i} />
              ))}
            </div>

            {activeTopic.simulation && (
              <button id={`btn-sim-e-${activeTopic.id}`} className="btn btn-primary" onClick={() => setShowSim(!showSim)} style={{ marginBottom: '12px' }}>
                {showSim ? '🔼 Hide Simulation' : '⚡ Launch Simulation'}
              </button>
            )}

            {/* Always show firewall for firewall topic */}
            {activeTopic.id === 'firewalls' && <FirewallSimulator />}
            {activeTopic.id === 'ids' && <IDSDemo />}
            {activeTopic.id === 'vpn' && <VPNDemo />}
            {showSim && activeTopic.simulation === 'firewall' && activeTopic.id !== 'firewalls' && <FirewallSimulator />}
            {showSim && activeTopic.simulation === 'ids' && activeTopic.id !== 'ids' && <IDSDemo />}
            {showSim && activeTopic.simulation === 'vpn' && activeTopic.id !== 'vpn' && <VPNDemo />}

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

          {/* Incident Response timeline */}
          {activeTopic.id === 'incident' && (
            <div className="glass-card" style={{ padding: '28px' }}>
              <h3 style={{ color: 'var(--accent-cyan)', fontSize: '1rem', marginBottom: '20px', fontFamily: 'var(--font-mono)' }}>// INCIDENT RESPONSE TIMELINE</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {[
                  { phase: '0h', title: 'Alert Triggered', desc: 'SIEM alert: 50,000 failed login attempts + successful auth from unusual geo', color: 'var(--accent-orange)' },
                  { phase: '0:15', title: 'Triage & Confirm', desc: 'Analyst confirms breach. Escalates to IR team. Severity: P1 Critical.', color: 'var(--accent-red)' },
                  { phase: '0:30', title: 'Containment', desc: 'Block attacker IP, disable compromised account, isolate affected systems from network.', color: 'var(--accent-purple)' },
                  { phase: '1:00', title: 'Forensic Collection', desc: 'Memory dump, disk image, network packet capture, log export. Chain of custody documented.', color: 'var(--accent-cyan)' },
                  { phase: '4:00', title: 'Eradication', desc: 'Malware removed, persistence mechanisms destroyed, credentials rotated, vulnerability patched.', color: 'var(--accent-orange)' },
                  { phase: '8:00', title: 'Recovery', desc: 'Systems restored from clean backup. Enhanced monitoring enabled. Phased return to production.', color: 'var(--accent-green)' },
                  { phase: '72:00', title: 'Lessons Learned', desc: 'Root cause analysis documented. IR plan updated. New detection rules deployed. Executive report.', color: 'var(--accent-green)' },
                ].map((phase, i) => (
                  <div key={i} style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: phase.color, minWidth: '48px', background: `${phase.color}11`, padding: '5px 8px', borderRadius: '6px', textAlign: 'center', fontWeight: 700 }}>{phase.phase}</div>
                    <div style={{ flex: 1, padding: '10px 14px', borderRadius: '8px', background: 'rgba(10,22,40,0.6)', borderLeft: `3px solid ${phase.color}` }}>
                      <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--text-primary)', marginBottom: '4px' }}>{phase.title}</div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{phase.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
