/**
 * SafeRoute — Multi-Corridor Intelligence Dataset
 * Corridors:
 *  1. "ludhiana"   -> Jalandhar to Ludhiana (NH-44 / Grand Trunk Road, ~61.4 km)
 *  2. "chandigarh" -> Jalandhar to Chandigarh (NH-44 -> NH-344A -> NH-205, ~144.0 km)
 */

window.SAFEROUTE_DATA = {
  corridors: {
    ludhiana: {
      id: "ludhiana",
      shortLabel: "Jalandhar → Ludhiana",
      name: "Jalandhar → Ludhiana",
      highway: "NH-44 (Grand Trunk Road)",
      distanceKm: 61.4,
      estimatedDurationDay: "1 hr 15 min",
      estimatedDurationNight: "1 hr 25 min",
      accentColor: "#2563eb",
      origin: { name: "Jalandhar City (BMC Chowk)", short: "Jalandhar (0 km)", lat: 31.3260, lng: 75.5762 },
      destination: { name: "Ludhiana (Clock Tower / GT Rd)", short: "Ludhiana (61.4 km)", lat: 30.9010, lng: 75.8573 },
      waypoints: [
        [31.3260, 75.5762], // Jalandhar City
        [31.3120, 75.6153], // PAP Chowk
        [31.3018, 75.6301], // Rama Mandi
        [31.2536, 75.7037], // Chaheru / LPU
        [31.2229, 75.7701], // Phagwara
        [31.1275, 75.7715], // Goraya
        [31.0163, 75.7882], // Phillaur
        [30.9890, 75.7904], // Ladhowal Toll Plaza
        [30.9365, 75.8330], // Jalandhar Bypass Ludhiana
        [30.9010, 75.8573]  // Ludhiana Central
      ],
      fallbackRouteCoords: [
        [31.3260, 75.5762],
        [31.3210, 75.5920],
        [31.3155, 75.6050],
        [31.3120, 75.6153],
        [31.3068, 75.6238],
        [31.3018, 75.6301],
        [31.2880, 75.6505],
        [31.2715, 75.6760],
        [31.2536, 75.7037],
        [31.2390, 75.7350],
        [31.2295, 75.7565],
        [31.2229, 75.7701],
        [31.2020, 75.7745],
        [31.1680, 75.7720],
        [31.1275, 75.7715],
        [31.0840, 75.7775],
        [31.0450, 75.7835],
        [31.0163, 75.7882],
        [31.0030, 75.7895],
        [30.9890, 75.7904],
        [30.9685, 75.8030],
        [30.9505, 75.8180],
        [30.9365, 75.8330],
        [30.9255, 75.8455],
        [30.9135, 75.8535],
        [30.9010, 75.8573]
      ],
      scores: {
        day: {
          overall: 76,
          label: "Moderate Caution",
          tone: "moderate",
          summary: "Well-patrolled 6-lane NH-44 stretch with strong medical coverage near urban hubs. Watch for heavy merging at PAP Chowk, Rama Mandi, and Phagwara.",
          metrics: { roadSafety: 72, crimeSecurity: 82, emergencyAccess: 86, surfaceVisibility: 78 }
        },
        night: {
          overall: 59,
          label: "Elevated Caution",
          tone: "high",
          summary: "Increased night risk due to freight truck convoys, low-visibility fog near the Sutlej Bridge, and dimly lit service-lane exits around Goraya and Ladhowal.",
          metrics: { roadSafety: 54, crimeSecurity: 66, emergencyAccess: 74, surfaceVisibility: 48 }
        }
      },
      segments: [
        {
          id: "ludh-seg-1",
          name: "Jalandhar City – PAP Chowk – Rama Mandi",
          kmRange: "0.0 – 7.5 km",
          riskDay: "high",
          riskNight: "high",
          scoreDay: 64,
          scoreNight: 55,
          summary: "Dense urban merge zone with multi-directional flyover traffic, buses stopping near PAP Chowk, and heavy evening congestion at Rama Mandi.",
          advisoryDay: "Keep to middle lanes before PAP Chowk flyover; watch for sudden two-wheeler lane changes.",
          advisoryNight: "High heavy-vehicle volume entering from Hoshiarpur/Amritsar bypass; maintain safe braking gap.",
          coords: [[31.3260, 75.5762], [31.3210, 75.5920], [31.3155, 75.6050], [31.3120, 75.6153], [31.3068, 75.6238], [31.3018, 75.6301]]
        },
        {
          id: "ludh-seg-2",
          name: "Rama Mandi – Chaheru / LPU – Phagwara",
          kmRange: "7.5 – 22.0 km",
          riskDay: "moderate",
          riskNight: "moderate",
          scoreDay: 74,
          scoreNight: 62,
          summary: "High student and pedestrian activity near Chaheru/LPU Law Gate with frequent e-rickshaw crossings and service-road merges.",
          advisoryDay: "Expect pedestrian crossings and sudden U-turns near Chaheru and Haveli stretch.",
          advisoryNight: "Watch for unlit parked commercial vehicles along service shoulders near Phagwara entry.",
          coords: [[31.3018, 75.6301], [31.2880, 75.6505], [31.2715, 75.6760], [31.2536, 75.7037], [31.2390, 75.7350], [31.2295, 75.7565], [31.2229, 75.7701]]
        },
        {
          id: "ludh-seg-3",
          name: "Phagwara Urban Stretch – Goraya",
          kmRange: "22.0 – 33.5 km",
          riskDay: "low",
          riskNight: "moderate",
          scoreDay: 84,
          scoreNight: 66,
          summary: "Elevated flyover bypasses central Phagwara congestion, transitioning into a fast 6-lane semi-rural stretch toward Goraya.",
          advisoryDay: "Smooth highway cruise; watch speed traps and Sugar Mill crossing traffic below the flyover.",
          advisoryNight: "Reduced street lighting between Phagwara outskirts and Goraya; avoid stopping on unlit shoulders.",
          coords: [[31.2229, 75.7701], [31.2020, 75.7745], [31.1680, 75.7720], [31.1275, 75.7715]]
        },
        {
          id: "ludh-seg-4",
          name: "Goraya – Phillaur – Sutlej River Bridge",
          kmRange: "33.5 – 46.5 km",
          riskDay: "moderate",
          riskNight: "high",
          scoreDay: 75,
          scoreNight: 51,
          summary: "Crosses the historic Sutlej River bridge (Doaba–Malwa border). Prone to dense winter fog, bridge bottlenecks, and wrong-side tractor merges.",
          advisoryDay: "Slow down approaching Phillaur chowk and Sutlej Bridge expansion joints.",
          advisoryNight: "Severe fog pocket near Sutlej riverbed (Nov–Feb) and slow-moving agricultural/freight vehicles.",
          coords: [[31.1275, 75.7715], [31.0840, 75.7775], [31.0450, 75.7835], [31.0163, 75.7882], [31.0030, 75.7895]]
        },
        {
          id: "ludh-seg-5",
          name: "Ladhowal Toll Plaza – Jalandhar Bypass",
          kmRange: "46.5 – 55.0 km",
          riskDay: "high",
          riskNight: "high",
          scoreDay: 68,
          scoreNight: 54,
          summary: "Major freight toll bottleneck at Ladhowal followed by high-speed merging into Ludhiana's northern industrial ring.",
          advisoryDay: "FASTag lane queues during peak hours; watch for abrupt lane shifts past the toll barrier.",
          advisoryNight: "Heavy multi-axle truck queuing before Ladhowal Toll and poor lane discipline near Jalandhar Bypass.",
          coords: [[31.0030, 75.7895], [30.9890, 75.7904], [30.9685, 75.8030], [30.9505, 75.8180], [30.9365, 75.8330]]
        },
        {
          id: "ludh-seg-6",
          name: "Jalandhar Bypass – Salem Tabri – Ludhiana",
          kmRange: "55.0 – 61.4 km",
          riskDay: "moderate",
          riskNight: "moderate",
          scoreDay: 73,
          scoreNight: 63,
          summary: "Dense urban Ludhiana entry via Basti Jodhewal and Salem Tabri with commercial autos, local buses, and market crossings.",
          advisoryDay: "Heavy urban congestion at Basti Jodhewal and Samrala/Clock Tower approaches.",
          advisoryNight: "Watch for late-night cargo unloading trucks near wholesale markets and narrow service lanes.",
          coords: [[30.9365, 75.8330], [30.9255, 75.8455], [30.9135, 75.8535], [30.9010, 75.8573]]
        }
      ],
      points: [
        {
          id: "ludh-acc-1",
          category: "accident",
          title: "PAP Chowk Flyover Merge Blackspot",
          km: 4.1,
          severity: "high",
          lat: 31.3122,
          lng: 75.6150,
          location: "PAP Chowk, Jalandhar",
          reportedPeriod: "Historical Cluster (2022–2025)",
          summary: "High-frequency collision zone due to sudden bus stops beneath the flyover and multi-highway convergence from Amritsar, Pathankot, and Phagwara.",
          guidance: "Avoid sudden lane switches within 400m of the flyover ramp; stay alert for cross-merging buses."
        },
        {
          id: "ludh-acc-2",
          category: "accident",
          title: "Chaheru / LPU Law Gate Crossing Cluster",
          km: 13.6,
          severity: "high",
          lat: 31.2538,
          lng: 75.7034,
          location: "Chaheru (Near LPU), NH-44",
          reportedPeriod: "Recurring Peak-Hour Blackspot",
          summary: "Elevated rate of two-wheeler and pedestrian side-impact collisions where campus commuters and local autos exit onto the main highway.",
          guidance: "Reduce speed to 60 km/h past the Chaheru footbridge and watch the left service-road merge."
        },
        {
          id: "ludh-acc-3",
          category: "accident",
          title: "Goraya Railway Overbridge Exit Crash Zone",
          km: 33.4,
          severity: "medium",
          lat: 31.1282,
          lng: 75.7716,
          location: "Goraya Bypass, NH-44",
          reportedPeriod: "Historical Cluster (2023–2025)",
          summary: "Rear-end collisions reported on the descent toward Goraya town exit when fast-moving vehicles encounter slow local traffic.",
          guidance: "Maintain a 3-second following distance descending the Goraya flyover."
        },
        {
          id: "ludh-acc-4",
          category: "accident",
          title: "Sutlej Bridge Fog Pile-Up Zone",
          km: 45.8,
          severity: "high",
          lat: 31.0032,
          lng: 75.7896,
          location: "Sutlej River Bridge (Phillaur–Ladhowal)",
          reportedPeriod: "Seasonal Winter Blackspot",
          summary: "Multi-vehicle rear-end pile-ups occur during early morning dense fog between December and February as lanes narrow across the bridge.",
          guidance: "Use fog lamps and keep speed under 50 km/h in mist; never stop on the main carriageway."
        },
        {
          id: "ludh-acc-5",
          category: "accident",
          title: "Basti Jodhewal Chowk Freight–Auto Conflict",
          km: 56.8,
          severity: "medium",
          lat: 30.9275,
          lng: 75.8442,
          location: "Basti Jodhewal, Ludhiana",
          reportedPeriod: "Urban Intersection Blackspot",
          summary: "Frequent minor-to-moderate collisions involving commercial autos and heavy vehicles turning off the elevated corridor.",
          guidance: "Expect abrupt braking near chowk signal transitions and keep clear of truck blind spots."
        },
        {
          id: "ludh-crm-1",
          category: "crime",
          title: "Rama Mandi Night Pick-Up & Snatching Advisory",
          km: 5.8,
          severity: "medium",
          lat: 31.3025,
          lng: 75.6295,
          location: "Rama Mandi Chowk, Jalandhar",
          reportedPeriod: "Late Evening Advisory (9 PM – 5 AM)",
          summary: "Reported incidents of phone snatching and unlicensed cab solicitation targeting solo passengers near dimly lit service lanes.",
          guidance: "Wait inside well-lit petrol stations or verified bus bays; use tracked ride-hailing."
        },
        {
          id: "ludh-crm-2",
          category: "crime",
          title: "Ladhowal Toll Breakdown Vulnerability Alert",
          km: 47.4,
          severity: "medium",
          lat: 30.9845,
          lng: 75.7928,
          location: "South of Ladhowal Toll Plaza",
          reportedPeriod: "Night Freight Corridor Advisory",
          summary: "Stranded motorists near truck-parking edges have reported intimidation or overcharging by unverified roadside mechanics at night.",
          guidance: "Call NHAI Highway Helpline 1033 or Ladhowal Police Station directly for verified assistance."
        },
        {
          id: "ludh-crm-3",
          category: "crime",
          title: "Jalandhar Bypass (Ludhiana) Night Transit Caution",
          km: 55.1,
          severity: "medium",
          lat: 30.9368,
          lng: 75.8332,
          location: "Jalandhar Bypass Chowk, Ludhiana",
          reportedPeriod: "Nighttime Advisory",
          summary: "Heavy passenger disembarkation point with occasional pickpocketing and unverified auto-rickshaw fare disputes late at night.",
          guidance: "Keep valuables secured, confirm fares before boarding, and stay near the illuminated police checkpost."
        },
        {
          id: "ludh-haz-1",
          category: "hazard",
          title: "Sutlej Riverbank Dense Winter Fog Pocket",
          km: 45.2,
          severity: "high",
          lat: 31.0070,
          lng: 75.7892,
          location: "Phillaur–Sutlej Bridge Approach",
          reportedPeriod: "Seasonal (Nov–Feb) • 11 PM – 9 AM",
          summary: "River moisture causes sudden visibility drops below 30 meters across the bridge deck and embankment approaches.",
          guidance: "Follow reflective cat-eye lane markings and avoid overtaking on the bridge."
        },
        {
          id: "ludh-haz-2",
          category: "hazard",
          title: "Ladhowal Toll Plaza Heavy Queue Bottleneck",
          km: 47.0,
          severity: "medium",
          lat: 30.9890,
          lng: 75.7904,
          location: "Ladhowal Toll Plaza, NH-44",
          reportedPeriod: "Daily Peak (8–11 AM, 6–10 PM)",
          summary: "One of Punjab's busiest toll plazas; commercial freight lanes frequently spill back 300–600 meters onto the main carriageway.",
          guidance: "Keep FASTag funded; watch early brake lights approaching from the Sutlej Bridge curve."
        },
        {
          id: "ludh-haz-3",
          category: "hazard",
          title: "Phagwara Sugar Mill Service-Lane Waterlogging",
          km: 21.8,
          severity: "medium",
          lat: 31.2242,
          lng: 75.7690,
          location: "Phagwara NH-44 Flyover Base",
          reportedPeriod: "Ongoing Congestion Hazard",
          summary: "Waterlogging during monsoon and heavy local bus/tractor convergence on service lanes beneath the main flyover.",
          guidance: "Use the elevated NH-44 flyover for through-traffic; avoid service lanes during rain."
        },
        {
          id: "ludh-pol-1",
          category: "police",
          title: "Rama Mandi Police Station",
          km: 5.7,
          severity: "safe",
          lat: 31.3038,
          lng: 75.6318,
          location: "Rama Mandi, Jalandhar",
          hours: "24/7 Emergency Response",
          phone: "112 / 0181-2412100",
          distanceFromRoute: "0.2 km off NH-44",
          summary: "Primary station covering PAP Chowk, Rama Mandi flyover, and Jalandhar Cantt NH-44 exit corridor."
        },
        {
          id: "ludh-pol-2",
          category: "police",
          title: "Phagwara City Police Station",
          km: 22.4,
          severity: "safe",
          lat: 31.2210,
          lng: 75.7725,
          location: "GT Road, Phagwara",
          hours: "24/7 Emergency Response",
          phone: "112 / 01824-260200",
          distanceFromRoute: "0.4 km off NH-44",
          summary: "Covers central Phagwara GT Road, Chaheru/LPU stretch (with Sadar unit), and bus stand."
        },
        {
          id: "ludh-pol-3",
          category: "police",
          title: "Goraya Police Post (Highway Unit)",
          km: 33.6,
          severity: "safe",
          lat: 31.1268,
          lng: 75.7702,
          location: "GT Road, Goraya",
          hours: "24/7 Highway Patrol",
          phone: "112 / 181",
          distanceFromRoute: "0.1 km on NH-44",
          summary: "Mid-corridor highway police post handling traffic incidents between Phagwara and Phillaur."
        },
        {
          id: "ludh-pol-4",
          category: "police",
          title: "Phillaur Police Station",
          km: 44.2,
          severity: "safe",
          lat: 31.0185,
          lng: 75.7878,
          location: "GT Road, Phillaur",
          hours: "24/7 Emergency Response",
          phone: "112 / 01826-222026",
          distanceFromRoute: "0.2 km off NH-44",
          summary: "Protects Phillaur town stretch and northern approach to the Sutlej River bridge."
        },
        {
          id: "ludh-pol-5",
          category: "police",
          title: "Ladhowal Police Station",
          km: 48.3,
          severity: "safe",
          lat: 30.9765,
          lng: 75.7980,
          location: "Ladhowal, NH-44",
          hours: "24/7 Highway & Toll Jurisdiction",
          phone: "112 / 0161-2803100",
          distanceFromRoute: "0.1 km on NH-44",
          summary: "Covers Ladhowal Toll Plaza, southern Sutlej bridge border, and northern Ludhiana highway entry."
        },
        {
          id: "ludh-pol-6",
          category: "police",
          title: "Salem Tabri Police Station",
          km: 56.2,
          severity: "safe",
          lat: 30.9318,
          lng: 75.8390,
          location: "Salem Tabri, GT Road, Ludhiana",
          hours: "24/7 Urban Response",
          phone: "112 / 0161-2740100",
          distanceFromRoute: "0.2 km on NH-44",
          summary: "Urban Ludhiana station covering Jalandhar Bypass, Salem Tabri, and northern GT Road."
        },
        {
          id: "ludh-hos-1",
          category: "hospital",
          title: "Fortis Hospital Jalandhar",
          km: 1.5,
          severity: "safe",
          lat: 31.3340,
          lng: 75.5820,
          location: "Near Reru Chowk / Pathankot Bypass, Jalandhar",
          hours: "24/7 Level-1 Trauma & Cardiac",
          phone: "108 / 0181-5241000",
          distanceFromRoute: "1.2 km from PAP Chowk",
          summary: "Major tertiary trauma center with 24/7 emergency ICU, neurosurgery, and ambulance dispatch."
        },
        {
          id: "ludh-hos-2",
          category: "hospital",
          title: "Capitol Hospital (NH-44 Corridor)",
          km: 3.9,
          severity: "safe",
          lat: 31.3185,
          lng: 75.6140,
          location: "Pathankot-Jalandhar Bypass near PAP Chowk",
          hours: "24/7 Emergency & Trauma",
          phone: "108 / 0181-2366666",
          distanceFromRoute: "0.6 km from PAP Chowk",
          summary: "Multi-specialty hospital positioned directly near the PAP Chowk interchange for rapid trauma care."
        },
        {
          id: "ludh-hos-3",
          category: "hospital",
          title: "Civil Hospital (SDH) Phagwara",
          km: 22.8,
          severity: "safe",
          lat: 31.2195,
          lng: 75.7755,
          location: "GT Road, Phagwara",
          hours: "24/7 Emergency & 108 Base",
          phone: "108 / 01824-260322",
          distanceFromRoute: "0.5 km off NH-44",
          summary: "Primary public emergency hospital and 108 ambulance hub serving Phagwara, Chaheru, and Goraya."
        },
        {
          id: "ludh-hos-4",
          category: "hospital",
          title: "Sub-Divisional Hospital (SDH) Phillaur",
          km: 44.5,
          severity: "safe",
          lat: 31.0160,
          lng: 75.7860,
          location: "Phillaur Town, near NH-44",
          hours: "24/7 Emergency Stabilization",
          phone: "108 / 01826-222055",
          distanceFromRoute: "0.4 km off NH-44",
          summary: "Mid-corridor stabilization center immediately north of the Sutlej River bridge."
        },
        {
          id: "ludh-hos-5",
          category: "hospital",
          title: "Dayanand Medical College & Hospital (DMCH)",
          km: 59.5,
          severity: "safe",
          lat: 30.9143,
          lng: 75.8230,
          location: "Tagore Nagar, Civil Lines, Ludhiana",
          hours: "24/7 Premier Trauma & Burn Center",
          phone: "108 / 0161-4688800",
          distanceFromRoute: "2.4 km from GT Road",
          summary: "One of North India's foremost tertiary trauma centers serving the Ludhiana–Ladhowal corridor."
        },
        {
          id: "ludh-hos-6",
          category: "hospital",
          title: "Christian Medical College & Hospital (CMCH)",
          km: 61.2,
          severity: "safe",
          lat: 30.9082,
          lng: 75.8648,
          location: "Brown Road, near Clock Tower, Ludhiana",
          hours: "24/7 Emergency & Trauma Care",
          phone: "108 / 0161-2115000",
          distanceFromRoute: "0.9 km from Ludhiana Center",
          summary: "Historic Level-1 multi-specialty hospital with rapid emergency trauma intake near central GT Road."
        },
        {
          id: "ludh-his-1",
          category: "history",
          era: "Ancient – 1846 CE",
          title: "Jalandhar (Ancient Trigarta) & Cantonment Heritage",
          km: 0.0,
          severity: "info",
          lat: 31.3260,
          lng: 75.5762,
          location: "Jalandhar City",
          summary: "Referenced in the Mahabharata as the capital of the Trigarta kingdom. Later became a Mughal and Sikh Confederacy hub, and in 1846 a major British Army Cantonment along the Grand Trunk Road."
        },
        {
          id: "ludh-his-2",
          category: "history",
          era: "3rd Century BCE – 1540 CE",
          title: "The Grand Trunk Road (Sadak-e-Azam / NH-44)",
          km: 15.0,
          severity: "info",
          lat: 31.2460,
          lng: 75.7200,
          location: "Chaheru – Phagwara Corridor",
          summary: "Traces the ancient Uttarapatha trade route expanded by the Mauryans and rebuilt by Sher Shah Suri in the 16th century with kos minars (distance pillars) and traveler sarais."
        },
        {
          id: "ludh-his-3",
          category: "history",
          era: "1809 CE (Sikh Empire)",
          title: "Phillaur Fort (Maharaja Ranjit Singh Fort)",
          km: 44.8,
          severity: "info",
          lat: 31.0117,
          lng: 75.7898,
          location: "Phillaur, North Bank of Sutlej",
          summary: "Originally a Mughal sarai under Shah Jahan, redesigned into a star-bastioned frontier fortress in 1809 by Maharaja Ranjit Singh. Since 1891, it has housed the Punjab Police Academy."
        },
        {
          id: "ludh-his-4",
          category: "history",
          era: "1809 Treaty Boundary",
          title: "Sutlej River Crossing (Doaba – Malwa Frontier)",
          km: 45.8,
          severity: "info",
          lat: 31.0020,
          lng: 75.7896,
          location: "Sutlej River Bridge",
          summary: "Historic cultural boundary between Punjab's Doaba and Malwa regions, and the formal frontier under the 1809 Treaty of Amritsar."
        },
        {
          id: "ludh-his-5",
          category: "history",
          era: "1480 CE – 1906 CE",
          title: "Ludhiana (Lodhi Dynasty) & Clock Tower",
          km: 61.4,
          severity: "info",
          lat: 30.9010,
          lng: 75.8573,
          location: "Ghanta Ghar, Ludhiana",
          summary: "Founded in 1480 CE under the Lodi dynasty ('Lodiana'). Evolved into India's woollen and hosiery powerhouse, anchored by the 1906 Victoria Clock Tower near Old GT Road."
        }
      ]
    },

    chandigarh: {
      id: "chandigarh",
      shortLabel: "Jalandhar → Chandigarh",
      name: "Jalandhar → Chandigarh",
      highway: "NH-44 → NH-344A → NH-205",
      distanceKm: 144.0,
      estimatedDurationDay: "2 hr 35 min",
      estimatedDurationNight: "2 hr 55 min",
      accentColor: "#0d9488",
      origin: { name: "Jalandhar City (BMC Chowk)", short: "Jalandhar (0 km)", lat: 31.3260, lng: 75.5762 },
      destination: { name: "Chandigarh (Sector 17 / Tribune Entry)", short: "Chandigarh (144 km)", lat: 30.7333, lng: 76.7794 },
      waypoints: [
        [31.3260, 75.5762], // Jalandhar
        [31.3018, 75.6301], // Rama Mandi
        [31.2229, 75.7701], // Phagwara (NH-344A takeoff)
        [31.1887, 75.9950], // Banga
        [31.1300, 76.1100], // Nawanshahr (SBS Nagar)
        [31.0606, 76.3016], // Balachaur
        [30.9659, 76.5230], // Ropar (Rupnagar)
        [30.8300, 76.5700], // Kurali
        [30.7446, 76.6525], // Kharar
        [30.7333, 76.7794]  // Chandigarh
      ],
      fallbackRouteCoords: [
        [31.3260, 75.5762],
        [31.3120, 75.6153],
        [31.3018, 75.6301],
        [31.2536, 75.7037],
        [31.2229, 75.7701], // Phagwara
        [31.2080, 75.8680],
        [31.1887, 75.9950], // Banga
        [31.1647, 76.0240], // Khatkar Kalan
        [31.1300, 76.1100], // Nawanshahr
        [31.0950, 76.2100],
        [31.0606, 76.3016], // Balachaur
        [31.0150, 76.4150],
        [30.9659, 76.5230], // Ropar
        [30.9020, 76.5480],
        [30.8300, 76.5700], // Kurali
        [30.7850, 76.6120],
        [30.7446, 76.6525], // Kharar
        [30.7390, 76.7150],
        [30.7333, 76.7794]  // Chandigarh
      ],
      scores: {
        day: {
          overall: 80,
          label: "Good Corridor",
          tone: "low",
          summary: "Modern 4-lane NH-344A bypasses urban centers at Banga and Nawanshahr, offering smoother transit than NH-44—with heavy bottlenecks at Kharar and Ropar.",
          metrics: { roadSafety: 78, crimeSecurity: 85, emergencyAccess: 82, surfaceVisibility: 80 }
        },
        night: {
          overall: 63,
          label: "Moderate Caution",
          tone: "moderate",
          summary: "Long semi-rural stretches across SBS Nagar and Balachaur foothills have sparse lighting; watch for tipper trucks near Ropar–Kurali and winter fog near the Sutlej canal.",
          metrics: { roadSafety: 60, crimeSecurity: 70, emergencyAccess: 72, surfaceVisibility: 52 }
        }
      },
      segments: [
        {
          id: "chd-seg-1",
          name: "Jalandhar – Rama Mandi – Phagwara",
          kmRange: "0.0 – 22.0 km",
          riskDay: "high",
          riskNight: "high",
          scoreDay: 68,
          scoreNight: 57,
          summary: "Shared NH-44 exit out of Jalandhar before branching east onto NH-344A at Phagwara.",
          advisoryDay: "Keep left near Phagwara exit ramp to join NH-344A toward Banga/Nawanshahr.",
          advisoryNight: "Watch pedestrian/student crossings near Chaheru and heavy merging at PAP Chowk.",
          coords: [[31.3260, 75.5762], [31.3120, 75.6153], [31.3018, 75.6301], [31.2536, 75.7037], [31.2229, 75.7701]]
        },
        {
          id: "chd-seg-2",
          name: "Phagwara – Banga – Khatkar Kalan – Nawanshahr",
          kmRange: "22.0 – 59.0 km",
          riskDay: "low",
          riskNight: "moderate",
          scoreDay: 86,
          scoreNight: 67,
          summary: "Clean 4-lane divided highway with town bypasses around Banga and Nawanshahr (SBS Nagar) through agrarian Doaba plains.",
          advisoryDay: "Watch for tractor-trolley merges near Behram and Khatkar Kalan village exits.",
          advisoryNight: "Unlit agricultural crossings between Banga and Nawanshahr; use high beams carefully.",
          coords: [[31.2229, 75.7701], [31.2080, 75.8680], [31.1887, 75.9950], [31.1647, 76.0240], [31.1300, 76.1100]]
        },
        {
          id: "chd-seg-3",
          name: "Nawanshahr – Balachaur – Shivalik Foothills",
          kmRange: "59.0 – 86.0 km",
          riskDay: "low",
          riskNight: "moderate",
          scoreDay: 83,
          scoreNight: 62,
          summary: "Gentle curves along the Kandi/Shivalik foothills past Balachaur with mining/sand-freight truck movement near riverbeds.",
          advisoryDay: "Maintain lane discipline near Balachaur bypass and watch slow uphill freight.",
          advisoryNight: "Sparse emergency rest stops between Balachaur and Ropar; refuel at Nawanshahr or Balachaur.",
          coords: [[31.1300, 76.1100], [31.0950, 76.2100], [31.0606, 76.3016], [31.0150, 76.4150]]
        },
        {
          id: "chd-seg-4",
          name: "Ropar (Rupnagar) Sutlej Crossing – NH-205 Merge",
          kmRange: "86.0 – 109.0 km",
          riskDay: "moderate",
          riskNight: "high",
          scoreDay: 74,
          scoreNight: 56,
          summary: "Major highway junction where NH-344A meets NH-205 near the Sutlej River and Sirhind Canal at Rupnagar.",
          advisoryDay: "Watch heavy tipper-truck traffic merging from Himachal/Kiratpur Sahib corridor.",
          advisoryNight: "River/canal mist reduces visibility around Ropar bridge; watch unlit construction/roadside trucks.",
          coords: [[31.0150, 76.4150], [30.9659, 76.5230], [30.9020, 76.5480]]
        },
        {
          id: "chd-seg-5",
          name: "Ropar – Kurali – Kharar Approach",
          kmRange: "109.0 – 133.0 km",
          riskDay: "high",
          riskNight: "moderate",
          scoreDay: 67,
          scoreNight: 60,
          summary: "High-density commuter & industrial corridor through Kurali and Kharar with frequent local buses, intersections, and Tricity rush-hour bottlenecks.",
          advisoryDay: "Expect 15–25 min delays at Kurali bypass and Kharar elevated flyover merges.",
          advisoryNight: "Sudden median cuts and fast commuter traffic approaching Kharar–Mohali.",
          coords: [[30.9020, 76.5480], [30.8300, 76.5700], [30.7850, 76.6120], [30.7446, 76.6525]]
        },
        {
          id: "chd-seg-6",
          name: "Kharar – Mohali – Chandigarh Entry",
          kmRange: "133.0 – 144.0 km",
          riskDay: "moderate",
          riskNight: "low",
          scoreDay: 82,
          scoreNight: 78,
          summary: "Well-lit, CCTV-monitored Tricity avenue network entering Chandigarh via Sector 39 / Dakshin Marg / Madhya Marg.",
          advisoryDay: "Strict speed cameras (60 km/h) and traffic signal discipline inside Chandigarh limits.",
          advisoryNight: "Well-illuminated urban sectors with active Chandigarh Police PCR patrolling.",
          coords: [[30.7446, 76.6525], [30.7390, 76.7150], [30.7333, 76.7794]]
        }
      ],
      points: [
        {
          id: "chd-acc-1",
          category: "accident",
          title: "Phagwara–Banga NH-344A Takeoff Interchange",
          km: 22.5,
          severity: "medium",
          lat: 31.2215,
          lng: 75.7785,
          location: "Phagwara East Bypass, NH-344A",
          reportedPeriod: "Junction Conflict Zone",
          summary: "Traffic branching off NH-44 onto NH-344A crosses local Phagwara commuter streams at high speed.",
          guidance: "Signal early before taking the Banga/Chandigarh exit ramp off NH-44."
        },
        {
          id: "chd-acc-2",
          category: "accident",
          title: "Behram – Banga Agrarian Crossing Blackspot",
          km: 41.0,
          severity: "medium",
          lat: 31.1960,
          lng: 75.9480,
          location: "Behram–Banga Stretch, NH-344A",
          reportedPeriod: "Seasonal Harvest Cluster",
          summary: "Collisions involving slow-moving sugarcane/wheat tractor-trolleys entering the fast 4-lane carriageway.",
          guidance: "Watch median gaps closely during early morning and dusk hours."
        },
        {
          id: "chd-acc-3",
          category: "accident",
          title: "Ropar NH-344A / NH-205 Merge Blackspot",
          km: 105.0,
          severity: "high",
          lat: 30.9665,
          lng: 76.5210,
          location: "Rupnagar (Ropar) Highway Junction",
          reportedPeriod: "Recurring Heavy-Vehicle Cluster",
          summary: "Heavy gravel tippers descending from Anandpur Sahib/Himachal converge with Jalandhar–Chandigarh traffic near bridge ramps.",
          guidance: "Reduce speed entering Ropar junction; avoid overtaking heavy trucks on the bridge approaches."
        },
        {
          id: "chd-acc-4",
          category: "accident",
          title: "Kurali – Kharar Elevated Corridor Merge Zone",
          km: 131.5,
          severity: "high",
          lat: 30.7520,
          lng: 76.6435,
          location: "Kharar Entry, Mohali District",
          reportedPeriod: "High-Density Commuter Blackspot",
          summary: "Dense weaving of local buses, two-wheelers, and airport/Chandigarh traffic entering the Kharar flyover.",
          guidance: "Stay in the right-center lane if heading straight toward Sector 39 / Chandigarh."
        },
        {
          id: "chd-crm-1",
          category: "crime",
          title: "Balachaur – Ropar Isolated Night Stretch Advisory",
          km: 88.0,
          severity: "medium",
          lat: 31.0380,
          lng: 76.3650,
          location: "Balachaur–Ropar Highway",
          reportedPeriod: "Nighttime Safety Watch (11 PM – 5 AM)",
          summary: "Long rural highway stretch with limited late-night fuel stations and sparse cellular/roadside assistance pockets.",
          guidance: "Keep fuel above 1/3 before crossing Nawanshahr; avoid stopping on unlit shoulders."
        },
        {
          id: "chd-crm-2",
          category: "crime",
          title: "Kharar Bus Stand Late-Evening Transit Caution",
          km: 133.2,
          severity: "low",
          lat: 30.7446,
          lng: 76.6525,
          location: "Kharar Main Chowk",
          reportedPeriod: "Evening Commuter Advisory",
          summary: "Crowded transit interchange with occasional pickpocketing and unverified shared-cab touting after dark.",
          guidance: "Use verified Tricity buses or tracked cabs; keep bags secured in crowds."
        },
        {
          id: "chd-haz-1",
          category: "hazard",
          title: "Balachaur Foothill Crosswinds & Gravel Haulage",
          km: 79.5,
          severity: "medium",
          lat: 31.0606,
          lng: 76.3016,
          location: "Balachaur Bypass, NH-344A",
          reportedPeriod: "Active Heavy Freight Zone",
          summary: "Sand and stone-crusher haulage vehicles occasionally leave loose grit on curves and travel below highway speed.",
          guidance: "Leave extra braking margin on turns and keep clear of uncovered aggregate trucks."
        },
        {
          id: "chd-haz-2",
          category: "hazard",
          title: "Ropar Headworks Canal Fog & Mist Pocket",
          km: 103.5,
          severity: "high",
          lat: 30.9775,
          lng: 76.5175,
          location: "Sutlej & Sirhind Canal, Rupnagar",
          reportedPeriod: "Seasonal Winter Hazard (Dec–Feb)",
          summary: "Waterbodies around Ropar Headworks generate thick morning fog reducing visibility sharply across highway bridges.",
          guidance: "Switch on fog lights early and stay strictly within lane markings."
        },
        {
          id: "chd-haz-3",
          category: "hazard",
          title: "Kharar – Mohali Peak-Hour Bottleneck & Speed Traps",
          km: 136.0,
          severity: "medium",
          lat: 30.7405,
          lng: 76.6880,
          location: "Kharar–Chandigarh Highway",
          reportedPeriod: "Daily Peak (8:30–11 AM, 5:30–8:30 PM)",
          summary: "Stop-and-go commuter congestion near Kharar–Desumajra transitioning immediately into Chandigarh's automated speed-camera grid.",
          guidance: "Observe the 60 km/h speed limit strictly past Mohali/Chandigarh Sector 39."
        },
        {
          id: "chd-pol-1",
          category: "police",
          title: "Phagwara Sadar Police Station",
          km: 22.8,
          severity: "safe",
          lat: 31.2200,
          lng: 75.7740,
          location: "Phagwara, NH-344A Junction",
          hours: "24/7 Highway Jurisdiction",
          phone: "112 / 01824-260200",
          distanceFromRoute: "0.3 km off NH-344A",
          summary: "Covers the Phagwara bypass takeoff onto NH-344A toward Banga."
        },
        {
          id: "chd-pol-2",
          category: "police",
          title: "Police Station City Banga",
          km: 45.8,
          severity: "safe",
          lat: 31.1892,
          lng: 75.9942,
          location: "Banga Town, SBS Nagar",
          hours: "24/7 Emergency Response",
          phone: "112 / 01823-262026",
          distanceFromRoute: "0.4 km off NH-344A",
          summary: "Handles emergency dispatch for Banga, Behram, and Khatkar Kalan highway segments."
        },
        {
          id: "chd-pol-3",
          category: "police",
          title: "Police Station City Nawanshahr",
          km: 59.0,
          severity: "safe",
          lat: 31.1275,
          lng: 76.1145,
          location: "Nawanshahr (SBS Nagar)",
          hours: "24/7 District HQ Response",
          phone: "112 / 01823-220600",
          distanceFromRoute: "0.6 km off NH-344A",
          summary: "District headquarters station serving the Nawanshahr bypass and mid-corridor patrols."
        },
        {
          id: "chd-pol-4",
          category: "police",
          title: "Police Station Balachaur",
          km: 80.2,
          severity: "safe",
          lat: 31.0598,
          lng: 76.3032,
          location: "Balachaur, NH-344A",
          hours: "24/7 Highway Patrol",
          phone: "112 / 01885-220026",
          distanceFromRoute: "0.2 km on NH-344A",
          summary: "Primary police station covering the Balachaur foothill stretch toward Rupnagar."
        },
        {
          id: "chd-pol-5",
          category: "police",
          title: "Police Station City Rupnagar (Ropar)",
          km: 105.5,
          severity: "safe",
          lat: 30.9668,
          lng: 76.5250,
          location: "Rupnagar (Ropar)",
          hours: "24/7 Emergency Response",
          phone: "112 / 01881-220100",
          distanceFromRoute: "0.5 km off NH-205",
          summary: "Covers the Ropar Sutlej junction, Headworks, and NH-344A/NH-205 merge."
        },
        {
          id: "chd-pol-6",
          category: "police",
          title: "Police Station City Kharar & Sector 39 Chandigarh",
          km: 133.5,
          severity: "safe",
          lat: 30.7455,
          lng: 76.6510,
          location: "Kharar, SAS Nagar (Mohali)",
          hours: "24/7 Tricity Response",
          phone: "112 / 0160-2280100",
          distanceFromRoute: "0.3 km off NH-205",
          summary: "Rapid Tricity patrol unit serving Kharar flyover and western Chandigarh entry."
        },
        {
          id: "chd-hos-1",
          category: "hospital",
          title: "Civil Hospital Nawanshahr (SBS Nagar)",
          km: 59.4,
          severity: "safe",
          lat: 31.1245,
          lng: 76.1180,
          location: "Nawanshahr",
          hours: "24/7 District Emergency & 108",
          phone: "108 / 01823-220422",
          distanceFromRoute: "0.8 km off NH-344A",
          summary: "Primary district emergency hospital covering Banga, Khatkar Kalan, and Nawanshahr highway."
        },
        {
          id: "chd-hos-2",
          category: "hospital",
          title: "Civil Hospital Balachaur",
          km: 80.5,
          severity: "safe",
          lat: 31.0575,
          lng: 76.3055,
          location: "Balachaur, SBS Nagar",
          hours: "24/7 Emergency Stabilization",
          phone: "108 / 01885-220055",
          distanceFromRoute: "0.4 km off NH-344A",
          summary: "Key stabilization hospital for the rural Balachaur–Ropar foothills section."
        },
        {
          id: "chd-hos-3",
          category: "hospital",
          title: "District Hospital Rupnagar (Civil Hospital)",
          km: 105.8,
          severity: "safe",
          lat: 30.9640,
          lng: 76.5285,
          location: "Near Bela Chowk, Rupnagar",
          hours: "24/7 Trauma & Surgical Care",
          phone: "108 / 01881-220055",
          distanceFromRoute: "0.6 km off NH-205",
          summary: "Major district hospital serving the Ropar river crossing and Kurali highway stretch."
        },
        {
          id: "chd-hos-4",
          category: "hospital",
          title: "Civil Hospital Kharar",
          km: 133.4,
          severity: "safe",
          lat: 30.7428,
          lng: 76.6490,
          location: "Kharar, Mohali District",
          hours: "24/7 Emergency & 108 Hub",
          phone: "108 / 0160-2280200",
          distanceFromRoute: "0.4 km off Highway",
          summary: "Rapid-response hospital serving the high-traffic Kurali–Kharar commuter corridor."
        },
        {
          id: "chd-hos-5",
          category: "hospital",
          title: "PGIMER Chandigarh (Apex Trauma Center)",
          km: 142.8,
          severity: "safe",
          lat: 30.7614,
          lng: 76.7750,
          location: "Sector 12, Chandigarh",
          hours: "24/7 Premier Tertiary Trauma",
          phone: "108 / 0172-2746018",
          distanceFromRoute: "1.8 km from Madhya Marg",
          summary: "One of India's premier apex medical research and Level-1 trauma institutes."
        },
        {
          id: "chd-his-1",
          category: "history",
          era: "1907 CE – Freedom Struggle",
          title: "Khatkar Kalan (Shaheed Bhagat Singh Memorial)",
          km: 50.0,
          severity: "info",
          lat: 31.1647,
          lng: 76.0240,
          location: "Khatkar Kalan, near Banga (NH-344A)",
          summary: "Ancestral village of revolutionary freedom fighter Shaheed-e-Azam Bhagat Singh. Features his preserved ancestral home and a dedicated museum directly alongside NH-344A."
        },
        {
          id: "chd-his-2",
          category: "history",
          era: "2100 BCE – 1882 CE",
          title: "Rupnagar Indus Valley Site & Ropar Headworks",
          km: 103.8,
          severity: "info",
          lat: 30.9833,
          lng: 76.5167,
          location: "Rupnagar (Ropar), Sutlej Banks",
          summary: "First Harappan (Indus Valley) civilization site excavated in independent India, alongside the 1882 Sirhind Canal Headworks and Ramsar wetland on the Sutlej River."
        },
        {
          id: "chd-his-3",
          category: "history",
          era: "1952 – 1966 CE",
          title: "Chandigarh — Le Corbusier's Modernist Planned City",
          km: 144.0,
          severity: "info",
          lat: 30.7333,
          lng: 76.7794,
          location: "Chandigarh Sector 17 / Capitol Complex",
          summary: "Post-independence planned capital designed by Swiss-French architect Le Corbusier, famous for its grid sectors, Sukhna Lake, and UNESCO-listed Capitol Complex."
        }
      ]
    }
  }
};
