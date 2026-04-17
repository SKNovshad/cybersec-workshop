import { useState } from 'react';

// ======== OSI SIMULATION ========
function OSISimulation() {
  const [activeLayer, setActiveLayer] = useState<number | null>(null);
  const [packetStep, setPacketStep] = useState(-1);
  const [running, setRunning] = useState(false);
  const [direction, setDirection] = useState<'down' | 'up'>('down');

  const layers = [
    { num: 7, name: 'Application', color: '#06b6d4', pdu: 'Data', protocols: 'HTTP, FTP, DNS, SMTP, SSH', desc: 'User-facing services', detail: 'Provides network services directly to the user. Applications like browsers, email clients interact here. Responsible for data format, encryption at the user level, and session management initiation.' },
    { num: 6, name: 'Presentation', color: '#8b5cf6', pdu: 'Data', protocols: 'SSL/TLS, MIME, JPEG, MPEG', desc: 'Translation & encryption', detail: 'Translates data between application format and network format. Handles character encoding (ASCII/EBCDIC), data compression, and encryption/decryption (SSL terminates here).' },
    { num: 5, name: 'Session', color: '#a78bfa', pdu: 'Data', protocols: 'NetBIOS, RPC, SQL', desc: 'Session management', detail: 'Establishes, manages, and terminates sessions between applications. Handles authentication, authorization, and session restoration (checkpointing) after failures.' },
    { num: 4, name: 'Transport', color: '#10b981', pdu: 'Segment', protocols: 'TCP, UDP, SCTP', desc: 'End-to-end delivery', detail: 'Provides reliable or unreliable end-to-end data delivery. TCP: connection-oriented, guaranteed delivery, flow control, congestion control. UDP: connectionless, no guarantee, low overhead.' },
    { num: 3, name: 'Network', color: '#f59e0b', pdu: 'Packet', protocols: 'IP, ICMP, OSPF, BGP', desc: 'Logical addressing & routing', detail: 'Handles logical IP addressing and routing between networks. Routers operate here. Responsible for path determination (routing algorithms) and forwarding. Fragmentation also occurs here.' },
    { num: 2, name: 'Data Link', color: '#f97316', pdu: 'Frame', protocols: 'Ethernet, Wi-Fi, PPP, ARP', desc: 'MAC addressing & framing', detail: 'Responsible for node-to-node data transfer. Frames are created from packets. MAC addresses identify devices on the local network. Error detection via CRC. Divided into MAC and LLC sublayers.' },
    { num: 1, name: 'Physical', color: '#ef4444', pdu: 'Bits', protocols: 'RJ45, Fiber, Wi-Fi radio', desc: 'Raw bit transmission', detail: 'Converts data to physical signals: electrical (copper), light (fiber), or radio waves (wireless). Defines voltages, pin layouts, cable specs. Hubs operate here. No error correction.' },
  ];

  const runAnimation = async () => {
    if (running) return;
    setRunning(true);
    setPacketStep(-1);
    const steps = direction === 'down' ? [0,1,2,3,4,5,6] : [6,5,4,3,2,1,0];
    for (let i = 0; i < steps.length; i++) {
      await new Promise(r => setTimeout(r, 600));
      setPacketStep(steps[i]);
    }
    await new Promise(r => setTimeout(r, 800));
    setPacketStep(-1);
    setRunning(false);
  };

  return (
    <div className="simulation-wrapper" id="sim-osi">
      <div className="simulation-header">
        <span>⚡</span> Interactive OSI Model — Click a layer to explore, or run packet animation
      </div>
      <div className="simulation-body">
        <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '300px' }}>
            <div style={{ display: 'flex', gap: '10px', marginBottom: '16px', flexWrap: 'wrap' }}>
              <button className="btn btn-primary btn-sm" onClick={runAnimation} disabled={running} id="btn-run-osi">
                {running ? '⏳ Animating...' : '▶ Run Packet'}
              </button>
              <button className="btn btn-secondary btn-sm" onClick={() => setDirection(d => d === 'down' ? 'up' : 'down')} id="btn-dir-osi">
                {direction === 'down' ? '⬇ Sender Side' : '⬆ Receiver Side'}
              </button>
            </div>
            <div className="osi-grid">
              {layers.map((layer, idx) => (
                <div
                  key={layer.num}
                  className={`osi-layer ${activeLayer === idx ? 'active' : ''} ${packetStep === idx ? 'active' : ''}`}
                  onClick={() => setActiveLayer(activeLayer === idx ? null : idx)}
                  style={{
                    background: packetStep === idx
                      ? `${layer.color}22`
                      : activeLayer === idx ? `${layer.color}11` : 'rgba(10,22,40,0.6)',
                    borderColor: packetStep === idx ? layer.color : activeLayer === idx ? layer.color : 'transparent',
                    boxShadow: packetStep === idx ? `0 0 20px ${layer.color}44` : 'none',
                  }}
                >
                  <div className="osi-layer-num" style={{ background: `${layer.color}22`, color: layer.color, border: `1px solid ${layer.color}44` }}>
                    {layer.num}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div className="osi-layer-name" style={{ color: activeLayer === idx || packetStep === idx ? layer.color : 'var(--text-primary)' }}>
                      {layer.name}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{layer.desc}</div>
                  </div>
                  <div className="osi-layer-pdu" style={{ background: `${layer.color}18`, color: layer.color, border: `1px solid ${layer.color}33` }}>
                    {layer.pdu}
                  </div>
                  {packetStep === idx && (
                    <div style={{ fontSize: '0.8rem', animation: 'pulse 0.5s ease infinite' }}>📦</div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Detail panel */}
          <div style={{ width: '280px', flexShrink: 0 }}>
            {activeLayer !== null ? (
              <div className="glass-card" style={{ padding: '20px', border: `1px solid ${layers[activeLayer].color}44` }}>
                <div style={{ color: layers[activeLayer].color, fontFamily: 'var(--font-display)', fontSize: '0.8rem', letterSpacing: '2px', marginBottom: '8px' }}>
                  LAYER {layers[activeLayer].num}
                </div>
                <div style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '12px', color: 'var(--text-primary)' }}>
                  {layers[activeLayer].name}
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: '1.8', marginBottom: '16px' }}>
                  {layers[activeLayer].detail}
                </div>
                <div style={{ marginTop: '12px' }}>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: 1 }}>Protocols</div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: layers[activeLayer].color }}>
                    {layers[activeLayer].protocols}
                  </div>
                </div>
              </div>
            ) : (
              <div className="glass-card" style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>
                <div style={{ fontSize: '2rem', marginBottom: '8px' }}>👆</div>
                <div style={{ fontSize: '0.85rem' }}>Click any layer to see detailed info</div>
              </div>
            )}

            <div className="info-box info-box-note" style={{ marginTop: '16px' }}>
              <span>💡</span>
              <div><strong>Mnemonic:</strong> "Please Do Not Throw Sausage Pizza Away" (Physical → Application)</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ======== SUBNET CALCULATOR ========
function SubnetCalculator() {
  const [ip, setIp] = useState('192.168.1.0');
  const [cidr, setCidr] = useState(24);
  const [result, setResult] = useState<Record<string, string> | null>(null);
  const [error, setError] = useState('');

  const calculate = () => {
    setError('');
    const parts = ip.split('.').map(Number);
    if (parts.length !== 4 || parts.some(p => isNaN(p) || p < 0 || p > 255)) {
      setError('Invalid IP address'); return;
    }
    if (cidr < 1 || cidr > 32) { setError('CIDR must be 1–32'); return; }

    const ipInt = parts.reduce((acc, p) => (acc << 8) + p, 0) >>> 0;
    const maskInt = cidr === 0 ? 0 : (0xFFFFFFFF << (32 - cidr)) >>> 0;
    const networkInt = (ipInt & maskInt) >>> 0;
    const broadcastInt = (networkInt | (~maskInt >>> 0)) >>> 0;
    const firstHost = cidr < 31 ? networkInt + 1 : networkInt;
    const lastHost = cidr < 31 ? broadcastInt - 1 : broadcastInt;
    const hosts = cidr < 31 ? Math.pow(2, 32 - cidr) - 2 : Math.pow(2, 32 - cidr);

    const intToIp = (n: number) =>
      [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
    const intToMask = (n: number) => intToIp(n);

    setResult({
      network: intToIp(networkInt),
      broadcast: intToIp(broadcastInt),
      mask: intToMask(maskInt),
      firstHost: intToIp(firstHost),
      lastHost: intToIp(lastHost),
      hosts: hosts.toLocaleString(),
      binary: parts.map(p => p.toString(2).padStart(8, '0')).join('.'),
      wildcardMask: intToIp(~maskInt >>> 0),
      class: cidr <= 8 ? 'A' : cidr <= 16 ? 'B' : cidr <= 24 ? 'C' : 'D/Custom',
    });
  };

  return (
    <div className="simulation-wrapper" id="sim-subnet">
      <div className="simulation-header"><span>🧮</span> IPv4 Subnet Calculator</div>
      <div className="simulation-body">
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '16px', alignItems: 'flex-end' }}>
          <div style={{ flex: 1, minWidth: '180px' }}>
            <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '6px', fontFamily: 'var(--font-mono)' }}>IP Address</label>
            <input id="input-subnet-ip" className="cyber-input" value={ip} onChange={e => setIp(e.target.value)} placeholder="e.g. 192.168.1.0" />
          </div>
          <div style={{ width: '130px' }}>
            <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '6px', fontFamily: 'var(--font-mono)' }}>CIDR /{cidr}</label>
            <input id="input-subnet-cidr" type="range" min={1} max={32} value={cidr} onChange={e => setCidr(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--accent-cyan)' }} />
          </div>
          <button id="btn-calc-subnet" className="btn btn-primary" onClick={calculate}>Calculate</button>
        </div>
        {error && <div className="info-box info-box-danger"><span>⚠️</span>{error}</div>}
        {result && (
          <>
            <div className="subnet-result">
              {[
                { label: 'Network Address', value: result.network },
                { label: 'Subnet Mask', value: result.mask },
                { label: 'Broadcast Address', value: result.broadcast },
                { label: 'First Host', value: result.firstHost },
                { label: 'Last Host', value: result.lastHost },
                { label: 'Usable Hosts', value: result.hosts },
                { label: 'Wildcard Mask', value: result.wildcardMask },
                { label: 'IP Class', value: `Class ${result.class}` },
              ].map(item => (
                <div className="subnet-item" key={item.label}>
                  <div className="subnet-item-label">{item.label}</div>
                  <div className="subnet-item-value">{item.value}</div>
                </div>
              ))}
            </div>
            <div className="code-block" style={{ marginTop: '16px' }}>
              <div className="code-block-header"><span className="code-block-lang">BINARY</span></div>
              <pre className="code-block-pre" style={{ fontSize: '0.78rem' }}>{result.binary}</pre>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ======== ARP SIMULATION ========
function ARPSimulation() {
  const [step, setStep] = useState(0);
  const [running, setRunning] = useState(false);

  const steps = [
    { msg: '🖥️ PC-A wants to send data to 192.168.1.20 but doesn\'t know the MAC address', type: 'info' },
    { msg: '📢 PC-A broadcasts: "Who has 192.168.1.20? Tell 192.168.1.10" → FF:FF:FF:FF:FF:FF', type: 'broadcast' },
    { msg: '🔕 All other hosts receive the broadcast but ignore it (not their IP)', type: 'ignore' },
    { msg: '✅ PC-B (192.168.1.20) responds: "I am 192.168.1.20, my MAC is AA:BB:CC:DD:EE:FF"', type: 'reply' },
    { msg: '💾 PC-A stores the mapping in its ARP cache: 192.168.1.20 → AA:BB:CC:DD:EE:FF', type: 'cache' },
    { msg: '🚀 PC-A can now send frames directly to PC-B using the cached MAC address', type: 'success' },
  ];

  const runSteps = async () => {
    setRunning(true);
    for (let i = 0; i <= steps.length - 1; i++) {
      setStep(i);
      await new Promise(r => setTimeout(r, 1200));
    }
    setRunning(false);
  };

  const colors: Record<string, string> = {
    info: 'var(--accent-cyan)', broadcast: 'var(--accent-orange)', ignore: 'var(--text-muted)',
    reply: 'var(--accent-green)', cache: 'var(--accent-purple)', success: 'var(--accent-green)',
  };

  return (
    <div className="simulation-wrapper" id="sim-arp">
      <div className="simulation-header"><span>📡</span> ARP Resolution Simulation</div>
      <div className="simulation-body">
        <div style={{ display: 'flex', gap: '24px', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap' }}>
          {['🖥️ PC-A\n192.168.1.10\nAA:00:00:00:00:01', '🔀 Switch', '🖥️ PC-B\n192.168.1.20\nAA:BB:CC:DD:EE:FF', '🖥️ PC-C\n192.168.1.30\nAA:00:00:00:00:03'].map((label, i) => (
            <div key={i} style={{ textAlign: 'center', padding: '12px 16px', borderRadius: '10px', border: '1px solid var(--border-color)', background: 'rgba(10,22,40,0.7)', minWidth: '120px' }}>
              {label.split('\n').map((l, j) => (
                <div key={j} style={{ fontFamily: j > 0 ? 'var(--font-mono)' : 'inherit', fontSize: j === 0 ? '1.5rem' : '0.72rem', color: j === 0 ? 'inherit' : 'var(--text-muted)', lineHeight: 1.5 }}>{l}</div>
              ))}
            </div>
          ))}
        </div>

        <div style={{ marginBottom: '16px' }}>
          {steps.slice(0, step + 1).map((s, i) => (
            <div key={i} className="animate-fade-up" style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', marginBottom: '8px', padding: '10px 14px', borderRadius: '8px', background: 'rgba(10,22,40,0.7)', borderLeft: `3px solid ${colors[s.type]}` }}>
              <span style={{ fontSize: '0.82rem', color: colors[s.type], fontWeight: 600, minWidth: '60px', fontFamily: 'var(--font-mono)' }}>Step {i + 1}</span>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{s.msg}</span>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button id="btn-run-arp" className="btn btn-primary" onClick={runSteps} disabled={running}>
            {running ? '⏳ Running...' : '▶ Run ARP Demo'}
          </button>
          <button id="btn-reset-arp" className="btn btn-secondary" onClick={() => { setStep(0); setRunning(false); }}>↺ Reset</button>
        </div>
      </div>
    </div>
  );
}

// ======== TOPIC DATA ========
const topics = [
  {
    id: 'intro',
    title: 'Introduction to Networking',
    icon: '🌐',
    content: `A computer network is a collection of interconnected devices that share resources and exchange data. Networking is the foundation of modern digital communication—from browsing the web to corporate infrastructure.

Networks operate using a set of rules called **protocols**. These protocols define how data is formatted, transmitted, received, and interpreted. Without standardized protocols, devices from different manufacturers could not communicate.

Key networking goals:
- **Resource sharing**: Printers, storage, internet access
- **Communication**: Email, VoIP, messaging
- **Data centralization**: Servers, databases
- **Redundancy**: Multiple paths for fault tolerance`,
    keyPoints: [
      'Network = interconnected devices sharing data',
      'Protocols define communication rules',
      'Bandwidth measured in bits/second (bps)',
      'Latency = time for packet to travel source→destination',
      'Packet switching is the foundation of modern networking',
      'Full-duplex: simultaneous bidirectional comm',
      'Topology affects performance and fault tolerance',
    ],
  },
  {
    id: 'types',
    title: 'Network Types & Topologies',
    icon: '🗺️',
    content: `Networks are classified by geographic scope and topology. Understanding these helps in designing the right infrastructure for a given scenario.

**By Scope:**
- **PAN** (Personal Area Network): Bluetooth, USB – within ~10 meters
- **LAN** (Local Area Network): Home/office – up to a few km
- **MAN** (Metropolitan Area Network): Campus/city
- **WAN** (Wide Area Network): Internet, spans countries

**Topologies:**
- **Bus**: All devices share one cable. Cheap but a single break kills the network.
- **Star**: All devices connect to a central switch. Most common today. Single failure isolates one node.
- **Ring**: Data travels in one direction. Token Ring was popular; rarely used now.
- **Mesh**: Every device connects to every other. Highly redundant. Used in WAN/military.
- **Hybrid**: Combination, e.g., star-of-stars in enterprise.`,
    keyPoints: [
      'LAN uses Ethernet (IEEE 802.3), Wi-Fi (802.11)',
      'WAN uses MPLS, leased lines, SD-WAN',
      'Star topology is dominant in modern LANs',
      'Full mesh: n(n-1)/2 connections for n nodes',
      'Bus topology — CSMA/CD collision domain',
      'Ring uses token passing (Token Ring, FDDI)',
      'Hybrid topologies are most common in enterprise',
    ],
  },
  {
    id: 'devices',
    title: 'Network Devices',
    icon: '🔧',
    content: `Different network devices operate at different OSI layers and serve distinct purposes.

**Hub (Layer 1):** A dumb repeater. Broadcasts every incoming frame to ALL ports. Creates one large collision domain. Obsolete—replaced by switches.

**Switch (Layer 2):** Learns MAC addresses via MAC table. Forwards frames only to the correct port. Each port is its own collision domain. Creates multiple collision domains, one broadcast domain per VLAN.

**Router (Layer 3):** Routes packets between different networks using IP addresses. Maintains a routing table. Separates broadcast domains. Connects LAN to WAN/Internet.

**Modem:** Modulates/demodulates signals to interface with ISP. DSL, cable, or fiber. Converts analog to digital.

**Access Point (Layer 2):** Wireless bridge between Wi-Fi clients and the wired LAN. Can operate in root, repeater, or bridge mode.`,
    keyPoints: [
      'Hub = Layer 1 repeater, single collision domain',
      'Switch = Layer 2 MAC learning, per-port collision domain',
      'Router = Layer 3, IP routing, separates broadcast domains',
      'Managed switch: supports VLAN, STP, QoS',
      'Layer 3 switch can route between VLANs',
      'AP bridges 802.11 wireless to 802.3 wired',
      'Modem + Router often combined in home CPE',
    ],
  },
  {
    id: 'osi',
    title: 'OSI Model',
    icon: '📚',
    content: `The Open Systems Interconnection (OSI) model is a 7-layer conceptual framework that standardizes how network protocols communicate. Developed by ISO in 1984, it's the reference model for understanding and troubleshooting networks.

Each layer has specific responsibilities and communicates with the layer above and below it. Data flows **down** the stack on the sender side (encapsulation) and **up** on the receiver side (decapsulation).

The beauty of the OSI model is **layer isolation**—if there's a problem, you can isolate which layer is failing and troubleshoot systematically. For example, if ping works but HTTP doesn't, the problem is at Layer 7, not Layer 1.`,
    keyPoints: [
      'Layer 7 Application: HTTP, FTP, DNS, SMTP',
      'Layer 6 Presentation: SSL/TLS, compression, encoding',
      'Layer 5 Session: RPC, NetBIOS, session management',
      'Layer 4 Transport: TCP (reliable), UDP (unreliable)',
      'Layer 3 Network: IP addressing, routing, ICMP',
      'Layer 2 Data Link: MAC, framing, error detection',
      'Layer 1 Physical: bits, cables, voltage, radio waves',
    ],
    simulation: 'osi',
  },
  {
    id: 'tcpip',
    title: 'TCP/IP Model',
    icon: '🔗',
    content: `The TCP/IP model (also called the Internet model) is the practical 4-layer framework that powers the actual Internet. It predates the OSI model and is simpler.

| TCP/IP Layer | OSI Equivalent | Protocols |
|---|---|---|
| Application | L5+L6+L7 | HTTP, FTP, DNS, SMTP, SSH |
| Transport | L4 | TCP, UDP |
| Internet | L3 | IP, ICMP, ARP |
| Network Access | L1+L2 | Ethernet, Wi-Fi, PPP |

Unlike the OSI model (theoretical), TCP/IP is the actual implementation used in production networks. The Internet protocol suite is defined in RFCs (Request for Comments) published by the IETF.`,
    keyPoints: [
      'TCP/IP = 4 layers vs OSI 7 layers',
      'IETF RFC documents define protocol specs',
      'IP is the "narrow waist" protocol of the Internet',
      'ARP maps IP → MAC at Internet layer',
      'ICMP handles control/error messages',
      'TCP/IP is the only model implemented in practice',
      'Application layer handles L5+L6+L7 combined',
    ],
  },
  {
    id: 'ipv4',
    title: 'IPv4 Addressing',
    icon: '🔢',
    content: `IPv4 is a 32-bit addressing scheme, producing ~4.3 billion unique addresses. Written as four octets separated by dots (dotted-decimal notation): **192.168.1.100**.

**Address Structure:**
- Network portion (identified by subnet mask)
- Host portion (identifies device within network)

**Address Classes (Classful—mostly historical):**
- Class A: 1.0.0.0 – 126.0.0.0 (/8 default)
- Class B: 128.0.0.0 – 191.255.0.0 (/16 default)
- Class C: 192.0.0.0 – 223.255.255.0 (/24 default)
- Class D: 224.x.x.x (Multicast)
- Class E: 240.x.x.x (Experimental)

**Special Addresses:**
- 127.0.0.1 = Loopback (localhost)
- 0.0.0.0 = Any/unspecified
- 255.255.255.255 = Limited broadcast`,
    keyPoints: [
      '32-bit address space = 2³² = ~4.3 billion',
      'CIDR replaced classful for flexible subnetting',
      'Subnet mask determines network/host split',
      'Private ranges: 10.x, 172.16-31.x, 192.168.x',
      'APIPA: 169.254.x.x (no DHCP response)',
      'Network address = all host bits 0',
      'Broadcast = all host bits 1',
    ],
    simulation: 'subnet',
  },
  {
    id: 'ipv6',
    title: 'IPv6 Addressing',
    icon: '🔡',
    content: `IPv6 uses 128-bit addresses, providing 2¹²⁸ ≈ 340 undecillion unique addresses—solving IPv4 exhaustion. Represented as 8 groups of 4 hex digits separated by colons: **2001:0db8:85a3:0000:0000:8a2e:0370:7334**.

**Simplification Rules:**
1. Leading zeros in a group can be omitted: 0db8 → db8
2. Consecutive groups of zeros can be replaced with :: (once only): 2001:db8::1

**Address Types:**
- **Global Unicast**: 2000::/3 — Routable Internet addresses
- **Link-Local**: FE80::/10 — Auto-configured, not routable
- **Loopback**: ::1 (equivalent to 127.0.0.1)
- **Multicast**: FF00::/8
- **Unique Local**: FC00::/7 (like private IPv4)

**Benefits over IPv4:** No NAT needed, built-in IPsec support, simplified header, stateless autoconfig (SLAAC), neighbor discovery replaces ARP.`,
    keyPoints: [
      '128-bit = 2¹²⁸ — effectively unlimited addresses',
      'No NAT required (every device gets global IP)',
      'DHCPv6 or SLAAC for auto-configuration',
      'Neighbor Discovery Protocol replaces ARP',
      'ICMPv6 is integral (not optional like v4)',
      'IPv6 header is simpler (fixed 40 bytes)',
      'Extension headers allow flexibility',
    ],
  },
  {
    id: 'subnetting',
    title: 'Subnetting & Supernetting',
    icon: '🧩',
    content: `**Subnetting** divides a large network into smaller subnetworks. This reduces broadcast domains, improves security, and allows better IP address management.

**VLSM (Variable Length Subnet Masking):** Allows different subnet sizes within the same network — critical for efficient IP allocation.

**CIDR (Classless Inter-Domain Routing):** Replaced classful addressing. A /25 mask gives 126 hosts; /30 gives 2 hosts (perfect for point-to-point links).

**Supernetting (Route Aggregation):** Combines multiple smaller networks into a larger summary route. Used by ISPs to reduce routing table size. Example: 192.168.0.0/24 + 192.168.1.0/24 can be summarized as 192.168.0.0/23.

**Subnetting Formula:**
- Subnets: 2^(borrowed bits)
- Hosts per subnet: 2^(host bits) - 2`,
    keyPoints: [
      'Borrowed bits from host portion create subnets',
      '/30 = 2 hosts (point-to-point links)',
      '/31 = 2 IPs (special P2P per RFC 3021)',
      '/32 = single host (loopback, static routes)',
      'VLSM allows variable-size subnets',
      'Route summarization reduces routing table size',
      'Always consider network + broadcast in calculations',
    ],
    simulation: 'subnet',
  },
  {
    id: 'dhcp',
    title: 'ARP, DHCP & DNS',
    icon: '📋',
    content: `**ARP (Address Resolution Protocol):** Maps IP addresses to MAC addresses. A device broadcasts "Who has IP X?" and the owner replies with its MAC. ARP cache stores these mappings temporarily.

**DHCP (Dynamic Host Configuration Protocol):** Automatically assigns IP configuration to clients. Uses the DORA process:
- **D**iscover: Client broadcasts to find DHCP server
- **O**ffer: Server offers IP lease
- **R**equest: Client requests offered IP
- **A**cknowledge: Server confirms assignment

**DNS (Domain Name System):** Resolves human-readable domain names to IP addresses. Hierarchical distributed system:
- Root servers → TLD servers (.com, .net) → Authoritative servers
- Local DNS resolver caches responses (TTL-based)
- Record types: A (IPv4), AAAA (IPv6), CNAME (alias), MX (mail), NS (nameserver), TXT (SPF/DKIM)`,
    keyPoints: [
      'ARP is broadcast-based, Layer 2',
      'Gratuitous ARP: sends unsolicited ARP to update caches',
      'DHCP lease: IP, mask, gateway, DNS server',
      'DHCP snooping prevents rogue DHCP servers',
      'DNS uses port 53 (UDP for queries, TCP for zone transfers)',
      'DNS poisoning: attacker injects false records',
      'DNSSEC adds cryptographic signing to DNS',
    ],
    simulation: 'arp',
  },
  {
    id: 'icmp',
    title: 'ICMP, Ping & Traceroute',
    icon: '📶',
    content: `**ICMP (Internet Control Message Protocol):** Used by network devices to send error messages and operational information. Not for user data.

**Ping:** Uses ICMP Echo Request/Reply to test reachability and measure round-trip time. Reports packet loss and latency.

**Traceroute:** Maps the path packets take to a destination. Exploits the TTL (Time-to-Live) field:
- Sends packets with TTL=1, 2, 3...
- Each router decrements TTL; when it reaches 0, the router sends ICMP "Time Exceeded" back
- This reveals each hop along the path

**Key ICMP Types:**
- Type 0: Echo Reply
- Type 3: Destination Unreachable (Port Unreachable, Host Unreachable)
- Type 8: Echo Request
- Type 11: Time Exceeded (used by traceroute)`,
    keyPoints: [
      'ICMP is Layer 3, no ports (not TCP/UDP)',
      'Ping uses ICMP Type 8 (request) and Type 0 (reply)',
      'Traceroute uses TTL expiry to map hops',
      'Windows: tracert, Linux: traceroute',
      'ICMP can be blocked by firewalls (hide hops)',
      'Smurf attack: ICMP broadcast amplification',
      'MTU Path Discovery uses ICMP Type 3 Code 4',
    ],
  },
  {
    id: 'ethernet',
    title: 'Ethernet & MAC Addressing',
    icon: '🔌',
    content: `**Ethernet (IEEE 802.3):** The dominant wired LAN technology. Originally used coaxial cable with CSMA/CD; modern switched Ethernet uses twisted pair or fiber with full-duplex.

**MAC Address:** 48-bit (6-byte) hardware address burned into NIC. Written as hex: **AA:BB:CC:DD:EE:FF**
- First 3 bytes = OUI (Organizationally Unique Identifier) — identifies manufacturer
- Last 3 bytes = Device-specific identifier

**Ethernet Frame Structure:**
| Preamble | Dest MAC | Src MAC | EtherType | Payload | FCS |
|---|---|---|---|---|---|
| 8 bytes | 6B | 6B | 2B | 46-1500B | 4B |

**CSMA/CD (legacy):** Carrier Sense Multiple Access with Collision Detection. Detects collisions and retransmits.`,
    keyPoints: [
      'MAC addresses are Layer 2 addresses',
      'OUI lookup: identify manufacturer from MAC prefix',
      'MTU = 1500 bytes for standard Ethernet',
      'Jumbo frames: up to 9000 bytes MTU',
      'Full-duplex eliminates collisions',
      'Auto-negotiation selects best speed/duplex',
      'VLANs use 802.1Q tag in Ethernet frame',
    ],
  },
  {
    id: 'wireless',
    title: 'Wireless Networking Basics',
    icon: '📶',
    content: `Wireless LANs (WLANs) use radio frequencies to transmit data. Governed by **IEEE 802.11** standards.

**Wi-Fi Standards:**
| Standard | Band | Max Speed | Notes |
|---|---|---|---|
| 802.11a | 5 GHz | 54 Mbps | Legacy |
| 802.11g | 2.4 GHz | 54 Mbps | Legacy |
| 802.11n (Wi-Fi 4) | 2.4/5 GHz | 600 Mbps | MIMO |
| 802.11ac (Wi-Fi 5) | 5 GHz | 3.5 Gbps | MU-MIMO |
| 802.11ax (Wi-Fi 6) | 2.4/5/6 GHz | 9.6 Gbps | OFDMA |

**Security Protocols:**
- WEP (1997): Broken, never use
- WPA (2003): Improved but vulnerable to TKIP attacks
- WPA2 (2004): AES-CCMP, secure if using strong passphrase
- WPA3 (2018): SAE handshake, forward secrecy`,
    keyPoints: [
      '2.4 GHz: longer range, more interference',
      '5 GHz: shorter range, less interference, faster',
      'Channels 1, 6, 11 don\'t overlap in 2.4 GHz',
      'SSID: network name (can be hidden)',
      'BSSID: MAC address of AP radio',
      'WPA2-Enterprise uses 802.1X/RADIUS auth',
      'Evil twin attack: rogue AP with same SSID',
    ],
  },
  {
    id: 'vlan',
    title: 'VLANs & Trunking',
    icon: '🏷️',
    content: `**VLAN (Virtual LAN):** A logical network segment created within a switch. Devices in different VLANs cannot directly communicate without a router (Layer 3 device), even if connected to the same physical switch.

**Benefits of VLANs:**
- Segment traffic by department/function
- Reduce broadcast domains
- Improve security
- Flexible network design without physical rewiring

**VLAN Tagging (IEEE 802.1Q):** A 4-byte tag inserted into the Ethernet frame header, containing the VLAN ID (0–4094).

**Trunk Port:** Carries traffic for multiple VLANs between switches or to a router. Frames are tagged with 802.1Q.

**Access Port:** Belongs to a single VLAN. Traffic from end devices arrives untagged; the switch adds the tag.

**Native VLAN:** Untagged traffic on a trunk port. Default is VLAN 1 (change this for security!).`,
    keyPoints: [
      'VLAN ID range: 1–4094 (1 and 4094 reserved)',
      'VLANs reduce broadcast domains',
      'DTP: Cisco proprietary trunk negotiation (disable it)',
      'VLAN pruning: blocks unnecessary VLANs on trunks',
      'VLAN hopping attack: double-tagging exploit',
      'Private VLAN: isolates ports within same VLAN',
      'Inter-VLAN routing: router or L3 switch needed',
    ],
  },
  {
    id: 'nat',
    title: 'NAT & PAT',
    icon: '🔄',
    content: `**NAT (Network Address Translation):** Translates private IP addresses to public IPs and vice versa, allowing multiple devices to share a single public IP.

**Types of NAT:**
- **Static NAT:** One-to-one mapping. Private IP ↔ Public IP. Used for servers.
- **Dynamic NAT:** Pool of public IPs. Assigned dynamically. Not scalable.
- **PAT (Port Address Translation):** Also called NAPT or NAT Overload. Multiple private IPs → one public IP, differentiated by source port. Most common in home/office routers.

**How PAT Works:**
1. Private device sends packet: 192.168.1.100:1234 → 8.8.8.8:53
2. Router translates: 203.0.113.1:50001 → 8.8.8.8:53
3. Return traffic: Router reverses translation using port mapping table

**NAT Table:** Maintains mappings of (private IP, port) → (public IP, port).`,
    keyPoints: [
      'NAT breaks end-to-end connectivity (by design)',
      'PAT: up to 65,535 simultaneous translations per IP',
      'NAT hides internal topology (security benefit)',
      'Port forwarding: static mapping for inbound connections',
      'Hairpin NAT: internal access via public IP',
      'NAT64: IPv6 to IPv4 translation',
      'CGNAT: ISP-level NAT for IPv4 conservation',
    ],
  },
];

export default function SectionA() {
  const [activeTopic, setActiveTopic] = useState(topics[0]);
  const [showSim, setShowSim] = useState<string | null>(null);

  return (
    <div className="section-page">
      <div className="container">
        <div className="section-header animate-fade-up">
          <div className="section-tag">
            <span>📅</span> Day 1–2 &nbsp;·&nbsp; Section A
          </div>
          <h1 className="section-title">Networking Fundamentals</h1>
          <p className="section-desc">
            Build a solid foundation in networking: how packets travel, how addresses work,
            the OSI and TCP/IP models, and all the protocols that power modern connectivity.
          </p>
        </div>

        {/* Topic Navigation */}
        <div className="topic-nav animate-fade-up">
          {topics.map(t => (
            <button
              key={t.id}
              id={`btn-topic-a-${t.id}`}
              className={`topic-btn ${activeTopic.id === t.id ? 'active' : ''}`}
              onClick={() => { setActiveTopic(t); setShowSim(null); }}
            >
              {t.icon} {t.title}
            </button>
          ))}
        </div>

        {/* Topic Content */}
        <div className="topic-content animate-fade">
          <div className="glass-card topic-card">
            <h2 className="topic-card-title">
              <span className="topic-icon">{activeTopic.icon}</span>
              {activeTopic.title}
            </h2>

            <div className="topic-body">
              {activeTopic.content.split('\n').map((para, i) => (
                para.trim() ? (
                  <p key={i} dangerouslySetInnerHTML={{
                    __html: para
                      .replace(/\*\*(.+?)\*\*/g, '<strong style="color:var(--text-primary)">$1</strong>')
                  }} />
                ) : <br key={i} />
              ))}
            </div>

            {/* Simulation trigger */}
            {activeTopic.simulation && (
              <div style={{ marginBottom: '8px' }}>
                <button
                  id={`btn-launch-sim-${activeTopic.id}`}
                  className="btn btn-primary"
                  onClick={() => setShowSim(showSim ? null : activeTopic.simulation!)}
                >
                  {showSim ? '🔼 Hide Simulation' : '⚡ Launch Interactive Simulation'}
                </button>
              </div>
            )}

            {/* Render simulations */}
            {showSim === 'osi' && <OSISimulation />}
            {showSim === 'subnet' && <SubnetCalculator />}
            {showSim === 'arp' && <ARPSimulation />}

            {/* Always show ARP for DHCP/DNS topic */}
            {activeTopic.id === 'dhcp' && <ARPSimulation />}
            {/* Always show subnet for subnetting topic */}
            {activeTopic.id === 'subnetting' && <SubnetCalculator />}

            {/* Key Points */}
            {activeTopic.keyPoints && (
              <div style={{ marginTop: '28px' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '14px', fontFamily: 'var(--font-mono)' }}>
                  // KEY POINTS
                </div>
                <div className="topic-keypoints">
                  {activeTopic.keyPoints.map((kp, i) => (
                    <div key={i} className="keypoint">
                      <div className="keypoint-dot" />
                      <span>{kp}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* OSI simulation always visible on OSI topic */}
            {activeTopic.id === 'osi' && <OSISimulation />}
          </div>

          {/* ICMP commands */}
          {activeTopic.id === 'icmp' && (
            <div className="glass-card" style={{ padding: '28px' }}>
              <h3 style={{ color: 'var(--accent-cyan)', fontSize: '1rem', marginBottom: '16px', fontFamily: 'var(--font-mono)' }}>// ICMP COMMANDS</h3>
              <div className="code-block">
                <div className="code-block-header"><span className="code-block-lang">BASH / CMD</span></div>
                <pre className="code-block-pre">{`# Ping with count
ping -c 4 8.8.8.8                  # Linux (4 packets)
ping -n 4 8.8.8.8                  # Windows (4 packets)
ping -t 8.8.8.8                    # Windows continuous

# Traceroute
traceroute 8.8.8.8                 # Linux
tracert 8.8.8.8                    # Windows
traceroute -I 8.8.8.8             # ICMP mode (no UDP)

# Advanced ping
ping -s 1400 8.8.8.8              # Custom packet size
ping -i 0.1 8.8.8.8              # Faster interval (0.1s)
ping6 ::1                          # IPv6 loopback

# Path MTU Discovery
tracepath google.com               # Shows MTU at each hop`}
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
