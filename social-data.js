// =====================================================================
//  GEMS, SHOP, COFFINS, BADGES, RANKS, MEMBER MISSIONS, CHAT EMOTES.
//  Everything you'd want to rename or reprice is in this one file.
//  Two rules baked in: coffins are only ever EARNED (never sold for gems or cash), and gems can't be turned back into cash.
// =====================================================================
window.VAMPSHOP = {
  START: 100, // gems for signing in at the front desk

  // rarity: name on the card, its color, and what a double pays back in gems
  RARITY: { common: ["COMMON", "#A9A2A8", 10], rare: ["RARE", "#5AA2FF", 25], cursed: ["CURSED", "#A06BFF", 60], royal: ["ROYAL", "#FFCF3A", 150] },

  // kind: name, frame, color, skin, emotes, chat, tag, beats, feature
  ITEMS: [
    { id: "name-blood", kind: "name", name: "Blood name", r: "common", cost: 60, css: "nm-blood", note: "Your name in red, everywhere it shows up." },
    { id: "name-neon", kind: "name", name: "Neon name", r: "rare", cost: 140, css: "nm-neon", note: "Pink, lit from behind." },
    { id: "name-gold", kind: "name", name: "Gold name", r: "cursed", cost: 320, css: "nm-gold", note: "Loud about money." },

    { id: "frame-pixel", kind: "frame", name: "Pixel ring", r: "common", cost: 50, css: "fr-pixel", note: "A chunky ring around your picture." },
    { id: "frame-barb", kind: "frame", name: "Barbed ring", r: "rare", cost: 150, css: "fr-barb", note: "Don't touch it." },
    { id: "frame-wings", kind: "frame", name: "Wings", r: "cursed", cost: 300, css: "fr-wings", note: "Two bat wings on your picture." },
    { id: "frame-halo", kind: "frame", name: "Star halo", r: "royal", cost: 700, css: "fr-halo", note: "The light side's version of a crown." },

    { id: "color-cherry", kind: "color", name: "Cherry Cola", r: "common", cost: 60, light: "#FFB3C1", vamp: "#8E1230", note: "Dark red, soft pink." },
    { id: "color-causeway", kind: "color", name: "Causeway", r: "rare", cost: 130, light: "#FFD28A", vamp: "#5B5BFF", note: "Driving over the water at 6 PM." },
    { id: "color-toxic", kind: "color", name: "Toxic Ex", r: "rare", cost: 130, light: "#C6FF3D", vamp: "#8A2BE2", note: "You know better. You still want it." },
    { id: "color-chrome", kind: "color", name: "Rearview", r: "cursed", cost: 280, light: "#E9F2FF", vamp: "#7C93B5", note: "Silver on silver." },

    { id: "skin-king", kind: "skin", who: "king", tint: "black", name: "Blackout King", r: "cursed", cost: 450, note: "King Vamp in all black. He says it was his idea." },
    { id: "skin-rex", kind: "skin", who: "rex", tint: "ice", name: "Ice Age Rex", r: "rare", cost: 240, note: "Chief Rex, pale blue. He's cold now." },
    { id: "skin-girl", kind: "skin", who: "girl", tint: "blood", name: "Redhead", r: "rare", cost: 240, note: "Vamp Girl dyed it. Don't ask, just say it looks good." },
    { id: "skin-dreads", kind: "skin", who: "dreads", tint: "gold", name: "Gold Dreads", r: "royal", cost: 900, note: "He finally sold a beat." },

    { id: "emotes-night", kind: "emotes", name: "Night shift pack", r: "rare", cost: 160, note: "Four chat emotes from the late crew.", gives: ["king-crown", "fang-gloom", "dreads-moon", "spirit-note"] },
    { id: "emotes-petty", kind: "emotes", name: "Petty pack", r: "cursed", cost: 260, note: "Four emotes for when you're not over it.", gives: ["girl-vein", "king-steam", "fang-dots", "rex-vein"] },

    { id: "chat-blood", kind: "chat", name: "Blood bubbles", r: "common", cost: 50, css: "ct-blood", note: "Your messages in deep red." },
    { id: "chat-night", kind: "chat", name: "3 AM bubbles", r: "rare", cost: 120, css: "ct-night", note: "Purple. For the good conversations." },

    { id: "tag-bite", kind: "tag", name: "Bite tag", r: "rare", cost: 180, sound: "bite", note: "A producer tag: one hit and a bat flying off. Made on the spot, real voice tags come later." },
    { id: "tag-coffin", kind: "tag", name: "Coffin tag", r: "cursed", cost: 260, sound: "coffin", note: "A producer tag: the lid, then the drop." },

    { id: "beats-vol1", kind: "beats", name: "Night Shift, vol. 1", r: "rare", cost: 300, sample: true, note: "Five beats from producers on the network. Placeholder until producers agree and get paid." },
    { id: "beats-drums", kind: "beats", name: "Snares Dreads won't admit to", r: "common", cost: 120, sample: true, note: "Drum sounds. Placeholder until the real files are in." },

    { id: "feat-shout", kind: "feature", name: "Crew shoutout", r: "common", cost: 40, again: true, note: "Somebody on shift comes out and says your name." },
    { id: "feat-feed", kind: "feature", name: "Front of the feed", r: "cursed", cost: 350, again: true, note: "Your next post sits on top for a day, marked as featured." }
  ],

  // what a coffin can hold. gems: [low, high]. item: chance in 100 of also getting an item, then which rarity
  COFFINS: {
    pine: { t: 0, name: "Pine coffin", gems: [10, 25], item: 20, odds: { common: 85, rare: 15 } },
    blood: { t: 1, name: "Blood coffin", gems: [25, 60], item: 45, odds: { common: 60, rare: 34, cursed: 6 } },
    night: { t: 2, name: "Midnight coffin", gems: [60, 120], item: 80, odds: { common: 25, rare: 50, cursed: 22, royal: 3 } },
    king: { t: 3, name: "King's coffin", gems: [150, 300], item: 100, odds: { rare: 45, cursed: 42, royal: 13 } }
  },

  // everybody starts outside. xp comes from missions and from showing up for other people
  RANKS: [[0, "Outside"], [100, "On the List"], [300, "Front Row"], [700, "Backstage"], [1400, "On the Bus"], [2600, "Headliner"], [5000, "Immortal"]],
  RANKUP: ["", "pine", "blood", "blood", "night", "night", "king"], // the coffin you get for reaching it

  // no music needed for these. ev is what gets counted
  QUESTS: [
    { id: "d-vote", per: "day", title: "Pick a side", how: "Vote on 3 different songs.", ev: "vote", goal: 3, gems: 10, xp: 15, go: "#feed" },
    { id: "d-comment", per: "day", title: "Say something", how: "Leave a comment on 2 songs.", ev: "comment", goal: 2, gems: 12, xp: 20, go: "#feed" },
    { id: "d-react", per: "day", title: "Read the room", how: "React to 3 posts.", ev: "react", goal: 3, gems: 8, xp: 10, go: "#explore" },
    { id: "d-crew", per: "day", title: "Talk to staff", how: "Answer a question from somebody in the crew.", ev: "crew", goal: 1, gems: 5, xp: 10 },
    { id: "w-follow", per: "week", title: "New favorites", how: "Follow 3 artists or producers.", ev: "follow", goal: 3, gems: 25, xp: 40, drop: "pine", go: "#artists" },
    { id: "w-group", per: "week", title: "Pull up a chair", how: "Post in a group 5 times.", ev: "group", goal: 5, gems: 25, xp: 40, drop: "pine", go: "#groups" },
    { id: "w-days", per: "week", title: "Regular", how: "Finish a daily on 4 different days.", ev: "days", goal: 4, gems: 50, xp: 80, drop: "blood" }
  ],

  // hidden ones show as ??? until you get them. icon is a symbol from art/fx.png
  BADGES: [
    { id: "signed-in", name: "Signed In", how: "Got on the list at the front desk.", icon: "spark" },
    { id: "critic", name: "Critic", how: "Voted on 10 different songs.", icon: "note" },
    { id: "regular", name: "Regular", how: "Cleared every daily in one day.", icon: "fire" },
    { id: "connected", name: "Connected", how: "Following 5 people.", icon: "heart" },
    { id: "patron", name: "Patron", how: "Gave gems to an artist.", icon: "gem" },
    { id: "for-hire", name: "For Hire", how: "Put LOOKING FOR WORK on your page.", icon: "ex" },
    { id: "freelancer", name: "Freelancer", how: "Finished a side mission and got paid.", icon: "q" },
    { id: "fixer", name: "Fixer", how: "Five side missions. People know your name now.", icon: "steam", special: true },
    { id: "sky", name: "Good Hands", how: "Caught TEMPO.", icon: "spark", hidden: true },
    { id: "heir", name: "Heir to the Crown", how: "Finished all eight of King Vamp's lessons.", icon: "crown", special: true },
    { id: "studio-b", name: "Key Holder", how: "Finished the main story. Studio B is yours.", icon: "crown", special: true },
    { id: "wish", name: "Make a Wish", how: "Caught a shooting star.", icon: "spark" },
    { id: "champion", name: "Champion", how: "Won a championship. King Vamp crowns you himself.", icon: "crown", special: true },
    { id: "night-owl", name: "Night Owl", how: "Was here between 3 and 5 AM, Miami time.", icon: "moon", hidden: true },
    { id: "long-one", name: "Still Here", how: "Stayed so long somebody had to say something.", icon: "sweat", hidden: true },
    { id: "found-you", name: "Found You", how: "Caught 3 people hiding at the edge of the screen.", icon: "q", hidden: true },
    { id: "bloodthirsty", name: "Bloodthirsty", how: "Voted on every single part of a song.", icon: "vein", hidden: true },
    { id: "good-kid", name: "Ate Something", how: "Told Chief Rex you'd go eat.", icon: "steam", hidden: true },
    { id: "polite", name: "Has Manners", how: "Congratulated the king.", icon: "crown", hidden: true }
  ],

  // chat emotes: who-feeling. The first eight are free
  EMOTES: { free: ["girl-heart", "rex-q", "dino-spark", "silver-note", "fang-sweat", "king-fire", "dreads-ex", "spirit-moon"] },
  POSE: { heart: "wave", spark: "actA", note: "actB", fire: "actA", ex: "talk", q: "look", sweat: "look", moon: "nap", gloom: "idle", vein: "talk", steam: "talk", dots: "look", crown: "actA", gem: "wave" }
};
