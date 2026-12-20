import type { ToolDocEnglish } from "./types";

export const doc: ToolDocEnglish = {
  toolName: "CIDR / Subnet Calculator",
  category: "Data",
  overview:
    "Enter an address or CIDR range (IPv4 or IPv6) and the tool shows the network address, broadcast, mask, wildcard, first and last host, total addresses, usable hosts and the kind of range (private, loopback, link-local, documentation and so on). It can also check whether an IP is inside the range and split the range into smaller subnets. Everything is computed in your browser with big integers and nothing is sent out.",
  features: [
    {
      title: "IPv4 and IPv6",
      description: "Accepts 10.0.0.0/16, single addresses (treated as /32 or /128), an address plus dotted mask (192.168.1.0 255.255.255.0), and short or full IPv6 including IPv4-embedded forms. IPv6 output follows the RFC 5952 compression rules.",
    },
    {
      title: "Correct host conventions",
      description: "For IPv4 from /30 up, the network and broadcast addresses are not hosts. /31 uses both addresses for point-to-point links (RFC 3021) and /32 is a single host. IPv6 has no broadcast.",
    },
    {
      title: "IP-in-range check and subnet splitting",
      description: "Paste an IP to see whether it falls inside the range; choose a longer prefix to split into equal subnets. The list shows at most the first 256 subnets but still reports the total.",
    },
  ],
  cheatsheet: {
    title: "Common IPv4 prefixes",
    description: "Usable hosts by prefix length.",
    headers: ["Prefix", "Mask", "Usable hosts"],
    rows: [
      ["/8", "255.0.0.0", "16,777,214"],
      ["/16", "255.255.0.0", "65,534"],
      ["/24", "255.255.255.0", "254"],
      ["/26", "255.255.255.192", "62"],
      ["/30", "255.255.255.252", "2"],
      ["/31", "255.255.255.254", "2 (point-to-point)"],
      ["/32", "255.255.255.255", "1"],
    ],
  },
  faqs: [
    {
      question: "Why does the tool warn that host bits are not zero?",
      answer: "If you enter 192.168.1.77/24, the .77 part belongs to the host portion of the range, so it is not the network address. The tool still calculates from the network address 192.168.1.0/24 and tells you so, because many firewall or routing-table configurations reject that form.",
    },
    {
      question: "What is the 100.64.0.0/10 range?",
      answer: "It is the shared address space for carrier-grade NAT (RFC 6598). It is neither private under RFC 1918 nor routable on the public Internet, so the tool labels it separately.",
    },
    {
      question: "How many addresses are in an IPv6 /64?",
      answer: "2 to the power 64, about 1.8 x 10^19. This is the standard subnet size for an IPv6 LAN because SLAAC needs 64 bits for the interface identifier.",
    },
  ],
};
