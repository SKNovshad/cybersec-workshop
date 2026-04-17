import { useState } from 'react';

// ======== ROUTING TABLE SIMULATION ========
function RoutingTableSim() {
  const [destination, setDestination] = useState('10.0.0.5');
  const [result, setResult] = useState<string | null>(null);

  const routes = [
    { network: '10.0.0.0/24', nextHop: '0.0.0.0', iface: 'eth0', metric: 0, type: 'Connected' },
    { network: '192.168.1.0/24', nextHop: '10.0.0.1', iface: 'eth0', metric: 1, type: 'Static' },
    { network: '172.16.0.0/12', nextHop: '10.0.0.254', iface: 'eth0', metric: 100, type: 'OSPF' },
    { network: '0.0.0.0/0', nextHop: '10.0.0.1', iface: 'eth0', metric: 1, type: 'Default' },
  ];

  const ipToInt = (ipStr: string) => {
    const p = ipStr.split('.').map(Number);
    if (p.length !== 4 || p.some(n => isNaN(n))) return null;
    return p.reduce((a, b) => (a << 8) + b, 0) >>> 0;
  };

  const lookupRoute = () => {
    const destInt = ipToInt(destination);
    if (destInt === null) { setResult('Invalid IP address'); return; }

    let bestMatch: typeof routes[0] | null = null;
    let bestPrefix = -1;

    for (const route of routes) {
      const [netIp, cidr] = route.network.split('/');
      const prefix = parseInt(cidr);
      const netInt = ipToInt(netIp)!;
      const mask = prefix === 0 ? 0 : (0xFFFFFFFF << (32 - prefix)) >>> 0;
      if ((destInt & mask) >>> 0 === (netInt & mask) >>> 0 && prefix > bestPrefix) {
        bestMatch = route;
        bestPrefix = prefix;
      }
    }

    if (bestMatch) {
      setResult(`✅ Matched: ${bestMatch.network} via ${bestMatch.nextHop || 'direct'} [${bestMatch.type}]`);
    } else {
      setResult('❌ No route found — packet dropped');
    }
  };

  return (
    <div className="simulation-wrapper" id="sim-routing-table">
      <div className="simulation-header"><span>🗺️</span> Routing Table Lookup Simulator</div>
      <div className="simulation-body">
        <div style={{ overflowX: 'auto', marginBottom: '20px' }}>
          <table className="cyber-table">
            <thead>
              <tr><th>Destination Network</th><th>Next Hop</th><th>Interface</th><th>Metric</th><th>Type</th></tr>
            </thead>
            <tbody>
              {routes.map((r, i) => (
                <tr key={i}>
                  <td>{r.network}</td>
                  <td>{r.nextHop || 'Connected'}</td>
                  <td>{r.iface}</td>
                  <td>{r.metric}</td>
                  <td><span className={`tag ${r.type === 'Connected' ? 'tag-green' : r.type === 'OSPF' ? 'tag-purple' : r.type === 'Static' ? 'tag-cyan' : 'tag-orange'}`}>{r.type}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
          <input id="input-route-dest" className="cyber-input" style={{ maxWidth: '200px' }} value={destination} onChange={e => setDestination(e.target.value)} placeholder="Destination IP" />
          <button id="btn-lookup-route" className="btn btn-primary" onClick={lookupRoute}>🔍 Lookup Route</button>
        </div>
        {result && (
          <div className={`info-box ${result.startsWith('✅') ? 'info-box-success' : 'info-box-danger'}`} style={{ marginTop: '16px' }}>
            <span>{result.startsWith('✅') ? '✅' : '❌'}</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.88rem' }}>{result}</span>
          </div>
        )}
      </div>
    </div>
  );
}

// ======== STP SIMULATION ========
function STPSimulation() {
  const [step, setStep] = useState(0);
  const [running, setRunning] = useState(false);

  const steps = [
    { title: 'All Switches Boot', desc: 'Every switch assumes it is the Root Bridge. Each sends BPDU (Bridge Protocol Data Unit) with its Bridge ID (priority + MAC address).', color: 'var(--accent-cyan)' },
    { title: 'Root Bridge Election', desc: 'The switch with the lowest Bridge ID wins (lowest priority, then lowest MAC). SW1 (Priority=4096, MAC=AA:00:00:00:00:01) becomes Root.', color: 'var(--accent-green)' },
    { title: 'Root Port Selection', desc: 'Each non-root switch selects its Root Port — the port with the lowest path cost to the Root Bridge. Cost: 10G=2, 1G=4, 100M=19.', color: 'var(--accent-purple)' },
    { title: 'Designated Ports', desc: 'On each network segment, the switch with lowest path cost to root is designated. Its port becomes the Designated Port (forwarding).', color: 'var(--accent-orange)' },
    { title: 'Blocking Redundant Ports', desc: 'All other ports are placed in Blocking state to prevent loops. These ports still receive BPDUs but don\'t forward data frames.', color: 'var(--accent-red)' },
    { title: 'Convergence Complete', desc: 'STP topology is converged. Loop-free tree exists. If a link fails, blocked ports transition through Listening→Learning→Forwarding (30-50s).', color: 'var(--accent-green)' },
  ];

  const run = async () => {
    setRunning(true);
    for (let i = 0; i < steps.length; i++) {
      setStep(i);
      await new Promise(r => setTimeout(r, 1500));
    }
    setRunning(false);
  };

  return (
    <div className="simulation-wrapper" id="sim-stp">
      <div className="simulation-header"><span>🌳</span> STP Convergence Walkthrough</div>
      <div className="simulation-body">
        <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
          <button id="btn-run-stp" className="btn btn-primary" onClick={run} disabled={running}>
            {running ? '⏳ Converging...' : '▶ Run STP Convergence'}
          </button>
          <button id="btn-reset-stp" className="btn btn-secondary" onClick={() => { setStep(0); setRunning(false); }}>↺ Reset</button>
        </div>

        {/* Visual topology */}
        <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center', padding: '20px', background: 'rgba(1,11,23,0.7)', borderRadius: '10px', marginBottom: '20px', flexWrap: 'wrap', gap: '16px' }}>
          {['SW1\n(Root)\nPri=4096', 'SW2\nPri=32768', 'SW3\nPri=32768', 'SW4\nPri=32768'].map((sw, i) => (
            <div key={i} style={{ textAlign: 'center', padding: '14px 18px', borderRadius: '10px', border: `2px solid ${i === 0 && step >= 1 ? 'var(--accent-green)' : 'var(--border-color)'}`, background: i === 0 && step >= 1 ? 'rgba(16,185,129,0.1)' : 'rgba(10,22,40,0.8)', minWidth: '100px' }}>
              {sw.split('\n').map((line, j) => (
                <div key={j} style={{ fontFamily: j > 0 ? 'var(--font-mono)' : 'inherit', fontSize: j === 0 ? '1rem' : '0.72rem', fontWeight: j === 0 ? 700 : 400, color: i === 0 && step >= 1 ? 'var(--accent-green)' : j > 0 ? 'var(--text-muted)' : 'var(--text-primary)' }}>{line}</div>
              ))}
              {i === 0 && step >= 1 && <div style={{ marginTop: '6px', fontSize: '0.7rem', color: 'var(--accent-green)', fontWeight: 700 }}>👑 ROOT</div>}
            </div>
          ))}
        </div>

        {/* Steps */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {steps.map((s, i) => (
            <div key={i} style={{ padding: '14px 18px', borderRadius: '8px', border: `1px solid ${i === step ? s.color : 'var(--border-color)'}`, background: i === step ? `${s.color}11` : 'rgba(10,22,40,0.5)', opacity: i > step ? 0.35 : 1, transition: 'all 0.4s ease' }}>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: i <= step ? s.color : 'var(--text-muted)', fontWeight: 700, minWidth: '56px' }}>
                  Phase {i + 1}
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', color: i === step ? s.color : 'var(--text-primary)' }}>{s.title}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{s.desc}</div>
                </div>
                {i < step && <div style={{ marginLeft: 'auto', color: 'var(--accent-green)' }}>✅</div>}
                {i === step && <div style={{ marginLeft: 'auto', animation: 'pulse 1s infinite' }}>⚡</div>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const topics = [
  {
    id: 'switching',
    title: 'Switching Concepts',
    icon: '🔀',
    content: `A Layer 2 switch forwards frames based on MAC addresses. Unlike hubs (which broadcast to all ports), switches intelligently forward frames only to the correct destination port using a MAC address table.

**How a switch processes a frame:**
1. Frame arrives on Port 1 from PC-A (MAC: AA:11:22:33:44:55)
2. Switch records AA:11:22:33:44:55 → Port 1 in MAC table
3. Switch looks up destination MAC in table
4. If found: forwards only to that port (unicast)
5. If not found: floods to all ports except the source (unknown unicast flood)
6. If broadcast (FF:FF:FF:FF:FF:FF): floods to all ports

**Three switch operations:**
- **Learning**: Recording source MACs
- **Forwarding**: Sending to known destination port
- **Filtering**: Not sending out source port

**Aging Timer:** MAC table entries expire after inactivity (default 300 seconds).`,
    keyPoints: [
      'MAC table = CAM (Content Addressable Memory)',
      'Unknown unicast: flood like a hub temporarily',
      'Broadcast: always flooded to all ports',
      'Each port is its own collision domain',
      'All ports share one broadcast domain (per VLAN)',
      'Switch learning is dynamic, automatic',
      'MAC flooding attack: overflow CAM table → switch acts as hub',
    ],
  },
  {
    id: 'stp',
    title: 'STP / RSTP',
    icon: '🌳',
    content: `**STP (Spanning Tree Protocol, IEEE 802.1D)** prevents Layer 2 loops in networks with redundant links. Without STP, broadcast storms would crash networks.

**STP Port States:**
- **Blocking (20s)**: Receives BPDUs, no data forwarding
- **Listening (15s)**: Sending/receiving BPDUs, no learning
- **Learning (15s)**: Building MAC table, no forwarding
- **Forwarding**: Normal operation
- **Disabled**: Administratively shut down

**RSTP (Rapid STP, IEEE 802.1w):** Faster convergence (~2s vs 30-50s). New port states: discarding, learning, forwarding. Introduces edge ports (PortFast equivalent) for end devices.

**STP Timers:** Hello=2s, MaxAge=20s, ForwardDelay=15s. RSTP doesn't rely on timers for fast convergence.`,
    keyPoints: [
      'Root Bridge: lowest Bridge ID (priority+MAC)',
      'Root Port: best path to root on each non-root switch',
      'Designated Port: best port per segment toward root',
      'Non-designated ports: blocked to break loops',
      'BPDU Guard: disables port if BPDU received (attach end devices)',
      'PortFast: skip listening/learning for edge ports',
      'RSTP converges in ~2s vs STP 30-50s',
    ],
    simulation: 'stp',
  },
  {
    id: 'intervlan',
    title: 'Inter-VLAN Routing',
    icon: '↔️',
    content: `VLANs create isolated Layer 2 segments. To communicate between VLANs, a Layer 3 device is needed.

**Option 1: Router on a Stick**
A single router interface is divided into subinterfaces, each tagged with a different VLAN ID (802.1Q). One physical link carries all VLAN traffic (trunk). Simple but single point of congestion.

**Option 2: Layer 3 Switch (SVIs)**
A Layer 3 switch creates Switched Virtual Interfaces (SVIs) for each VLAN. Routing happens in hardware (ASIC) — much faster than router-on-a-stick.

**Option 3: Separate Physical Interfaces**
One router interface per VLAN. Scalable only with few VLANs. Very expensive in port usage.

**SVI Configuration (IOS):**
\`interface vlan 10\`
\`ip address 192.168.10.1 255.255.255.0\``,
    keyPoints: [
      'Router-on-a-stick: 802.1Q subinterfaces',
      'SVI: virtual interface for each VLAN on L3 switch',
      'L3 switch inter-VLAN routing: wire-speed via ASIC',
      'ip routing must be enabled on L3 switches',
      'Each VLAN needs a default gateway address',
      'Proxy ARP can sometimes enable inter-VLAN (avoid)',
      'VRF: virtual routing instances per VLAN (advanced)',
    ],
  },
  {
    id: 'static-routing',
    title: 'Static Routing',
    icon: '📌',
    content: `Static routes are manually configured by a network administrator. They don't change automatically if the network topology changes.

**When to use:**
- Small networks that rarely change
- Default routes (0.0.0.0/0) to upstream ISP
- Stub networks (single exit point)
- Specific routes for security/policy

**Commands (Cisco IOS):**
\`ip route 10.0.0.0 255.255.255.0 192.168.1.1\` — via next-hop IP
\`ip route 10.0.0.0 255.255.255.0 GigabitEthernet0/1\` — via exit interface

**Floating Static Route:** Higher administrative distance (AD) makes it a backup. It installs only if the primary route fails.
\`ip route 0.0.0.0 0.0.0.0 10.0.0.2 200\` — AD=200 (backup)

**Administrative Distance (AD):**
| Protocol | AD |
|---|---|
| Connected | 0 |
| Static | 1 |
| OSPF | 110 |
| RIP | 120 |
| EIGRP | 90 |`,
    keyPoints: [
      'AD = trustworthiness of routing source (lower=better)',
      'Default route: 0.0.0.0/0 = gateway of last resort',
      'Floating static: higher AD for failover backup',
      'Recursive lookup: next-hop must be resolvable',
      'Null0 route: blackhole unwanted traffic',
      'Static routes don\'t auto-adapt to topology changes',
      'Use for stub networks, edge routing, policy',
    ],
  },
  {
    id: 'dynamic',
    title: 'Dynamic Routing Basics',
    icon: '🔄',
    content: `Dynamic routing protocols allow routers to automatically learn and share network routes, adapting to topology changes.

**Categories:**
- **IGP (Interior Gateway Protocol):** Within one AS (Autonomous System). Examples: RIP, OSPF, EIGRP
- **EGP (Exterior Gateway Protocol):** Between ASes. Example: BGP

**Distance Vector vs Link State:**
| | Distance Vector | Link State |
|---|---|---|
| Algorithm | Bellman-Ford | Dijkstra (SPF) |
| Info Shared | Distance to networks | Full topology |
| Updates | Periodic (to neighbors) | Event-triggered (flood) |
| Convergence | Slow | Fast |
| Examples | RIP, EIGRP | OSPF, IS-IS |

**Routing Information:**
- **Metric**: Cost to reach a destination (hop count, bandwidth, delay)
- **Administrative Distance**: Preference of routing source
- **Routing Table**: Best routes to all known networks`,
    keyPoints: [
      'AS = collection of networks under one admin',
      'Convergence: all routers agree on topology',
      'Count to infinity: RIP loop problem (max 15 hops)',
      'Split horizon: don\'t send route back where it came from',
      'Route poisoning: set metric to infinity for failed route',
      'Triggered updates: immediate response to failure',
      'Hold-down timers: stabilize convergence',
    ],
  },
  {
    id: 'ospf',
    title: 'RIP, OSPF & EIGRP',
    icon: '📊',
    content: `**RIP (Routing Information Protocol):**
- Distance vector, metric = hop count (max 15)
- RIPv1: classful, broadcasts; RIPv2: classless, multicasts 224.0.0.9
- Updates every 30s. Very slow convergence. Only for small/legacy networks.

**OSPF (Open Shortest Path First):**
- Link-state, uses Dijkstra's SPF algorithm. Metric = cost (based on bandwidth)
- Multicast: 224.0.0.5 (all OSPF routers), 224.0.0.6 (DRs)
- Hierarchical: Area 0 (backbone) + other areas
- Fast convergence, no loop risk, supports VLSM and authentication
- LSDB: each router has complete topology map

**EIGRP (Enhanced IGRP):**
- Cisco proprietary (now open), advanced distance vector
- DUAL algorithm: loop-free, fast convergence
- Feasible Successor: pre-computed backup route
- Composite metric: bandwidth + delay (+ load, reliability optionally)
- Multicast 224.0.0.10`,
    keyPoints: [
      'OSPF DR/BDR elected on broadcast segments',
      'OSPF Area 0 is mandatory backbone area',
      'OSPF cost = 10⁸ / bandwidth (in bps)',
      'EIGRP feasibility condition prevents routing loops',
      'EIGRP sends partial updates only (unlike RIP)',
      'RIP max hop count = 15 (16 = unreachable)',
      'All three support authentication for security',
    ],
  },
  {
    id: 'bgp',
    title: 'BGP Basics',
    icon: '🌍',
    content: `**BGP (Border Gateway Protocol)** is the routing protocol of the Internet. It is the only EGP in use today, running between Autonomous Systems (ASes).

**Key Characteristics:**
- Path-vector protocol (not purely distance or link-state)
- Uses TCP port 179 for reliable session establishment
- Slow to converge by design (stability preferred over speed)
- Policy-based routing: ISPs can prefer, filter, and control routes

**BGP Session Types:**
- **eBGP**: Between different ASes (external)
- **iBGP**: Within the same AS (internal) — requires full mesh or route reflectors

**BGP Attributes for path selection** (in order):
1. Weight (Cisco-specific, local to router)
2. Local Preference (within AS)
3. AS Path length (shorter is better, loop prevention)
4. Origin code (IGP > EGP > incomplete)
5. MED (Multi-Exit Discriminator)

Internet routing table: 900,000+ prefixes in full table.`,
    keyPoints: [
      'BGP neighbors are manually configured (not auto-discovered)',
      'AS number: 16-bit (1-65535), 32-bit (4-byte ASNs)',
      'Private AS: 64512–65535',
      'BGP convergence: minutes/hours (by design)',
      'BGP hijacking: attacker announces false prefixes',
      '4-way eBGP state machine: Idle→Connect→Active→OpenSent→OpenConfirm→Established',
      'RPKI: cryptographic validation of BGP route origins',
    ],
  },
  {
    id: 'qos',
    title: 'QoS & Traffic Management',
    icon: '⚡',
    content: `**QoS (Quality of Service):** Mechanisms to prioritize certain traffic types, ensuring time-sensitive traffic (VoIP, video) gets preferred treatment over bulk data.

**QoS Models:**
- **Best-effort (no QoS)**: All traffic treated equally — default
- **IntServ**: Per-flow reservation (RSVP). Scalability issues.
- **DiffServ**: Traffic classes with DSCP marking. Scalable.

**Key QoS Mechanisms:**
- **Classification**: Identify traffic type (ACL, NBAR, DSCP)
- **Marking**: Set DSCP/CoS to indicate priority
- **Queuing**: FIFO, WFQ, CBWFQ, LLQ (for VoIP)
- **Scheduling**: Determine which queue to serve next
- **Traffic Shaping**: Smooth burst by buffering
- **Traffic Policing**: Drop/mark excess traffic aggressively

**DSCP Values:**
- EF (46): Expedited Forwarding — VoIP
- AF41 (34): Video conferencing
- CS0 (0): Best effort (default)`,
    keyPoints: [
      'DSCP = 6-bit field in IP header',
      'CoS = 3-bit field in 802.1Q VLAN tag (Layer 2)',
      'LLQ guarantees bandwidth for real-time traffic',
      'Bandwidth: guarantee minimum; Police: enforce maximum',
      'WRED: drop packets early to avoid tail drop',
      'VoIP needs <150ms delay, <30ms jitter, <1% loss',
      'Congestion happens when ingress > egress rate',
    ],
  },
  {
    id: 'redundancy',
    title: 'Redundancy & Load Balancing',
    icon: '⚖️',
    content: `**Redundancy:** Eliminating single points of failure using duplicate hardware and links.

**HSRP/VRRP/GLBP:** First-hop redundancy protocols. One virtual IP shared by multiple routers; clients use virtual IP as gateway.
- **HSRP** (Cisco): Active/Standby routers
- **VRRP** (open): Master/Backup
- **GLBP** (Cisco): Active/Active — load balancing among gateways

**ECMP (Equal-Cost Multi-Path):** When multiple equal-cost paths exist, traffic is load-balanced across all of them. Increases bandwidth and provides redundancy.

**Load Balancing Methods:**
- **Round Robin**: Distribute requests sequentially
- **Least Connections**: Route to server with fewest active sessions
- **IP Hash**: Same client always hits same server (session persistence)
- **Weighted**: Distribute based on server capacity`,
    keyPoints: [
      'HSRP virtual IP = default gateway for hosts',
      'HSRP priority 100 default; highest wins Active role',
      'Preemption: higher priority router can reclaim Active role',
      'VRRP is IETF standard (unlike HSRP)',
      'GLBP load-balances at gateway level',
      'LAG/Port-Channel: bond multiple links for bandwidth',
      'SLA/BFD: fast failure detection for redundancy protocols',
    ],
  },
  {
    id: 'troubleshoot',
    title: 'Network Troubleshooting',
    icon: '🔧',
    content: `Systematic troubleshooting is a critical skill. Use the OSI model top-down or bottom-up approach.

**Bottom-Up (Layer 1 first):**
1. Check physical cables/connections/lights (L1)
2. Verify IP/MAC config, ARP (L2)
3. Test connectivity with ping, check routing (L3)
4. Test TCP connections with telnet/netcat (L4)
5. Check services and application logs (L7)

**Top-Down:** Start at application and work down.

**Divide-and-Conquer:** Start at Layer 3 (ping) to quickly determine if L1-L4 are working, then go up/down.`,
    keyPoints: [
      'ping: L3 connectivity test',
      'traceroute/tracert: path discovery',
      'netstat: active connections and listening ports',
      'nslookup/dig: DNS resolution testing',
      'arp -a: view ARP cache',
      'wireshark/tcpdump: packet capture analysis',
      'show interfaces: CRC errors → physical issue',
    ],
  },
];

export default function SectionB() {
  const [activeTopic, setActiveTopic] = useState(topics[0]);
  const [showSim, setShowSim] = useState(false);

  return (
    <div className="section-page">
      <div className="container">
        <div className="section-header animate-fade-up">
          <div className="section-tag"><span>📅</span> Day 2–3 &nbsp;·&nbsp; Section B</div>
          <h1 className="section-title">Switching & Routing</h1>
          <p className="section-desc">
            Deep-dive into how frames traverse LANs, how STP prevents loops, and how packets
            are routed between networks using both static and dynamic protocols.
          </p>
        </div>

        <div className="topic-nav animate-fade-up">
          {topics.map(t => (
            <button key={t.id} id={`btn-topic-b-${t.id}`} className={`topic-btn ${activeTopic.id === t.id ? 'active' : ''}`}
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
                <button id={`btn-sim-b-${activeTopic.id}`} className="btn btn-primary" onClick={() => setShowSim(!showSim)}>
                  {showSim ? '🔼 Hide Simulation' : '⚡ Launch Simulation'}
                </button>
              </div>
            )}

            {showSim && activeTopic.simulation === 'stp' && <STPSimulation />}

            {/* Always show routing table for routing topics */}
            {(activeTopic.id === 'static-routing' || activeTopic.id === 'dynamic' || activeTopic.id === 'troubleshoot') && (
              <RoutingTableSim />
            )}

            {activeTopic.keyPoints && (
              <div style={{ marginTop: '28px' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '14px', fontFamily: 'var(--font-mono)' }}>
                  // KEY POINTS
                </div>
                <div className="topic-keypoints">
                  {activeTopic.keyPoints.map((kp, i) => (
                    <div key={i} className="keypoint"><div className="keypoint-dot" /><span>{kp}</span></div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Protocol Comparison */}
          {activeTopic.id === 'ospf' && (
            <div className="glass-card" style={{ padding: '28px' }}>
              <h3 style={{ color: 'var(--accent-cyan)', fontSize: '1rem', marginBottom: '16px', fontFamily: 'var(--font-mono)' }}>// ROUTING PROTOCOL COMPARISON</h3>
              <div style={{ overflowX: 'auto' }}>
                <table className="cyber-table">
                  <thead><tr><th>Protocol</th><th>Type</th><th>Algorithm</th><th>Metric</th><th>AD</th><th>Max Hops</th><th>Convergence</th></tr></thead>
                  <tbody>
                    {[
                      ['RIPv2', 'Distance Vector', 'Bellman-Ford', 'Hop Count', '120', '15', 'Slow (~3 min)'],
                      ['OSPF', 'Link State', 'Dijkstra SPF', 'Cost (BW)', '110', 'Unlimited', 'Fast (<1s)'],
                      ['EIGRP', 'Advanced DV', 'DUAL', 'BW+Delay', '90', 'Unlimited', 'Very Fast'],
                      ['BGP', 'Path Vector', 'Policy-based', 'AS Path', '20/200', 'Unlimited', 'Very Slow'],
                    ].map(row => (
                      <tr key={row[0]}>{row.map((cell, i) => <td key={i}>{cell}</td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Troubleshooting commands */}
          {activeTopic.id === 'troubleshoot' && (
            <div className="glass-card" style={{ padding: '28px' }}>
              <h3 style={{ color: 'var(--accent-cyan)', fontSize: '1rem', marginBottom: '16px', fontFamily: 'var(--font-mono)' }}>// CISCO IOS TROUBLESHOOTING COMMANDS</h3>
              <div className="code-block">
                <div className="code-block-header"><span className="code-block-lang">IOS</span></div>
                <pre className="code-block-pre">{`show ip route                    # Routing table
show ip route ospf               # OSPF routes only
show ip ospf neighbor            # OSPF adjacencies
show ip bgp summary              # BGP peers
show interfaces GigabitEthernet0/1  # Interface stats
show mac address-table           # Switch CAM table
show vlan brief                  # VLAN assignments
show spanning-tree               # STP topology
debug ip ospf events             # Live OSPF events (caution)
show arp                         # ARP cache
ping 10.0.0.1 source 192.168.1.1 # Ping with source IP`}</pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
