// One Thread clone — single source of truth for identity, copy and audio.
//
// identity: "study"    keeps the original study content (local research replica; not for publishing).
// identity: "hexgrave" swaps the brand and copy across the UI at runtime (publishable variant).
//
// The "hexgrave" profile is a scaffold: placeholder links and placeholder case studies are
// marked below. Replace them with real HexGrave data before publishing.

export const siteConfig = {
  identity: "hexgrave",

  // "." = serve media relative to the page (works on GitHub Pages subpaths and locally).
  // Point it at any origin/CDN that mirrors the same folder layout to self-host elsewhere.
  assetBase: ".",

  audio: {
    // Order = playback order. The site's original WebAudio chain (filters, compressor,
    // convolver, noise layers and SFX) is untouched; only these two recordings differ.
    // Third royalty-free alternative (not in the default rotation):
    //   ./media/audio/guitar-trap-beat-anton-vlasov.mp3
    tracks: [
      "./media/audio/guitar-trap-beat-octosound.mp3",
      "./media/audio/snow-panda-beats.mp3",
    ],
  },

  identities: {
    study: {
      title: "Yogi Suria — Design Engineer",
      description:
        "Yogi Suria — a one-person design engineer and marketing motion designer. Brand, product, motion and code, from sketch to shipped.",
    },

    hexgrave: {
      name: "HexGrave",
      monogram: "HG",
      title: "HexGrave — Design Engineer",
      description:
        "HexGrave — a one-person design engineer and marketing motion designer. Brand, product, motion and code, from sketch to shipped.",
      avatar: "", // "" removes the author photo and shows the monogram instead
      showAwwwards: false,

      // Every [from, to] pair is applied to text nodes and to link/label attributes.
      // Pairs are matched longest-first, so full-line overrides win over single words.
      replacements: [
        // --- links (placeholders: replace with real HexGrave destinations) ---------------
        ["https://cal.com/yogisuria/15min?overlayCalendar=true", "https://cal.com/hexgrave/15min"],
        ["https://www.linkedin.com/in/yogi-suria-a8b787316/", "https://www.linkedin.com/company/hexgrave"],
        ["https://ysuriadesign.com/", "https://hexgrave.studio/"],
        ["https://ysuriadesign.com", "https://hexgrave.studio/"],
        ["https://x.com/suriadesign", "https://x.com/hexgrave"],
        ["reachout@yogindersuria.live", "hello@hexgrave.dev"],
        ["yogindersuria.live", "hexgrave.dev"],

        // --- name -----------------------------------------------------------------------
        ["Yogi\u00a0Suria", "HexGrave"],
        ["Yogi Suria", "HexGrave"],
        ["Yogi on X", "HexGrave on X"],
        ["YS", "HG"],

        // --- chapter titles & finale -----------------------------------------------------
        ["Design as we know it is dead", "The old frame is gone"],
        ["A new frame of mind", "A sharper point of view"],
        ["Every discipline, one frame.", "Every cut, one frame."],
        ["One person", "One studio"],
        ["One person.", "One studio."],

        // --- chapter copy ---------------------------------------------------------------
        [
          "Staking, restaking, oracles, cross-chain. P2P.org, Kelp DAO, RedStone, LI.FI.",
          "Brand systems, product design, launch films and the web. Four projects, built end to end.",
        ],
        [
          "Products, campaigns and launch films that grew the numbers. And sites like this one.",
          "Products, campaigns and launch films that ship the idea. And sites like this one.",
        ],
        ["Design engineer and marketing motion designer. Brand, product, motion and code — I do all of it.", "Design engineer and marketing motion designer. Brand, product, motion and code — I do all of it."],
        ["$6B → $10B", "Idea → launch"],
        ["TVL at P2P.org while I ran brand and product", "one person, every discipline"],
        ["$990M → $2B", "Sketch → shipped"],
        ["TVL at Kelp DAO", "design, motion and code together"],
        ["institutional clients designed for", "studio. No handoffs, no telephone game"],
        ["networks shipped across", "handoffs between design and build"],
        ["130+", "01"],
        ["40+", "00"],

        // --- selected work (placeholders) ------------------------------------------------
        ["Brand · Product · Marketing", "Brand · Product · Web"],
        ["Brand · Product · Restaking", "Product · UX · Design systems"],
        ["Brand · Social · Motion", "Brand · Motion · Social"],
        ["Launch films · Motion", "Launch films · Web"],
        [
          "Brand, product and marketing for the world’s largest non-custodial staking provider. Joined at $6B TVL, left at $10B — decks, one-pagers and campaigns across 40+ networks and 130+ institutional clients.",
          "Atlas — brand, product and web for a fictional studio project. This paragraph is a placeholder in config/site.config.js; replace it with the real case study.",
        ],
        [
          "Brand and product design for liquid restaking. Joined at $990M TVL, grew to $2B — product UX, landing page, KUSD stablecoin, Gain Vaults and the BD collateral that took rsETH onto Aave, Morpho, Pendle and SparkLend.",
          "Northwind — product design and design system for a fictional studio project. Placeholder copy; replace in config/site.config.js.",
        ],
        [
          "End-to-end brand, social and motion design for a modular oracle network — campaign visuals, a tight social system and launch videos across the funnel.",
          "Signal — brand, social and motion for a fictional studio project. Placeholder copy; replace in config/site.config.js.",
        ],
        [
          "Launch films for Jumper, the cross-chain exchange by LI.FI — Jumper Advanced v2 and Base Season.",
          "Lumen — launch films for a fictional studio project. Placeholder copy; replace in config/site.config.js.",
        ],
        ["LI.FI · Jumper", "Lumen"],
        ["Jumper Advanced v2", "Lumen — Launch film"],
        ["Base Season", "Lumen — Product story"],
        ["P2P.org", "Atlas"],
        ["Kelp DAO", "Northwind"],
        ["RedStone", "Signal"],
      ],
    },
  },
};

export default siteConfig;
