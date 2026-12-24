// =====================================================================
//  THE TWO SHIFT LEADS, and every SIDE MISSION. Change any words in here.
//
//  HALO runs days (8 AM to 8 PM Miami time). She's the star from the logo. Management voice, laminates things, thinks naps are "alignment".
//  VAMPY runs nights. He's the bat from the logo. Slept in his suit. Technically your boss.
//  They think the other one is the problem.
//
//  LOUD    what the one asleep at the top says when a beat wakes them up. Short, not mad.
//  TALKS   the two of them going back and forth. when: any, day, night, change (8 o'clock), loud (right after a beat woke somebody)
//  SIDE    side missions. from = who hands it to you, to = who pays you. The person who pays has to be FOUND: page + hint.
//          ev is what gets counted (list at the bottom). Keep "how" plain, put the jokes in the rest.
//  HALO is a placeholder name.
// =====================================================================
(function () {
  "use strict";
  var K = window.VAMPCREW; if (!K) return;
  K.HALO = { name: "HALO", role: "shift lead, days" };
  K.VAMPY = { name: "VAMPY", role: "shift lead, nights" };
  K.LEADS = {
    LOUD: {
      vampy: [
        "Whose beat is that. No, leave it. I'm awake now.",
        "The bass just moved my bar. I live on this bar.",
        "I was dreaming about a parking spot. A free one.",
        "Turn it down. Actually turn it up. I can't decide like this.",
        "That woke up my feet first. My feet are the ceiling part.",
        "I have a meeting at never. Let me sleep till never.",
        "Okay the hi-hats can stay. Everybody else, ten minutes.",
        "I'm not mad. I'm horizontal. I mean vertical. Whatever this is.",
        "Is this the good part or is there a gooder part?",
        "Somebody's neighbor is writing a very long text right now."
      ],
      halo: [
        "I wasn't asleep. I was aligning.",
        "Love the energy. Love it. What time is it.",
        "Quick flag, that kick drum came through my eye mask.",
        "Let's circle back to that volume when I have a face on.",
        "Great initiative. Smaller initiative.",
        "I had a string and a schedule. Now I just have a string.",
        "No bad volumes, only brave ones. That one was brave.",
        "Noted. I'm noting it. I'm asleep but it's noted.",
        "That's going in the newsletter. The good section.",
        "My smart mattress just sent me an apology."
      ]
    },
    TALKS: [
      { when: "change", talk: [["halo", "You're four minutes late."], ["vampy", "I'm eleven hours early for tomorrow."], ["halo", "That's not how that works."], ["vampy", "That's what the last shift lead said."], ["halo", "I'm the last shift lead."], ["vampy", "Wild. How'd that turn out?"]] },
      { when: "change", talk: [["vampy", "Anything I need to know?"], ["halo", "I left you a binder."], ["vampy", "I left your binder in the bay."], ["halo", "It's laminated."], ["vampy", "Yeah. It came back."]] },
      { when: "change", talk: [["halo", "Before you clock in, a quick check-in. How's your heart?"], ["vampy", "It's a small one. Beats like a thousand times a minute."], ["halo", "Emotionally."], ["vampy", "Oh. Same."]] },
      { when: "change", talk: [["vampy", "The sun's still out. I don't start till it apologizes."], ["halo", "It's a star. I know him. He won't."]] },
      { when: "any", talk: [["halo", "Who parked in the shift lead spot?"], ["vampy", "Shift lead."], ["halo", "You don't have a car."], ["vampy", "I have a folding chair and a dream."]] },
      { when: "any", talk: [["halo", "I put a suggestion box by the door."], ["vampy", "I saw. I suggested we get rid of the box."], ["halo", "It was full."], ["vampy", "I had a lot of feelings about the box."]] },
      { when: "any", talk: [["vampy", "My landlord raised the rent on my bar."], ["halo", "You hang from a website."], ["vampy", "Yeah, and now it's a luxury website."], ["halo", "Did he fix anything?"], ["vampy", "He put a plant in the lobby."]] },
      { when: "any", talk: [["halo", "I'm launching a wellness hour."], ["vampy", "Is it paid?"], ["halo", "It's priceless."], ["vampy", "So no."]] },
      { when: "any", talk: [["vampy", "My cousin says he's a producer now."], ["halo", "That's great. What's he produced?"], ["vampy", "A podcast about wanting to be a producer."], ["halo", "How many episodes?"], ["vampy", "One. It's a trailer."]] },
      { when: "any", talk: [["halo", "What do you actually do all night?"], ["vampy", "Security."], ["halo", "You were asleep."], ["vampy", "And nobody stole anything. You're welcome."]] },
      { when: "any", talk: [["vampy", "Traffic was bad."], ["halo", "You fly."], ["vampy", "Everybody's got a drone now. It's I-95 up there."]] },
      { when: "any", talk: [["halo", "I got us matching mugs."], ["vampy", "Mine says NIGHT TEAM MEMBER 2."], ["halo", "Yes."], ["vampy", "There's one of me."], ["halo", "Room to grow."]] },
      { when: "any", talk: [["vampy", "I sold my soul once. For exposure."], ["halo", "And?"], ["vampy", "They wanted my email too. That's where I drew the line."]] },
      { when: "any", talk: [["halo", "There's a guy outside selling a mixtape."], ["vampy", "What year is it?"], ["halo", "He takes nine kinds of payment."], ["vampy", "Okay, so it's now."]] },
      { when: "any", talk: [["vampy", "What's the ring thing on your head?"], ["halo", "It's a halo."], ["vampy", "Did you earn it or is it like a subscription?"], ["halo", "There was an introductory rate."]] },
      { when: "any", talk: [["halo", "Studies show a smile adds ten percent."], ["vampy", "To what?"], ["halo", "They didn't say. It was a very smiley study."]] },
      { when: "any", talk: [["vampy", "A girl at the gas station told me I have an old soul."], ["halo", "That's sweet."], ["vampy", "Then she told me I had to buy something."]] },
      { when: "any", talk: [["halo", "I made us a team chant."], ["vampy", "No."], ["halo", "You haven't heard it."], ["vampy", "I heard it through the wall. For a week. That's a no from the wall too."]] },
      { when: "any", talk: [["vampy", "I'm thinking about getting into real estate."], ["halo", "With what money?"], ["vampy", "That's the first thing they teach you not to ask."], ["halo", "Who's they?"], ["vampy", "A man in a rented car."]] },
      { when: "any", talk: [["halo", "Did you water my plant?"], ["vampy", "I gave it coffee."], ["halo", "Why?"], ["vampy", "It looked like it had a shift."]] },
      { when: "day", talk: [["halo", "You're up. It's noon."], ["vampy", "I'm sleep-flying. Don't make it weird."], ["halo", "You're holding my sandwich."], ["vampy", "Sleep-eating. It's a whole condition."]] },
      { when: "day", talk: [["vampy", "How do you people live like this?"], ["halo", "Like what?"], ["vampy", "Able to see everything. It's rude."]] },
      { when: "day", talk: [["halo", "Beautiful day. Ninety-four degrees, feels like a decision."], ["vampy", "It's December."], ["halo", "Miami doesn't do December. We do Summer Two."]] },
      { when: "night", talk: [["vampy", "Go to bed, star."], ["halo", "I am in bed. I'm just checking in."], ["vampy", "You checked in nine minutes ago."], ["halo", "And it went great, so."]] },
      { when: "night", talk: [["halo", "I can't sleep. I keep thinking about the budget."], ["vampy", "We have a budget?"], ["halo", "That's what I keep thinking."]] },
      { when: "night", talk: [["vampy", "This is the good part. Listen. Nobody."], ["halo", "It's kind of scary."], ["vampy", "Yeah. Isn't it great?"], ["halo", "Can I leave my light on?"], ["vampy", "You ARE the light, man. Go to bed."]] },
      { when: "loud", talk: [["halo", "Everything okay up there?"], ["vampy", "Define up."]] },
      { when: "loud", talk: [["vampy", "Did you hear that too?"], ["halo", "I felt it. In my schedule."], ["vampy", "It's kind of good though."], ["halo", "Don't tell them. They'll do it again."]] },
      { when: "loud", talk: [["halo", "Should we file something?"], ["vampy", "File it under bangers."], ["halo", "We don't have that folder."], ["vampy", "Make the folder. That's leadership."]] },
      { when: "loud", talk: [["vampy", "I'm writing them up."], ["halo", "For what?"], ["vampy", "Volume. And taste. One of those is a compliment."]] }
    ],
    // the zzz line, and what he says when you tap him awake without the tour
    ASLEEP: { vampy: "zzz... first time here?", halo: "aligning... oh. Hi. First time?" }
  };

  // =====================================================================
  //  SIDE MISSIONS
  //  ev: beat song (play one) | light vamp (votes) | visit (pages in the list) | comment react follow group crew | lights (flip the mode)
  //      hider (catch somebody peeking) | tempo (catch TEMPO) | open (open a post in explore)
  //  to: a crew name, "lead" (whoever's on shift up top) or "tempo"
  // =====================================================================
  K.SIDE = [
    { id: "sandwich", from: "rex", to: "rex", title: "The Missing Sandwich", ev: "visit", of: ["studios", "members", "groups"], goal: 3, gems: 20, xp: 25, page: "missions", hint: "Follow the smell to where the money is.",
      how: "Check studios, members and groups for a sandwich.", offer: "Somebody moved my sandwich. It had my name on it. Twice. You busy?", pay: "Twenty gems and my respect. The respect is worth more. Take the gems.", yes: "Try studios, members and groups. Don't touch the evidence.", no: "That's fine. I'll starve professionally.", claim: "It was in my hat. The whole time. We don't tell people this part. Here." },
    { id: "quality", from: "dreads", to: "silver", title: "Quality Control", ev: "beat", goal: 3, gems: 20, xp: 25, page: "studios", hint: "Somewhere with foam on the walls.",
      how: "Play 3 different beats.", offer: "I need fresh ears. Mine have been open since Tuesday. Play three beats and don't tell me which one's mine.", pay: "Twenty gems. Don's holding it. I'm not allowed to hold money.", yes: "Three beats. Different ones. I'll know.", no: "Cool. I'll ask the vending machine.", claim: "He sent you. Don't tell me which one you liked. I already know. It's the quiet one." },
    { id: "loyalty", from: "king", to: "king", title: "A Test of Loyalty", ev: "vamp", goal: 25, gems: 25, xp: 30, page: "news", hint: "He's home. Kings are always home.",
      how: "Put 25 votes on the VAMP side.", offer: "I'm holding an election. I'm the only candidate. Go make it look close.", pay: "Twenty-five gems from the treasury. The treasury is a shoebox.", yes: "Twenty-five votes for VAMP. Vote early. Vote loud.", no: "I'll remember this. I won't, but I'll say I did.", claim: "A landslide. Nobody's ever been this surprised and this right. Take your cut." },
    { id: "sunlight", from: "lead", day: true, to: "lead", title: "Let Some Light In", ev: "light", goal: 25, gems: 25, xp: 30, page: "any", hint: "Hanging at the top of the page, on a string.",
      how: "Put 25 votes on the LIGHT side.", offer: "Tiny ask. The LIGHT numbers are down and I already told everybody they were up.", pay: "Twenty-five gems. I'm calling it a wellness bonus.", yes: "Twenty-five votes for LIGHT. You're a problem solver. I'm putting that in an email.", no: "Totally respect that boundary. I'm going to write it down.", claim: "The chart went up. I'm going to print the chart. This is yours." },
    { id: "nightwatch", from: "lead", night: true, to: "lead", title: "Neighborhood Watch", ev: "hider", goal: 2, gems: 30, xp: 30, page: "any", hint: "Hanging at the top of the page, probably asleep.",
      how: "Catch 2 people hiding at the edge of the screen.", offer: "People keep hiding at the bottom of the screen. That's my thing. Go catch two of them.", pay: "Thirty gems. I found them in the couch. We have a couch.", yes: "You'll see a hand or half a head. Tap it. Don't be weird about it.", no: "Fair. I wasn't going to do it either.", claim: "Two of them? I was guessing. I didn't think anybody was really down there. Here." },
    { id: "review", from: "fang", to: "fang", title: "Use Your Words", ev: "comment", goal: 2, gems: 20, xp: 25, page: "artists", hint: "Reading other people's bios and sighing.",
      how: "Leave a comment on 2 songs.", offer: "Everybody comments one word. Fire. That's not a review, that's an emergency. Go leave two real ones.", pay: "Twenty gems. Ten a comment. That's more than I got for my last verse.", yes: "Full sentences. I'll allow one adjective.", no: "Then I'll keep suffering. It's good for the writing.", claim: "I read them. One of them had a comma. I had to sit down." },
    { id: "guestlist", from: "girl", to: "girl", title: "The Guest List", ev: "follow", goal: 2, gems: 20, xp: 25, page: "members", hint: "At the desk, checking names.",
      how: "Follow 2 people.", offer: "The list's looking short. I need two names on it and I'm not using my cousins again.", pay: "Twenty gems, and I say hi to you first when you walk in.", yes: "Follow two people. Pick ones you'd actually open the door for.", no: "Okay. I'll put down two chairs.", claim: "Good names. One of them tips. I can tell. Here you go." },
    { id: "band", from: "dino", to: "dino", title: "Band Meeting", ev: "react", goal: 4, gems: 15, xp: 20, page: "explore", hint: "Looking at pictures of guitars he can't afford.",
      how: "React to 4 posts.", offer: "I'm starting a band. So far it's me. Can you go get four people excited? You don't have to say about what.", pay: "Fifteen gems. It was twenty but I bought strings.", yes: "React to four posts. Then I'll say we have buzz.", no: "That's okay. Solo act. Mysterious.", claim: "We have buzz. I felt it. It might be the amp. Here's your half." },
    { id: "lost-decade", from: "spirit", to: "dino", title: "The Lost Decade", ev: "open", goal: 3, gems: 20, xp: 25, page: "producers", hint: "Asking producers if they know any slow songs.",
      how: "Open 3 posts in explore.", offer: "I put a year down somewhere and I can't find it. Look at some pictures for me. See if anybody's wearing it.", pay: "Twenty gems. Dino has them. He thinks they're picks.", yes: "Open three. If you see a very big hat, that's the one.", no: "It'll turn up. They usually do.", claim: "Spirit said you'd come. He said it eleven years ago. Did you find the hat?" },
    { id: "noise", from: "silver", to: "rex", title: "It's Too Quiet", ev: "song", goal: 2, gems: 15, xp: 20, page: "studios", hint: "Sitting in the good chair, not moving.",
      how: "Play 2 different songs.", offer: "It's quiet. I like it. Rex doesn't. Play two songs so he stops asking if I'm okay.", pay: "Fifteen. Rex pays. I pointed at his wallet.", yes: "Two songs. Different ones.", no: "Good. More quiet.", claim: "That was you? I thought Don finally hummed something. Here. Don't spend it on chips." },
    { id: "power", from: "dreads", to: "king", title: "Who Touched the Lights", ev: "lights", goal: 2, gems: 15, xp: 15, page: "shop", hint: "In the shop, telling people things used to be his.",
      how: "Flip the light and vamp switch twice.", offer: "I think the lights are messing with my tempo. Flip them twice. I'm going to watch my hands.", pay: "Fifteen gems. King's got it. Bow or something, it goes faster.", yes: "The star and the wing, up top. Once, then back.", no: "Then we'll never know. I'll just be off by one forever.", claim: "So it was you. I thought the building was dying. I gave a speech. Take this and forget the speech." },
    { id: "intel", from: "king", to: "girl", title: "What Are They Saying", ev: "group", goal: 3, gems: 20, xp: 25, page: "groups", hint: "In groups. She can see all of you.",
      how: "Post in a group 3 times.", offer: "Go into the groups and find out what they say about me. Blend in. Say normal things.", pay: "Twenty gems. Collect it from the desk. I don't carry small things.", yes: "Three messages. If anybody asks, you've never met me.", no: "Then I'll assume it's all praise.", claim: "He sent a spy. To my groups. They weren't talking about him at all. Tell him it was all praise. Here." },
    { id: "comet", from: "tempo", to: "tempo", title: "Catch Me Twice", ev: "tempo", goal: 2, gems: 25, xp: 25, page: "any", hint: "Wherever it feels like. Watch the edges.",
      how: "Catch TEMPO 2 more times.", offer: "That was luck. Do it two more times and I'll believe you.", pay: "Twenty-five. I'm made of money. Not really. I'm made of weather.", yes: "I'll be around. That's a joke. I'm round.", no: "Your loss. I'm very collectible.", claim: "Three for three. Okay. You've got good hands. Take it before I'm over Tampa." },
    { id: "rounds", from: "tempo", to: "fang", title: "Do the Rounds", ev: "visit", of: ["explore", "shop", "artists", "producers"], goal: 4, gems: 20, xp: 25, page: "feed", hint: "Pretending he isn't reading the feed.",
      how: "Visit explore, the shop, artists and producers.", offer: "I go around the whole place every couple minutes. You should see it once.", pay: "Twenty gems. Fangs is holding it. He owes me for a metaphor.", yes: "Explore, the shop, artists, producers. No rush. I do it at nine thousand miles an hour.", no: "Stay there then. It's a nice spot. I've seen it four hundred times.", claim: "TEMPO sent you. Of course. A planet with an errand. Fine. That's actually a good line. Here." }
  ];

  // what TEMPO says when you catch it
  K.TEMPO = {
    gems: ["You caught me. Take these, they're slowing me down.", "Good hands. I dropped these over Hialeah anyway.", "Ow. Okay. Fair. Here.", "I was going to give these to a dog but you're closer.", "Nobody's caught me since the bridge. Here."],
    coffin: ["This fell off a truck. In space. Don't ask, just open it.", "I found this orbiting me. It's yours now, I don't want the responsibility."],
    back: ["I'm fine. I do that. It's mostly for the exercise.", "Ow. Okay. All here. I think that piece goes somewhere else.", "Sorry about the mess. That's the third time this week.", "They missed the important part. I'm not telling you which part."],
    facts: ["Fun fact, the whole site turns to daylight at 8 AM. I had to sign something.", "The people at the bottom of the screen can see you too. Wave sometime.", "If you talk to Rex long enough he'll ask if you ate. He asks everybody. He asked me.", "King Vamp practices the wave. I pass his window.", "I'm a planet, but small. They call it 'boutique.'", "People wish on me. I'm not that kind. I just take the wishes and drop them in Broward.", "I've been around the sun four times. It's fine. It's overrated. Parking's terrible.", "My ring's not from anybody. I just like it.", "I got a noise complaint from the moon.", "Somebody on the roof waved at me for an hour. He was cleaning a window.", "I have one ocean. It's a puddle. I'm very proud of it."]
  };

  // =====================================================================
  //  MORE OF THE CREW: city stuff, bad jobs, strange customers
  // =====================================================================
  [
    ["rex", "idle", "A man tried to sell me my own chair. Good price, too."],
    ["rex", "idle", "I got a parking ticket. I don't drive. That's how you know they're serious."],
    ["rex", "poke", "You're tapping me like an elevator button. I'm coming."],
    ["rex", "idle+day", "My doctor said cut back on stress. So I cut back on the doctor."],
    ["rex", "stroll", "I walk past the gym every day. That's basically a membership."],
    ["rex", "end", "Good song. Now it's quiet and I can hear my knees."],
    ["silver", "idle", "The neighbor got wind chimes. I moved."],
    ["silver", "idle", "Somebody described a sound to me as purple. They were right."],
    ["silver", "poke", "That was a B flat. When you tapped me."],
    ["silver", "idle", "I bought expensive headphones to hear nothing better."],
    ["silver", "stroll", "This floor creaks in the chorus."],
    ["dino", "idle", "I applied to be a tour guide at the museum. They put me in an exhibit."],
    ["dino", "idle", "I'm on a cash-only diet. I have no cash."],
    ["dino", "poke", "Is this about the amp? I can explain the amp."],
    ["dino", "idle", "I told my landlord I'm an artist. He said that's not a payment method."],
    ["dino", "end", "I was going to come in on that part. Next time."],
    ["girl", "idle", "A guy at the desk said he's on the list. I said which list. He said all of them."],
    ["girl", "idle", "Somebody left a voice memo that's just forty minutes of a car wash. It slaps."],
    ["girl", "poke", "If you're selling something, I'm new here. I've been new here for three years."],
    ["girl", "idle+night", "Three people tonight told me they know the owner. I am the only person who knows the owner."],
    ["girl", "stroll", "I'm on my break. It started Monday."],
    ["king", "idle", "I've been asked to pay for parking. I've been asked to pay for parking in my own kingdom."],
    ["king", "idle", "My horoscope said be humble. I'm getting a second opinion."],
    ["king", "poke", "Do you have an appointment? You need to have made it before I was born."],
    ["king", "idle", "I hired an advisor. He advised me to stop hiring advisors. Best money I ever spent."],
    ["king", "end", "I allowed that song. You're welcome."],
    ["fang", "idle", "I wrote a hook about my electric bill. It's the most honest thing I've done."],
    ["fang", "idle", "Some guy told me he freestyles. I said go. He said not right now."],
    ["fang", "poke", "I'm between words."],
    ["fang", "idle", "Got a haircut. The barber gave me notes on my second verse."],
    ["fang", "stroll", "Walking helps the writing. It hasn't yet. But it helps."],
    ["dreads", "idle", "I drank an energy drink that comes with a waiver."],
    ["dreads", "idle", "My laptop's fan is in the mix now. It's credited."],
    ["dreads", "poke", "I blinked and it was Thursday. Is it Thursday?"],
    ["dreads", "idle", "I made nine beats today. Eight of them are the same beat standing in different light."],
    ["dreads", "beat", "Don't tell me who made it. I want to be mad at everybody equally."],
    ["spirit", "idle", "Somebody tried to sell me life insurance. I let him finish."],
    ["spirit", "idle", "I used to haunt a condo. The fees were unbelievable."],
    ["spirit", "poke", "Oh, you can see me today. Good for both of us."],
    ["spirit", "idle", "I left a party in the seventies. I think it's still going."],
    ["spirit", "stroll", "This used to be a skating rink. Or it will be."]
  ].forEach(function (l) { K.LINES.push(l); });
  [
    { with: ["rex", "dino"], when: "idle", talk: [["dino", "I got us a gig."], ["rex", "Where?"], ["dino", "A dentist's office."], ["rex", "Do they feed you?"]] },
    { with: ["king", "girl"], when: "idle", talk: [["king", "Put me on the list."], ["girl", "You're the first name on it."], ["king", "Put me on twice."]] },
    { with: ["fang", "dreads"], when: "idle", talk: [["dreads", "I'm selling this beat for ten thousand dollars."], ["fang", "Who's buying it?"], ["dreads", "I didn't say it was selling. I said I'm selling it."]] },
    { with: ["silver", "rex"], when: "idle", talk: [["rex", "You ever think about retiring?"], ["silver", "From what?"], ["rex", "Fair."]] },
    { with: ["king", "rex"], when: "idle", talk: [["king", "I'm raising taxes."], ["rex", "We don't pay taxes."], ["king", "Then this will be easy for everybody."]] },
    { with: ["dino", "girl"], when: "idle", talk: [["dino", "I'm going to manifest a tour."], ["girl", "Did you call any venues?"], ["dino", "I don't want to crowd it."]] },
    { with: ["spirit", "fang"], when: "idle", talk: [["fang", "Is there music where you're from?"], ["spirit", "Mostly hold music."], ["fang", "I knew it."]] },
    { with: ["spirit", "king"], when: "idle", talk: [["king", "Did you know the last king?"], ["spirit", "Nice guy. Tall. Also said he was the last king."]] },
    { with: ["dreads", "girl"], when: "idle", talk: [["girl", "When did you last see the sun?"], ["dreads", "I've seen pictures."], ["girl", "It's right there."], ["dreads", "It's bigger in the pictures."]] },
    { with: ["fang", "king"], when: "idle", talk: [["king", "Write me an anthem."], ["fang", "What's it about?"], ["king", "Me."], ["fang", "I need more than that."], ["king", "Everybody needs more of me. Write that down."]] },
    { with: ["silver", "dino"], when: "idle", talk: [["dino", "Can you make me sound like a stadium?"], ["silver", "I can make you sound like a hallway near one."], ["dino", "I'll take it."]] },
    { with: ["rex", "girl"], when: "idle", talk: [["girl", "There's a man outside who says he's your nephew."], ["rex", "What's he selling?"], ["girl", "Phone cases."], ["rex", "That's him."]] },
    { with: ["spirit", "dreads"], when: "idle", talk: [["dreads", "How do you stay up all night?"], ["spirit", "I don't have the other option."], ["dreads", "Lucky."]] },
    { with: ["fang", "girl"], when: "idle", talk: [["girl", "How's the song?"], ["fang", "It's finished."], ["girl", "Really?"], ["fang", "With me. We're not speaking."]] },
    { with: ["king", "dreads"], when: "idle", talk: [["king", "I require a beat worthy of me."], ["dreads", "What tempo are you?"], ["king", "Slow. Expensive."], ["dreads", "So like seventy."]] }
  ].forEach(function (c) { K.CHATS.push(c); });
})();
