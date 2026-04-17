import { useState } from 'react';

const categories = [
  {
    id: 'linux-net',
    title: 'Linux Networking',
    icon: '🐧',
    commands: [
      { cmd: 'ip addr show', desc: 'Show all interfaces and IP addresses' },
      { cmd: 'ip route show', desc: 'Display routing table' },
      { cmd: 'ip route add 10.0.0.0/8 via 192.168.1.1', desc: 'Add static route' },
      { cmd: 'ip link set eth0 up/down', desc: 'Enable/disable interface' },
      { cmd: 'ip neigh show', desc: 'Show ARP/neighbor table' },
      { cmd: 'ss -tulnp', desc: 'Show listening ports (replaces netstat)' },
      { cmd: 'netstat -an | grep LISTEN', desc: 'All listening sockets (classic)' },
      { cmd: 'curl -I https://example.com', desc: 'Show HTTP response headers only' },
      { cmd: 'wget -O /dev/null http://host', desc: 'Test download speed' },
      { cmd: 'nmap -sV -p 1-1024 192.168.1.1', desc: 'Version scan first 1024 ports' },
      { cmd: 'hostname -I', desc: 'Show all local IP addresses' },
      { cmd: 'ethtool eth0', desc: 'Show interface speed/duplex/link status' },
    ],
  },
  {
    id: 'windows-net',
    title: 'Windows Networking',
    icon: '🪟',
    commands: [
      { cmd: 'ipconfig /all', desc: 'Full IP config including MAC, DHCP server' },
      { cmd: 'ipconfig /release && ipconfig /renew', desc: 'Release and renew DHCP lease' },
      { cmd: 'ipconfig /flushdns', desc: 'Flush DNS resolver cache' },
      { cmd: 'netstat -ano', desc: 'All connections with PID' },
      { cmd: 'netstat -ano | findstr :443', desc: 'Find process using port 443' },
      { cmd: 'arp -a', desc: 'Display ARP cache' },
      { cmd: 'arp -d *', desc: 'Clear entire ARP cache' },
      { cmd: 'route print', desc: 'Print routing table' },
      { cmd: 'route add 10.0.0.0 mask 255.0.0.0 192.168.1.1', desc: 'Add static route' },
      { cmd: 'nslookup -type=MX gmail.com 8.8.8.8', desc: 'Query MX records via Google DNS' },
      { cmd: 'pathping 8.8.8.8', desc: 'Combined tracert + ping statistics' },
      { cmd: 'net use \\\\server\\share /user:domain\\user', desc: 'Map network share' },
    ],
  },
  {
    id: 'dns-tools',
    title: 'DNS Tools',
    icon: '📖',
    commands: [
      { cmd: 'dig @8.8.8.8 example.com A', desc: 'Query A record via Google DNS' },
      { cmd: 'dig example.com MX', desc: 'Query mail exchange records' },
      { cmd: 'dig example.com TXT', desc: 'Query TXT records (SPF, DKIM)' },
      { cmd: 'dig -x 8.8.8.8', desc: 'Reverse DNS lookup (PTR record)' },
      { cmd: 'dig example.com AXFR @ns1.example.com', desc: 'DNS zone transfer (if allowed)' },
      { cmd: 'dig +trace google.com', desc: 'Trace full DNS resolution path' },
      { cmd: 'dig +short example.com', desc: 'Short output (IP only)' },
      { cmd: 'nslookup -debug example.com', desc: 'Verbose DNS query with debug info' },
      { cmd: 'host -t AAAA google.com', desc: 'Query IPv6 (AAAA) record' },
      { cmd: 'systemd-resolve --status', desc: 'Show DNS resolver configuration (Linux)' },
    ],
  },
  {
    id: 'tcpdump',
    title: 'Packet Capture (tcpdump)',
    icon: '🔬',
    commands: [
      { cmd: 'tcpdump -i eth0 -nn', desc: 'Capture on eth0, no DNS/port resolution' },
      { cmd: 'tcpdump -i eth0 -w capture.pcap', desc: 'Save capture to file' },
      { cmd: 'tcpdump -r capture.pcap', desc: 'Read from saved file' },
      { cmd: 'tcpdump -i eth0 host 192.168.1.1', desc: 'Filter by host' },
      { cmd: 'tcpdump -i eth0 port 443', desc: 'Filter by port (HTTPS)' },
      { cmd: 'tcpdump -i eth0 tcp and host 10.0.0.1', desc: 'TCP traffic to/from host' },
      { cmd: 'tcpdump -i eth0 "tcp[tcpflags] & tcp-syn != 0"', desc: 'Capture only SYN packets' },
      { cmd: 'tcpdump -i eth0 icmp', desc: 'Capture ICMP (ping) only' },
      { cmd: 'tcpdump -i eth0 not port 22', desc: 'Exclude SSH traffic' },
      { cmd: 'tcpdump -i any -s0 -nn dst port 53', desc: 'All DNS queries on any interface' },
      { cmd: 'tcpdump -i eth0 -A port 80', desc: 'Show HTTP packets in ASCII' },
    ],
  },
  {
    id: 'nmap',
    title: 'Nmap Scanning',
    icon: '🗺️',
    commands: [
      { cmd: 'nmap -sn 192.168.1.0/24', desc: 'Ping sweep — discover live hosts' },
      { cmd: 'nmap -sS 192.168.1.1', desc: 'SYN/stealth scan (requires root)' },
      { cmd: 'nmap -sV -p 80,443,22 host', desc: 'Version detection on specific ports' },
      { cmd: 'nmap -O host', desc: 'OS fingerprinting (requires root)' },
      { cmd: 'nmap -A -T4 host', desc: 'Aggressive: OS, version, scripts, traceroute' },
      { cmd: 'nmap -p- host', desc: 'Scan all 65535 ports' },
      { cmd: 'nmap --script vuln host', desc: 'Run vulnerability detection scripts' },
      { cmd: 'nmap -sU -p 53,67,161 host', desc: 'UDP scan for DNS, DHCP, SNMP' },
      { cmd: 'nmap -Pn host', desc: 'Skip ping — assume host is up (firewalled)' },
      { cmd: 'nmap --script ssl-cert host', desc: 'Show TLS certificate details' },
      { cmd: 'nmap -sV --version-intensity 9 host', desc: 'Most thorough version detection' },
    ],
  },
  {
    id: 'cisco-ios',
    title: 'Cisco IOS',
    icon: '🔀',
    commands: [
      { cmd: 'show running-config', desc: 'Display active configuration' },
      { cmd: 'show ip interface brief', desc: 'Quick summary of all interfaces + IPs' },
      { cmd: 'show ip route', desc: 'Display IP routing table' },
      { cmd: 'show mac address-table', desc: 'Display switch CAM/MAC table' },
      { cmd: 'show vlan brief', desc: 'VLAN database summary' },
      { cmd: 'show spanning-tree', desc: 'STP topology information' },
      { cmd: 'show ip ospf neighbor', desc: 'OSPF neighbor adjacencies' },
      { cmd: 'show crypto isakmp sa', desc: 'IPsec Phase 1 (IKE) SAs' },
      { cmd: 'show access-lists', desc: 'Display all ACL rules with hit counts' },
      { cmd: 'debug ip packet', desc: 'Debug IP packets (WARNING: high CPU)' },
      { cmd: 'no debug all', desc: 'Turn off all debugging immediately' },
      { cmd: 'copy running-config startup-config', desc: 'Save config to NVRAM' },
    ],
  },
  {
    id: 'firewall-tools',
    title: 'iptables / Firewall',
    icon: '🔥',
    commands: [
      { cmd: 'iptables -L -n -v', desc: 'List all rules with packet/byte counts' },
      { cmd: 'iptables -A INPUT -p tcp --dport 22 -j ACCEPT', desc: 'Allow inbound SSH' },
      { cmd: 'iptables -A INPUT -m state --state ESTABLISHED,RELATED -j ACCEPT', desc: 'Allow related traffic' },
      { cmd: 'iptables -P INPUT DROP', desc: 'Set default INPUT policy to DROP (careful!)' },
      { cmd: 'iptables -A INPUT -s 10.0.0.0/8 -j DROP', desc: 'Block all traffic from a subnet' },
      { cmd: 'iptables -t nat -A POSTROUTING -o eth0 -j MASQUERADE', desc: 'NAT masquerade for outbound' },
      { cmd: 'iptables-save > rules.v4', desc: 'Save rules to file' },
      { cmd: 'iptables-restore < rules.v4', desc: 'Restore rules from file' },
      { cmd: 'nft list ruleset', desc: 'List nftables rules (modern alternative)' },
      { cmd: 'ufw status verbose', desc: 'Ubuntu firewall status (UFW frontend)' },
      { cmd: 'ufw allow 443/tcp', desc: 'UFW: allow HTTPS' },
    ],
  },
  {
    id: 'ssl-tls',
    title: 'TLS / SSL Testing',
    icon: '🔐',
    commands: [
      { cmd: 'openssl s_client -connect example.com:443', desc: 'Test TLS connection + show cert' },
      { cmd: 'openssl x509 -in cert.pem -text -noout', desc: 'Inspect certificate details' },
      { cmd: 'openssl genrsa -out key.pem 4096', desc: 'Generate 4096-bit RSA private key' },
      { cmd: 'openssl req -new -key key.pem -out csr.pem', desc: 'Generate CSR (Certificate Signing Request)' },
      { cmd: 'openssl verify -CAfile ca.pem cert.pem', desc: 'Verify certificate against CA' },
      { cmd: 'openssl dgst -sha256 -verify pub.pem -signature sig.bin file', desc: 'Verify digital signature' },
      { cmd: 'openssl enc -aes-256-cbc -in file.txt -out file.enc', desc: 'Encrypt file with AES-256' },
      { cmd: 'sslyze --regular example.com', desc: 'Test TLS configuration (SSLyze)' },
      { cmd: 'testssl.sh example.com', desc: 'Comprehensive TLS test' },
      { cmd: 'curl -vvv https://example.com 2>&1 | grep -A5 "SSL"', desc: 'Verbose TLS info in curl' },
      { cmd: 'openssl s_client -tls1_3 -connect example.com:443', desc: 'Force TLS 1.3 connection test' },
    ],
  },
  {
    id: 'incident',
    title: 'Incident Response',
    icon: '🚑',
    commands: [
      { cmd: 'ps aux --sort=-%cpu | head -20', desc: 'Top CPU-consuming processes' },
      { cmd: 'netstat -tulnp', desc: 'All listening sockets with PID' },
      { cmd: 'ss -s', desc: 'Socket statistics summary' },
      { cmd: 'lsof -i :4444', desc: 'What process is using port 4444' },
      { cmd: 'find / -newer /tmp/ref -type f 2>/dev/null', desc: 'Files modified after reference time' },
      { cmd: 'find / -perm -4000 2>/dev/null', desc: 'Find SUID binaries (potential elevation)' },
      { cmd: 'last -20', desc: 'Show last 20 user logins' },
      { cmd: 'lastb -20', desc: 'Failed login attempts' },
      { cmd: 'journalctl -p err --since "1 hour ago"', desc: 'System errors in last hour (systemd)' },
      { cmd: 'cat /etc/crontab && crontab -l', desc: 'Check scheduled tasks/cron persistence' },
      { cmd: 'strings /proc/PID/exe | grep http', desc: 'Strings from running process binary' },
      { cmd: 'volatility -f mem.dmp imageinfo', desc: 'Analyze memory dump with Volatility' },
    ],
  },
  {
    id: 'hashing',
    title: 'Cryptography Tools',
    icon: '🔑',
    commands: [
      { cmd: 'sha256sum file.txt', desc: 'Compute SHA-256 hash of file' },
      { cmd: 'md5sum file.txt', desc: 'MD5 hash (integrity check only, not security)' },
      { cmd: 'echo "text" | sha256sum', desc: 'Hash a string inline' },
      { cmd: 'openssl passwd -6 "mypassword"', desc: 'Generate SHA-512 crypt password hash' },
      { cmd: 'hashcat -m 0 -a 0 hashes.txt wordlist.txt', desc: 'Dictionary attack on MD5 hashes' },
      { cmd: 'john --wordlist=rockyou.txt hashes.txt', desc: 'John the Ripper dictionary attack' },
      { cmd: 'gpg --gen-key', desc: 'Generate GPG key pair' },
      { cmd: 'gpg --encrypt --recipient user@email file.txt', desc: 'Encrypt file with GPG' },
      { cmd: 'gpg --sign --armor document.txt', desc: 'Digitally sign a document' },
      { cmd: 'python3 -c "import hashlib; print(hashlib.sha256(b\'data\').hexdigest())"', desc: 'Python SHA-256 hash' },
    ],
  },
];

export default function CheatSheet() {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const filtered = categories.map(cat => ({
    ...cat,
    commands: cat.commands.filter(c =>
      c.cmd.toLowerCase().includes(search.toLowerCase()) ||
      c.desc.toLowerCase().includes(search.toLowerCase())
    ),
  })).filter(cat => !activeCategory || cat.id === activeCategory)
     .filter(cat => cat.commands.length > 0);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).catch(() => {});
  };

  return (
    <div className="cheatsheet-container">
      <div className="container">
        {/* Header */}
        <div className="section-header animate-fade-up">
          <div className="section-tag"><span>📋</span> Reference Guide</div>
          <h1 className="section-title">Command Cheat Sheets</h1>
          <p className="section-desc">
            Quick-reference commands for networking, security, packet analysis, and incident response.
            Click any command to copy it to clipboard.
          </p>
        </div>

        {/* Search & Filter */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '28px', flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            id="input-cheatsheet-search"
            className="cyber-input"
            style={{ maxWidth: '360px' }}
            placeholder="🔍 Search commands..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <button id="btn-cheat-all" className={`btn ${!activeCategory ? 'btn-primary' : 'btn-secondary'} btn-sm`}
            onClick={() => setActiveCategory(null)}>All Categories</button>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {categories.map(cat => (
              <button
                key={cat.id}
                id={`btn-cheat-${cat.id}`}
                className={`btn ${activeCategory === cat.id ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                onClick={() => setActiveCategory(activeCategory === cat.id ? null : cat.id)}
              >
                {cat.icon} {cat.title}
              </button>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div style={{ display: 'flex', gap: '16px', marginBottom: '28px', flexWrap: 'wrap' }}>
          {[
            { label: 'Categories', value: categories.length },
            { label: 'Commands', value: categories.reduce((a, c) => a + c.commands.length, 0) },
            { label: 'Showing', value: filtered.reduce((a, c) => a + c.commands.length, 0) },
          ].map(s => (
            <div key={s.label} style={{ padding: '10px 16px', borderRadius: '8px', background: 'rgba(6,182,212,0.08)', border: '1px solid rgba(6,182,212,0.15)' }}>
              <span style={{ fontFamily: 'var(--font-display)', color: 'var(--accent-cyan)', fontWeight: 900, fontSize: '1.2rem' }}>{s.value}</span>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem', marginLeft: '6px' }}>{s.label}</span>
            </div>
          ))}
        </div>

        {/* Cheat Sheet Grid */}
        <div className="cheatsheet-grid">
          {filtered.map(cat => (
            <div key={cat.id} className="glass-card cheatsheet-card animate-fade-up">
              <div className="cheatsheet-card-header">
                <span style={{ fontSize: '1.2rem' }}>{cat.icon}</span>
                <span className="cheatsheet-card-title">{cat.title}</span>
                <span style={{ marginLeft: 'auto', fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                  {cat.commands.length} cmds
                </span>
              </div>
              <div className="cheatsheet-card-body">
                {cat.commands.map((cmd, i) => (
                  <div key={i} className="cheatsheet-cmd">
                    <div
                      className="cmd-code"
                      onClick={() => copyToClipboard(cmd.cmd)}
                      style={{ cursor: 'pointer' }}
                      title="Click to copy"
                    >
                      {cmd.cmd}
                    </div>
                    <div className="cmd-desc">{cmd.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: '3rem', marginBottom: '12px' }}>🔍</div>
            <div>No commands found for "<span style={{ color: 'var(--accent-cyan)' }}>{search}</span>"</div>
          </div>
        )}

        {/* Reference Tables */}
        <div style={{ marginTop: '48px' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 900, marginBottom: '24px', color: 'var(--accent-cyan)' }}>
            Quick Reference Tables
          </h2>
          <div className="grid-2">
            {/* OSI Layer Reference */}
            <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
              <div className="cheatsheet-card-header"><span>📚</span><span className="cheatsheet-card-title">OSI Model Reference</span></div>
              <div style={{ padding: '0' }}>
                <table className="cyber-table" style={{ margin: 0 }}>
                  <thead><tr><th>Layer</th><th>Name</th><th>PDU</th><th>Key Protocols</th></tr></thead>
                  <tbody>
                    {[['7','Application','Data','HTTP, FTP, DNS, SMTP, SSH'],['6','Presentation','Data','SSL/TLS, JPEG, ASCII'],['5','Session','Data','NetBIOS, RPC, NFS'],['4','Transport','Segment','TCP, UDP'],['3','Network','Packet','IP, ICMP, OSPF, BGP'],['2','Data Link','Frame','Ethernet, 802.11, ARP'],['1','Physical','Bits','RJ45, Fiber, Radio']].map(r => (
                      <tr key={r[0]}>{r.map((c,i) => <td key={i}>{c}</td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Port Reference */}
            <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
              <div className="cheatsheet-card-header"><span>🔌</span><span className="cheatsheet-card-title">Critical Port Numbers</span></div>
              <div style={{ padding: '0' }}>
                <table className="cyber-table" style={{ margin: 0 }}>
                  <thead><tr><th>Port</th><th>Protocol</th><th>Service</th></tr></thead>
                  <tbody>
                    {[['22','TCP','SSH/SFTP'],['25','TCP','SMTP'],['53','UDP/TCP','DNS'],['67','UDP','DHCP Server'],['80','TCP','HTTP'],['110','TCP','POP3'],['143','TCP','IMAP'],['161','UDP','SNMP'],['389','TCP','LDAP'],['443','TCP','HTTPS'],['445','TCP','SMB'],['514','UDP','Syslog'],['3389','TCP','RDP'],['8080','TCP','HTTP Alt'],].map(r => (
                      <tr key={r[0]}>{r.map((c,i) => <td key={i}>{c}</td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* CIDR Reference */}
            <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
              <div className="cheatsheet-card-header"><span>🧮</span><span className="cheatsheet-card-title">CIDR / Subnetting Reference</span></div>
              <div style={{ padding: '0' }}>
                <table className="cyber-table" style={{ margin: 0 }}>
                  <thead><tr><th>CIDR</th><th>Subnet Mask</th><th>Hosts</th><th>Use Case</th></tr></thead>
                  <tbody>
                    {[['/30','255.255.255.252','2','P2P Links'],['/29','255.255.255.248','6','Small segment'],['/28','255.255.255.240','14','Tiny LAN'],['/27','255.255.255.224','30','Small LAN'],['/26','255.255.255.192','62','Small LAN'],['/25','255.255.255.128','126','Medium LAN'],['/24','255.255.255.0','254','Standard LAN'],['/23','255.255.254.0','510','Larger LAN'],['/22','255.255.252.0','1022','Campus'],['/16','255.255.0.0','65534','Class B / Large'],['/8','255.0.0.0','16.7M','Class A / ISP'],].map(r => (
                      <tr key={r[0]}>{r.map((c,i) => <td key={i}>{c}</td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Attack types reference */}
            <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
              <div className="cheatsheet-card-header"><span>⚠️</span><span className="cheatsheet-card-title">Attack Types Quick Reference</span></div>
              <div style={{ padding: '0' }}>
                <table className="cyber-table" style={{ margin: 0 }}>
                  <thead><tr><th>Attack</th><th>Layer</th><th>Defense</th></tr></thead>
                  <tbody>
                    {[['ARP Spoofing','L2','DAI, Static ARP'],['MAC Flooding','L2','Port Security'],['VLAN Hopping','L2','Disable DTP, change native VLAN'],['IP Spoofing','L3','Ingress filtering (RFC2827)'],['SYN Flood','L4','SYN cookies, rate limiting'],['DoS/DDoS','L3-7','CDN, Anycast, rate limiting'],['MITM','L2-3','HTTPS, MFA, VPN'],['SQL Injection','L7','Input validation, WAF, prepared statements'],['XSS','L7','CSP, input encoding, WAF'],['Phishing','L7','MFA, security awareness training'],['Ransomware','Host','Backups, EDR, patch management'],['Pass-the-Hash','L4','Restrict NTLM, Kerberos, MFA'],].map(r => (
                      <tr key={r[0]}>{r.map((c,i) => <td key={i}>{c}</td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <div className="info-box info-box-note" style={{ marginTop: '32px' }}>
          <span>💡</span>
          <div>
            <strong>Pro Tip:</strong> Click any command in the cards above to copy it to your clipboard.
            For lab practice, tools like GNS3, EVE-NG, Packet Tracer, and TryHackMe provide safe environments
            to apply these commands.
          </div>
        </div>
      </div>
    </div>
  );
}
