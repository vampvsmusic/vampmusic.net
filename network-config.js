// =====================================================================
//  THE VAMP NETWORK settings. These keys are PUBLIC on purpose:
//  the database only lets visitors read approved stuff.
//  Never put a secret or service_role key in this file.
// =====================================================================
window.VAMPNET = {
  supabaseUrl: "https://oevrnvtjnkvmshpdfjco.supabase.co",
  publishableKey: "sb_publishable_IEL25o3aePT6gEtvyOZVYQ_2DIh4rjN",
  turnstileSiteKey: "0x4AAAAAAG6N8JOVt1wY-35H",
  // Which directory folder shows which profile role
  roleFolders: {
    artists: "artist",
    members: "member",
    producers: "producer",
    influencers: "influencer",
    sponsors: "sponsor",
    studios: "studio",
  },
  // Shop, gems, messages, groups, explore, comments. Leave this off until the tables in
  // supabase/migrations/20261230_social.sql are live and social.js is talking to them.
  social: false,
  // Re-check the database this often (ms) so edits show up without a refresh
  refreshMs: 120000,
  // The Instagram account artists DM their claim code to
  igAccount: "vampmusicnetwork",
  // Studios where quest rewards work. A studio stays OFF the public quest page
  // until agreed is true. Flip it only after they say yes in writing.
  rewardStudios: [
    { name: "Hit Different Studios", city: "Gainesville", agreed: false },
    { name: "Bay Eight Recording Studios", city: "North Miami Beach", agreed: false },
  ],
};
