// =====================================================================
//  HOW THE CREW FEELS ABOUT YOU. Tastes, moods, what moves the number, what it opens, the main story, longer talks.
//
//  Everybody has a number from 0 to 100. It starts at START and never drops by itself, only because of something you did.
//  TIERS    the name of each level, and where it starts
//  TASTE    genres they love, like and can't stand, and what they say when one comes on. They go by the TAG, they can't hear the song.
//  RULES    ev happened -> who cares -> how many points, how many times a day it counts, what face they make, what mood it leaves
//  ANSWERS  answers in the question trees that move the number: tree, step, your answer, points
//  TALKS    a few lines in a row. The arrow (or tapping them) goes to the next one. min = how much they have to like you first
//  TREES2   question trees that only open once they like you enough (min)
//  SIDE2    side missions that only open once they like you enough (needs). Same shape as SIDE in leads-lines.js
//  MAIN     the main story, in order. Each chapter opens after the one before it (after) and once somebody likes you enough (needs)
//  EVENTS   the random stuff: TEMPO takes somebody, a shift lead scoops somebody up
//  ROOM     pieces for your studio. gems = price, or need = [who, points] to be given it
// =====================================================================
(function () {
  "use strict";
  var K = window.VAMPCREW; if (!K) return;
  K.TIERS = [[0, "Stranger"], [10, "Seen You Around"], [25, "Regular"], [45, "Friend"], [65, "Day One"], [85, "Family"]];
  K.START = { rex: 12, silver: 4, dino: 15, girl: 8, king: 0, fang: 2, dreads: 5, spirit: 6, halo: 10, vampy: 5 };
  K.GENRES = ["trap", "drill", "rage", "boom bap", "r&b", "soul", "gospel", "jazz", "lo-fi", "house", "jersey club", "reggaeton", "afrobeats", "rock", "alt", "pop", "hyperpop"];

  K.TASTE = {
    rex: { love: ["soul", "gospel"], like: ["boom bap", "r&b", "jazz"], hate: ["hyperpop"], base: "fed", say: { love: ["That tag says soul. Everybody sit down.", "Soul. My mother cleaned the house to this. Saturdays, seven AM."], like: ["Okay. I can fold laundry to this."], hate: ["Hyperpop. Is it supposed to be blinking?", "I'm not mad. I'm going to go stand in the kitchen."] } },
    silver: { love: ["jazz", "lo-fi"], like: ["soul", "alt"], hate: ["rage"], base: "quiet", say: { love: ["Jazz. Nobody talk for nine minutes.", "Lo-fi. Finally, some dust."], like: ["Mm. Leave it."], hate: ["Rage. I'll be under the desk.", "The meters are red. The tag says that's on purpose."] } },
    dino: { love: ["rock", "alt"], like: ["pop", "afrobeats", "soul"], hate: [], base: "hopeful", say: { love: ["Rock! It says rock! I knew you were one of us.", "Alt. That's short for alternator. I have one in my amp."], like: ["I know this chord. I know one of these chords."], hate: [] } },
    girl: { love: ["r&b", "jersey club"], like: ["pop", "afrobeats", "house"], hate: ["boom bap"], base: "booked", say: { love: ["R&B. Dim the lights, I'm on the clock but dim them.", "Jersey club. Move the chairs."], like: ["Okay, I can do something to this."], hate: ["Boom bap. Did my uncle request this?"] } },
    king: { love: ["trap", "rage"], like: ["drill", "house"], hate: ["lo-fi"], base: "superior", say: { love: ["Trap. At last, my anthem. They're all my anthem.", "Rage. Good. The walls were getting comfortable."], like: ["This may continue."], hate: ["Lo-fi. I don't study. I was born finished."] } },
    fang: { love: ["boom bap", "drill"], like: ["jazz", "soul"], hate: ["pop"], base: "stuck", say: { love: ["Boom bap. Somebody still counts bars.", "Drill. Short sentences. I respect the editing."], like: ["I could write to this. I won't. But I could."], hate: ["Pop. Eleven writers and nobody had a second verse."] } },
    dreads: { love: ["trap", "house"], like: ["drill", "reggaeton", "jersey club"], hate: ["rock"], base: "awake", say: { love: ["Trap. What's the tempo. Don't tell me. One forty.", "House. This one's got a job and it shows up every day."], like: ["Good drums on that tag, usually."], hate: ["Rock. Who's quantizing this? Nobody. I can feel nobody."] } },
    spirit: { love: ["lo-fi", "gospel"], like: ["jazz", "alt", "soul"], hate: ["trap"], base: "drifting", say: { love: ["Gospel. I've been closer to the subject than most.", "Lo-fi. It sounds like remembering. That's what the tag means, right?"], like: ["I think I dated this genre."], hate: ["Trap. I walked into one of those once. Took years."] } },
    halo: { love: ["pop", "gospel"], like: ["house"], hate: ["rage"], base: "aligned", say: { love: ["Pop. Love it. Very on brand for the morning."], like: ["This has great energy for a stand-up."], hate: ["Rage. I'm going to flag this for wellness."] } },
    vampy: { love: ["drill", "lo-fi"], like: ["trap", "jazz"], hate: ["pop"], base: "asleep", say: { love: ["Lo-fi. That's just my snoring with drums."], like: ["Leave it on. Quietly. Leave it on quietly."], hate: ["Pop. I can hear it smiling."] } }
  };

  // ev: genre-love genre-like genre-hate talk talk-end cut annoy side-done side-drop main-done vamp light comment react follow group give-gem skin found abducted break morning late win upload room
  // who: "them" is whoever it happened with, "giver" and "payer" are the side mission people
  K.RULES = [
    { id: "love", ev: "genre-love", who: "them", pts: 5, cap: 3, feel: "heart", mood: "in a great mood", note: "You play a song with a tag they love, and they're on shift." },
    { id: "like", ev: "genre-like", who: "them", pts: 2, cap: 3, feel: "note", mood: "vibing", note: "You play a song with a tag they like." },
    { id: "hate", ev: "genre-hate", who: "them", pts: 0, cap: 1, feel: "sweat", mood: "suffering", note: "You play a tag they can't stand. They complain, but it never costs you anything. Play what you want." },
    { id: "talk", ev: "talk-end", who: "them", pts: 3, cap: 4, feel: "spark", mood: "chatty", note: "You let them finish what they were saying." },
    { id: "cut", ev: "cut", who: "them", pts: -1, cap: 1, feel: "dots", mood: "a little hurt", note: "You close them in the middle of a sentence." },
    { id: "annoy", ev: "annoy", who: "them", pts: -2, cap: 1, feel: "vein", mood: "annoyed", note: "You tap them over and over after they've run out of things to say." },
    { id: "giver", ev: "side-done", who: "giver", pts: 6, cap: 0, feel: "ex", mood: "impressed", note: "You finish their side mission." },
    { id: "payer", ev: "side-done", who: "payer", pts: 3, cap: 0, feel: "gem", mood: "generous", note: "You come find them to get paid." },
    { id: "drop", ev: "side-drop", who: "giver", pts: -3, cap: 0, feel: "gloom", mood: "let down", note: "You drop a mission after saying yes." },
    { id: "main", ev: "main-done", who: "giver", pts: 10, cap: 0, feel: "crown", mood: "proud", note: "You finish a chapter of the main story with them." },
    { id: "vamp", ev: "vamp", who: "king", pts: 1, cap: 3, feel: "crown", mood: "smug", note: "You vote VAMP. Once a song." },
    { id: "vamp2", ev: "vamp", who: "vampy", pts: 1, cap: 2, feel: "moon", mood: "smug, asleep", note: "You vote VAMP. Once a song." },
    { id: "light", ev: "light", who: "halo", pts: 1, cap: 3, feel: "spark", mood: "thriving", note: "You vote LIGHT. Once a song." },
    { id: "light2", ev: "light", who: "girl", pts: 1, cap: 2, feel: "heart", mood: "glowing", note: "You vote LIGHT. Once a song." },
    { id: "comment", ev: "comment", who: "fang", pts: 2, cap: 2, feel: "note", mood: "reading", note: "You leave a comment on a song." },
    { id: "react", ev: "react", who: "dino", pts: 1, cap: 3, feel: "spark", mood: "hyped", note: "You react to a post." },
    { id: "follow", ev: "follow", who: "girl", pts: 2, cap: 2, feel: "heart", mood: "popular", note: "You follow somebody." },
    { id: "group", ev: "group", who: "spirit", pts: 1, cap: 3, feel: "moon", mood: "less alone", note: "You talk in a group." },
    { id: "gift", ev: "give-gem", who: "dreads", pts: 3, cap: 1, feel: "gem", mood: "hopeful about rent", note: "You give an artist gems." },
    { id: "studio", ev: "studio", who: "silver", pts: 2, cap: 1, feel: "note", mood: "at home", note: "You look at a studio page." },
    { id: "skin", ev: "skin", who: "them", pts: 5, cap: 1, feel: "fire", mood: "feeling themselves", note: "You buy one of their outfits." },
    { id: "found", ev: "found", who: "them", pts: 1, cap: 1, feel: "ex", mood: "caught", note: "You catch them hiding at the edge." },
    { id: "abducted", ev: "abducted", who: "them", pts: 3, cap: 1, feel: "q", mood: "shaken", note: "You tap TEMPO while it's taking them, and it lets go." },
    { id: "break", ev: "break", who: "rex", pts: 4, cap: 1, feel: "heart", mood: "proud of you", note: "You take a break when he tells you to." },
    { id: "morning", ev: "morning", who: "rex", pts: 1, cap: 1, feel: "steam", mood: "impressed", note: "You show up between 5 and 11 AM Miami time." },
    { id: "late", ev: "late", who: "dreads", pts: 2, cap: 1, feel: "moon", mood: "not alone", note: "You show up between 11 PM and 5 AM Miami time." },
    { id: "upload", ev: "upload", who: "dreads", pts: 4, cap: 1, feel: "fire", mood: "proud, won't say it", note: "You post a song or a beat." },
    { id: "uploadf", ev: "upload", who: "fang", pts: 3, cap: 1, feel: "sweat", mood: "threatened", note: "You post a song or a beat." },
    { id: "room", ev: "room", who: "halo", pts: 2, cap: 1, feel: "spark", mood: "organized", note: "You move something in your studio." },
    { id: "win", ev: "win", who: "king", pts: 15, cap: 0, feel: "crown", mood: "threatened", note: "You win a championship. He crowns you himself, and everybody else goes to 100 too." }
  ];

  K.ANSWERS = [
    ["eat", "start", "Yes", 1], ["eat", "start", "You sound like my mom", 1], ["eat", "start", "Coffee", -1], ["eat", "coffee", "I'll go eat", 3], ["eat", "coffee", "It has milk in it", -1], ["eat", "mom", "This week, yeah", 2],
    ["verse", "start", "Repeat the first one", -2], ["verse", "start", "Wait", 2], ["verse", "repeat", "It worked though", -1], ["verse", "repeat", "Sorry", 2], ["verse", "wait", "A year", 3],
    ["judge-me", "start", "Can I have your crown?", -1], ["judge-me", "who", "Congratulations", 4], ["judge-me", "who", "How many votes?", -1], ["judge-me", "crown", "Deal", 2], ["judge-me", "crown", "I'll just buy one", -3],
    ["mix", "start", "I haven't checked", -1], ["mix", "start", "I don't have a car", 1], ["mix", "friend", "Up", 2],
    ["studio-time", "start", "Hiding", 2], ["studio-time", "start", "What should I bring?", 2],
    ["what-year", "start", "Go to sleep", -1], ["what-year", "start", "What year do you think it is?", 1], ["what-year", "year", "That's every year", 3],
    ["beat-or-song", "start", "Neither", -1], ["beat-or-song", "nobeat", "What about yours?", 2],
    ["looking-for-beats", "start", "Yeah", 1], ["looking-for-beats", "own", "Put the tag on me", 2],
    ["work-tag", "start", "Yeah, put me down", 2], ["front-desk", "start", "He's snoring", 1], ["broke", "five", "Thank you", 2], ["long-rex", "start", "Okay, I'm going", 3], ["long-king", "start", "Life", 1]
  ];

  // a few lines in a row
  K.TALKS = [
    { who: "rex", min: 0, say: ["I put my name on everything in the fridge.", "Sandwich. Rex. Juice. Rex. Somebody ate the juice.", "The label was still there. They drank around the label."] },
    { who: "rex", min: 0, say: ["You know what a general manager does?", "Me neither. I've been here nine years.", "I think it's mostly the keys."] },
    { who: "rex", min: 25, say: ["A guy came in with forty tracks of just him breathing.", "I said, that's a phone call.", "He said it's an album. It charted in Tampa."] },
    { who: "rex", min: 45, say: ["I used to DJ weddings. Real ones, with chairs.", "One time the groom left during the first song.", "I played the second song. I had a contract.", "They're back together now. They got a dog. They sent me a picture of the dog."] },
    { who: "rex", min: 65, say: ["You want to know why I keep feeding people?", "First studio I ever slept in, a lady at the front brought me rice. Every night. Never asked my name.", "So now I ask if you ate. That's all it is."] },
    { who: "silver", min: 0, say: ["There's a hum in this room.", "Sixty cycles. It's the vending machine.", "I named it."] },
    { who: "silver", min: 0, say: ["Someone asked me to make it warmer.", "I turned the thermostat up.", "They loved it."] },
    { who: "silver", min: 25, say: ["I don't talk much.", "People think I'm deep.", "I'm usually counting ceiling tiles.", "Two hundred and six."] },
    { who: "silver", min: 45, say: ["I mixed a song for eleven months.", "The artist picked the rough.", "He was right.", "I still have the eleven months."] },
    { who: "silver", min: 65, say: ["I keep every breath she takes on a recording.", "Vamp Girl. She doesn't know.", "You can cut them out. Everybody does.", "But then who's singing?"] },
    { who: "dino", min: 0, say: ["I've got a gig Saturday.", "It's at my house.", "I'm also the crowd."] },
    { who: "dino", min: 0, say: ["I bought a pedal called The Regret.", "It has one knob.", "It's already all the way up when you buy it."] },
    { who: "dino", min: 25, say: ["A museum called me.", "I thought, finally, an art show.", "They wanted to know if I was stolen."] },
    { who: "dino", min: 45, say: ["People tell me I'm almost there.", "They've been saying it a while.", "I like almost. There's always snacks at almost."] },
    { who: "dino", min: 65, say: ["Can I tell you something? The guitar's never been in tune.", "Not once. I just nod until people nod.", "You're the only one I told. And the guitar store. They found out on their own."] },
    { who: "girl", min: 0, say: ["Somebody put 'plus thirty' next to their name on the list.", "Thirty people. It's a recording booth.", "I let in four. They were the quiet four."] },
    { who: "girl", min: 0, say: ["You know how many people have told me they're a big deal today?", "Nine.", "You know how many knew where the bathroom was?", "None. A big deal would know."] },
    { who: "girl", min: 25, say: ["I can tell what kind of session it is by the shoes.", "Clean shoes, they're nervous. Dirty shoes, they're good.", "No shoes, that's Spirit."] },
    { who: "girl", min: 45, say: ["I sing better at this desk than I do in the booth.", "Nobody's listening here. That's the trick.", "Then the phone rings and I have to be a person again."] },
    { who: "girl", min: 65, say: ["Rex thinks I work doubles for the money.", "It's the hour in the middle. When both crews are here and nobody's fighting yet.", "I'd do that hour for free. Don't tell him."] },
    { who: "king", min: 0, say: ["I was going to give a speech.", "I've decided you haven't earned the speech.", "It had a part about eagles."] },
    { who: "king", min: 0, say: ["There's a line outside for me.", "It's a bus stop. It's also a line."] },
    { who: "king", min: 25, say: ["I asked for a statue.", "They said it's not in the budget.", "So I've been standing very still in the lobby.", "Three people took pictures. One of them fed me."] },
    { who: "king", min: 45, say: ["The boombox is heavy.", "I'm not complaining. A king doesn't complain.", "I'm informing you. In confidence. It's my shoulder."] },
    { who: "king", min: 65, say: ["The crown was from a birthday party.", "Not mine. I found it in a chair.", "I put it on as a joke and somebody held the door for me.", "I haven't taken it off since. You'd understand."] },
    { who: "fang", min: 0, say: ["I rhymed orange once.", "I'm not going to tell you with what.", "It's in a vault. It's a shoebox. It's a vault to me."] },
    { who: "fang", min: 0, say: ["Read my verse to a guy on the train.", "He moved to another car.", "The train was stopped. He got out and moved to an actual car."] },
    { who: "fang", min: 25, say: ["My therapist asked how the writing's going.", "I said it's a metaphor.", "She said for what.", "I said that's the problem."] },
    { who: "fang", min: 45, say: ["I crossed out a good line today.", "It was true. It wasn't mine to say.", "That's most of the job. Nobody claps for the ones you cross out."] },
    { who: "fang", min: 65, say: ["There's a verse in my left pocket.", "It's been done since spring.", "If I show somebody, then it's just a verse.", "You can hold the pocket. Not the verse. The pocket."] },
    { who: "dreads", min: 0, say: ["Beat's done.", "Don't open the file.", "It's done, but don't open it."] },
    { who: "dreads", min: 0, say: ["I made nineteen beats this week.", "Eighteen are the same beat.", "One's a voicemail. That's the best one."] },
    { who: "dreads", min: 25, say: ["Coffee stopped working in March.", "Now I drink it for the company.", "The cup's warm. It listens."] },
    { who: "dreads", min: 45, say: ["Guy offered me exposure for a beat.", "I said I live in Miami. I'm exposed.", "He sent me a thumbs up. That was the payment."] },
    { who: "dreads", min: 65, say: ["Folder called FINAL. Nine of them.", "The first one was right. I knew it was right.", "But then I'd have to go home and be done.", "So. Final ten."] },
    { who: "spirit", min: 0, say: ["I had a hit once.", "It was a very different kind of chart.", "Maritime, I think."] },
    { who: "spirit", min: 0, say: ["Someone walked through me on the stairs.", "They said excuse me.", "Manners are coming back."] },
    { who: "spirit", min: 25, say: ["I tried the new coffee place.", "They asked for a name.", "I gave them one. It wasn't mine. I hope he got it."] },
    { who: "spirit", min: 45, say: ["You know what nobody tells you about forever?", "The parking.", "It never gets better."] },
    { who: "spirit", min: 65, say: ["I'm on the record Dreads found in the wall.", "Side B. The hum at the end, that's me.", "He thinks it's a machine.", "Let him. He sampled it. I'm on something new."] }
  ];

  K.TREES2 = [
    { id: "rex-plate", who: "rex", min: 25, when: "idle", again: 20, nodes: {
      start: { say: "I'm making a list for lunch. You're on it now. What do you eat?", mood: "heart", pick: [["Anything", "any", "", 1], ["Whatever you're having", "same", "", 3], ["I don't eat lunch", "none", "", -2]] },
      any: { say: "Nobody eats anything. I'll put you down for rice.", mood: "sweat" },
      same: { say: "Double meat, no questions, extra napkins. You're going to do fine here.", mood: "fire" },
      none: { say: "Say that again slower and listen to yourself.", mood: "vein", pick: [["Okay. Rice", "any", "", 2], ["I said what I said", "said", "", -1]] },
      said: { say: "I'm putting you down for rice anyway. It'll be on the counter. Not talking to you.", mood: "steam" } } },
    { id: "silver-room", who: "silver", min: 25, when: "idle", again: 20, nodes: {
      start: { say: "Close your eyes. What's the loudest thing where you are?", mood: "note", pick: [["A fan", "fan", "", 2], ["Traffic", "traffic", "", 1], ["Me", "me", "", 1], ["I'm not closing my eyes", "no", "", -1]] },
      fan: { say: "Fans are in B flat. Most of them. Yours is trying.", mood: "spark" },
      traffic: { say: "Record it. Turn it down. Put it under the hook. Nobody will know why it feels like home.", mood: "heart" },
      me: { say: "That's honest. Most people say the neighbor.", mood: "dots" },
      no: { say: "Okay. That was the answer too." } } },
    { id: "dino-band", who: "dino", min: 25, when: "idle", again: 20, nodes: {
      start: { say: "You're in the band. I decided. What do you play?", mood: "ex", pick: [["Keys", "keys", "", 2], ["Nothing", "nothing", "", 3], ["I'm not in the band", "not", "", -2]] },
      keys: { say: "We have keys. They're for the van. We don't have the van.", mood: "sweat", pick: [["I'm still in", "in", "", 2], ["I need to think", ""]] },
      nothing: { say: "Perfect. Two guitarists would've been a power struggle.", mood: "heart", pick: [["What are we called?", "name", "", 1]] },
      name: { say: "Almost. That's the name. Almost.", mood: "spark" },
      in: { say: "First practice is now. That was it. Great practice.", mood: "fire" },
      not: { say: "Okay. I'll leave your spot open. I already drew you on the flyer.", mood: "gloom" } } },
    { id: "girl-list", who: "girl", min: 25, when: "idle", again: 20, nodes: {
      start: { say: "Off the record. Who should I stop letting in?", mood: "q", pick: [["The king", "king", "", 2], ["Nobody, be nice", "nice", "", -1], ["Me, probably", "me", "", 3]] },
      king: { say: "He has a key. He made it himself. It opens a different building.", mood: "spark" },
      nice: { say: "I am nice. I'm nice with a clipboard.", mood: "dots" },
      me: { say: "No. You read the sign and wiped your feet. You're the only one I check in with my eyes.", mood: "heart", pick: [["Put me down for tonight", "tonight", "", 2]] },
      tonight: { say: "You were already on it.", mood: "heart" } } },
    { id: "king-advisor", who: "king", min: 25, when: "idle", again: 20, nodes: {
      start: { say: "I need an advisor. The last one resigned. In a letter. To himself.", mood: "crown", pick: [["I'll do it", "do", "", 3], ["What's the pay?", "pay", "", -1], ["You need a friend", "friend", "", 2]] },
      do: { say: "Good. First question. Is the crown too much?", mood: "sweat", pick: [["Yes", "yes", "", -2], ["It's not enough", "more", "", 5], ["It's you", "you", "", 3]] },
      yes: { say: "You're fired. You were honest, and you're fired. That's the letter all over again.", mood: "vein" },
      more: { say: "I've waited years for you.", mood: "fire" },
      you: { say: "...Don't repeat this conversation.", mood: "heart" },
      pay: { say: "You would stand near me. In public.", mood: "steam" },
      friend: { say: "I have friends. They're on a schedule. They're employees. I see your point.", mood: "gloom" } } },
    { id: "fang-line", who: "fang", min: 25, when: "idle", again: 20, nodes: {
      start: { say: "Which one's better. 'I left the light on' or 'I left the light.'", mood: "q", pick: [["The first", "first", "", 1], ["The second", "second", "", 4], ["They're the same", "same", "", -3]] },
      first: { say: "That's an electric bill.", mood: "sweat", pick: [["The second one, then", "second", "", 1], ["I stand by it", "stand", "", 2]] },
      second: { say: "One word shorter and somebody's gone. Yeah. You heard it.", mood: "heart" },
      same: { say: "I'm going to go sit in a different chair.", mood: "vein" },
      stand: { say: "Good. Don't let me talk you out of things. I do it to myself all day.", mood: "spark" } } },
    { id: "dreads-file", who: "dreads", min: 25, when: "idle", again: 20, nodes: {
      start: { say: "If I sent you a file. Hypothetically. Would you say it's good?", mood: "sweat", pick: [["If it was", "honest", "", 4], ["Yes", "yes", "", -1], ["Send it", "send", "", 1]] },
      honest: { say: "Okay. Okay, that's the right answer. I hate it.", mood: "heart" },
      yes: { say: "See, now I can't believe you about anything.", mood: "gloom" },
      send: { say: "I said hypothetically.", mood: "ex", pick: [["Send it hypothetically", "hyp", "", 3], ["Fine", ""]] },
      hyp: { say: "It's called FINAL ten. I didn't attach it. I want you to know I thought about it.", mood: "spark" } } },
    { id: "spirit-name", who: "spirit", min: 25, when: "idle", again: 20, nodes: {
      start: { say: "I'm trying to remember who I was in a band with. Did I look like a drummer?", mood: "q", pick: [["You look like a singer", "singer", "", 3], ["Honestly, yes", "drum", "", 1], ["You don't look like anything", "see", "", -2]] },
      singer: { say: "Oh. Oh, that's it. I was tall, too. Wasn't I tall.", mood: "heart", pick: [["Very tall", "tall", "", 2]] },
      tall: { say: "You're kind. I'm going to remember this for at least a week.", mood: "moon" },
      drum: { say: "Then where are the sticks. That's how they get you.", mood: "gloom" },
      see: { say: "That's true. People do look through me. You didn't have to say it, though.", mood: "gloom" } } }
  ];

  // friends only. needs = [who, points]
  K.SIDE2 = [
    { id: "rex-plates", needs: ["rex", 45], from: "rex", to: "girl", title: "Three Plates", ev: "group", goal: 3, gems: 30, xp: 35, page: "members", hint: "At the desk, pretending she already ate.", how: "Talk in a group 3 times.", offer: "Three people haven't eaten and they're all in groups, talking. Go in there. Say something. That's how you find out who's hungry.", pay: "Thirty gems. And a plate. The plate's a feeling.", yes: "Say something normal. Then ask.", no: "Then I'll go myself. I'll wear the hat.", claim: "Rex sent you? With food questions? Tell him I ate. Then tell him I didn't. Here." },
    { id: "silver-hum", needs: ["silver", 45], from: "silver", to: "silver", title: "Find the Hum", ev: "visit", of: ["studios", "producers", "shop", "explore"], goal: 4, gems: 30, xp: 35, page: "studios", hint: "Lying on the floor with one ear down.", how: "Check studios, producers, the shop and explore.", offer: "There's a second hum. It's not the vending machine. Go stand in four rooms.", pay: "Thirty. I sold a cable.", yes: "Don't talk while you're in there.", no: "It'll find me.", claim: "It was you. You hum when you walk. Don't stop." },
    { id: "dino-flyer", needs: ["dino", 45], from: "dino", to: "dino", title: "Flyers for Almost", ev: "react", goal: 6, gems: 30, xp: 35, page: "explore", hint: "Taping a drawing of you to a wall.", how: "React to 6 posts.", offer: "The band has a flyer now. You're on it. I drew your hands bad. Can you get six people to look?", pay: "Thirty gems and you're off the hook for the van.", yes: "React to six. That's basically a tour.", no: "I'll tape them to myself.", claim: "Six people! That's a crowd. That's two crowds if they leave and come back." },
    { id: "girl-cousins", needs: ["girl", 45], from: "girl", to: "rex", title: "No More Cousins", ev: "follow", goal: 3, gems: 35, xp: 40, page: "missions", hint: "Guarding a sandwich.", how: "Follow 3 people.", offer: "My cousins are on the list again under fake names. One of them wrote 'Definitely Not Marcus.' I need three real people.", pay: "Thirty-five. Rex pays, he hates Marcus.", yes: "Three people you'd hold a door for.", no: "Then Marcus is coming.", claim: "No Marcus tonight? Take all of it. Take the change jar." },
    { id: "king-crowd", needs: ["king", 45], from: "king", to: "girl", title: "A Spontaneous Crowd", ev: "comment", goal: 3, gems: 40, xp: 40, page: "members", hint: "At the desk, holding a sign he made.", how: "Leave a comment on 3 songs.", offer: "I need a spontaneous crowd by nine. I've written what they'll shout. Go warm the people up.", pay: "Forty gems. Spontaneity isn't cheap.", yes: "Three comments. Real ones. Then they'll be in the mood for me.", no: "Then I'll cheer for myself. I've had practice.", claim: "He gave me a sign that says SPONTANEOUS. Here's your money. I'm keeping the sign." },
    { id: "fang-pocket", needs: ["fang", 45], from: "fang", to: "spirit", title: "The Left Pocket", ev: "song", goal: 4, gems: 30, xp: 40, page: "groups", hint: "In groups, listening to people talk about snares.", how: "Play 4 different songs.", offer: "I need to know if anybody already used my last line. Play four songs. Listen for a door.", pay: "Thirty. Spirit's got it. He was there when I wrote it. He might've been there before.", yes: "If you hear a door closing in one of them, don't tell me. Tell me. No, don't.", no: "Then it stays in the pocket.", claim: "Nobody has it. I told him that. I've heard all of them. It's his. Here." },
    { id: "dreads-nap", needs: ["dreads", 45], from: "dreads", to: "rex", title: "Cover for Me", ev: "beat", goal: 4, gems: 35, xp: 40, page: "studios", hint: "Outside the studio door with his arms crossed.", how: "Play 4 different beats.", offer: "I need eleven minutes of sleep. If the room goes quiet Rex comes in. Keep beats going. Four of them.", pay: "Thirty-five gems. I'll deny this.", yes: "Eleven minutes. If I'm not up, it's working.", no: "Then I'll sleep in the kick drum. It's roomy.", claim: "He was asleep, wasn't he. I put a blanket on him. We never talked. Here." },
    { id: "spirit-seat", needs: ["spirit", 45], from: "spirit", to: "dreads", title: "Save Me a Seat", ev: "open", goal: 5, gems: 35, xp: 40, page: "producers", hint: "With the producers, renaming files.", how: "Open 5 posts in explore.", offer: "I like to sit next to people who are looking at something. It feels like a show. Look at five things. I'll be right there.", pay: "Thirty-five. Dreads owes me for a hum.", yes: "Don't hurry the third one.", no: "I'll sit here, then. I've sat here before.", claim: "He says you've got good taste in chairs. I don't ask. Here." }
  ];

  // ------------------------------------------------------------------
  //  THE MAIN STORY: WHO HAS THE KEY TO STUDIO B
  //  There's a locked room upstairs. Everybody has a theory. Eight chapters, one with each person. The last one is about you.
  // ------------------------------------------------------------------
  K.MAIN = [
    { id: "m1", ch: 1, needs: ["girl", 10], from: "girl", to: "girl", title: "The Locked Room", ev: "visit", of: ["studios", "members", "missions"], goal: 3, gems: 30, xp: 40, page: "members", hint: "At the desk, holding an empty hook.", how: "Look around studios, members and missions.", offer: "Okay, you've been around. There's a Studio B. Nobody's been in it since I got here, and the key's off the hook. Want to look into it?", pay: "Thirty gems now. If you find the key, something bigger. I've seen the paperwork.", yes: "Start downstairs. Look normal.", no: "It's been locked a long time. It'll wait.", claim: "Nothing? That's what I found too. But there's tape on the hook. It says REX. Go get on his good side." },
    { id: "m2", ch: 2, after: "m1", needs: ["rex", 25], from: "rex", to: "rex", title: "It Says Rex On It", ev: "song", goal: 3, gems: 35, xp: 45, page: "missions", hint: "Relabeling the fridge.", how: "Play 3 different songs.", offer: "My name's on the hook because my name's on everything. But I did have that key. Play me three songs while I think. I think better with something on.", pay: "Thirty-five gems and whatever I remember.", yes: "Three. Take your time. I'm remembering in order.", no: "Then I'll remember it wrong. I do that.", claim: "Got it. I lent it to Silver. He said there was a noise coming from upstairs. That was, what. Four years ago." },
    { id: "m3", ch: 3, after: "m2", needs: ["silver", 25], from: "silver", to: "silver", title: "The Noise Upstairs", ev: "beat", goal: 4, gems: 40, xp: 50, page: "studios", hint: "Under a vent, not moving.", how: "Play 4 different beats.", offer: "There was a noise. Someone playing the same four bars. The room was locked from the outside. Play me some beats. I'll tell you if it's one of these.", pay: "Forty.", yes: "Four. Slowly.", no: "I didn't sleep that week either.", claim: "None of those. It was a guitar. A little out of tune. You know who that is." },
    { id: "m4", ch: 4, after: "m3", needs: ["dino", 25], from: "dino", to: "dino", title: "A Little Out of Tune", ev: "react", goal: 5, gems: 40, xp: 50, page: "explore", hint: "Hiding behind an amp. Tail's out.", how: "React to 5 posts.", offer: "Okay! It was me! I used to practice in there. Then one day there was somebody else in the room. Go look around while I calm down.", pay: "Forty gems. I'm shaking. Are you shaking?", yes: "React to five things. It'll make me feel like people are around.", no: "That's fine. I'll just be brave. I hate it.", claim: "He was nice! He was see-through, but he was nice. He knew the harmony. I left him the key so he wouldn't be stuck." },
    { id: "m5", ch: 5, after: "m4", needs: ["spirit", 35], from: "spirit", to: "spirit", title: "I Don't Need Keys", ev: "group", goal: 4, gems: 45, xp: 55, page: "groups", hint: "In groups, sitting where nobody sat.", how: "Talk in a group 4 times.", offer: "He gave me a key. It was the nicest thing. I can't hold keys. Go be around some people for a while. It helps me think of a year.", pay: "Forty-five. And I'll tell you where I left it.", yes: "Talk to them. I'll listen through you. Not through you. Near you.", no: "I'll be here. That's sort of my whole situation.", claim: "I remember. I put it in a song. There was a young man making beats all night. I dropped it in his machine." },
    { id: "m6", ch: 6, after: "m5", needs: ["dreads", 35], from: "dreads", to: "dreads", title: "FINAL, Track Nine", ev: "late", goal: 1, gems: 50, xp: 60, page: "producers", hint: "Shaking a drum machine next to his ear.", how: "Come back between 11 PM and 5 AM Miami time.", offer: "There's a rattle in my drum machine. It's on every beat I've made for four years. People ask how I got that sound. Come back tonight, we'll open it.", pay: "Fifty gems. If it stops rattling I'm going to need a minute.", yes: "After eleven. Bring nothing.", no: "Then the rattle stays. It's kind of my signature.", claim: "It's a key. My whole sound is a key. There's a note on it. The handwriting's terrible, so, Fangs." },
    { id: "m7", ch: 7, after: "m6", needs: ["fang", 45], from: "fang", to: "fang", title: "Terrible Handwriting", ev: "comment", goal: 3, gems: 55, xp: 70, page: "artists", hint: "Rewriting a note he wrote four years ago.", how: "Leave a comment on 3 songs.", offer: "I wrote a note on that key. I was going to give the room to somebody. Then I got scared the room was better than the verse. Go say three true things to people. I need to see it done.", pay: "Fifty-five. And I'll read you the note.", yes: "Not nice things. True things. They can be nice.", no: "Yeah. That's what I said too, for four years.", claim: "It says 'for whoever stays late and doesn't ask for anything.' It needs one signature. It's his. Bring a pen he'll want to keep." },
    { id: "m8", ch: 8, after: "m7", needs: ["king", 45], from: "king", to: "king", title: "The Key to Studio B", ev: "voted", goal: 5, gems: 150, xp: 200, page: "news", hint: "Standing at the bottom of the stairs, practicing.", how: "Vote on 5 different songs. Either side counts.", offer: "I've known about the room the whole time. I couldn't open it. I told everybody it was closed for royal reasons. Go vote on five songs. Either side. I want proof somebody out there has opinions, then I'll sign.", pay: "The room. The room is the pay. Also a hundred and fifty gems, I'm not a monster.", yes: "Five songs. Make it look like it was my idea.", no: "Then it stays closed. For royal reasons.", claim: "Signed. Studio B is yours. I wanted to say something about eagles but you should just go upstairs.", gives: "studio-b" }
  ];

  K.EVENTS = {
    // TEMPO takes somebody. up = what they yell on the way, back = what they say when they come back
    up: { rex: ["My sandwich! Get the sandwich!"], silver: ["Oh. It's quiet up here."], dino: ["Is this a tour bus?"], girl: ["I'm on the CLOCK!"], king: ["Finally. They've sent for me."], fang: ["This is too on the nose."], dreads: ["Did I save? DID I SAVE?"], spirit: ["Again?"] },
    back: { rex: ["They had food. I'm not going to talk about it."], silver: ["It hums in D."], dino: ["I signed something. I think I'm in their band now."], girl: ["No list. No door. Just anybody walks into space."], king: ["They asked who their leader was. I was honest."], fang: ["Don't. I've already written it down. It rhymes."], dreads: ["I was gone eleven years. What's it been, a minute?"], spirit: ["They remember me up there."] },
    saved: ["You let go of me for THEM? Fine. Fine. I'll find another one.", "I was only borrowing."],
    // a shift lead swoops down and carries somebody off
    scoop: { vampy: ["You're needed upstairs. I don't know why. I didn't read it.", "Shift's over. Or it's starting. Come on.", "I'm management. I manage. Watch me manage.", "Up. We're having a meeting. It's a nap."], halo: ["Quick sync! Up here! Feet are optional!", "You've been selected for a one-on-one.", "Let's take this offline. Vertically."] },
    held: { rex: ["Put me down, I just ate."], silver: ["Okay."], dino: ["I can see my house! I don't have a house!"], girl: ["Watch the hair."], king: ["Higher."], fang: ["I had a line. I HAD A LINE."], dreads: ["Leave me. Save the laptop."], spirit: ["You can just ask. I float."] }
  };

  // ------------------------------------------------------------------
  //  YOUR STUDIO. on: floor, wall or front (a rug lies flat). w and h in tiles
  // ------------------------------------------------------------------
  K.ROOM = [
    { id: "wall-brick", kind: "wall", name: "Brick", free: true }, { id: "wall-foam", kind: "wall", name: "Foam panels", gems: 60 }, { id: "wall-graffiti", kind: "wall", name: "Purple graffiti", need: ["girl", 45] }, { id: "wall-night", kind: "wall", name: "Skyline window", gems: 180 },
    { id: "floor-wood", kind: "floor", name: "Wood", free: true }, { id: "floor-check", kind: "floor", name: "Black and red checks", gems: 60 }, { id: "floor-stage", kind: "floor", name: "Stage lights", gems: 140 },
    { id: "desk", kind: "thing", name: "Desk and speakers", free: true, w: 3 }, { id: "chair", kind: "thing", name: "Rolling chair", free: true, w: 1 }, { id: "plant", kind: "thing", name: "Plant you'll forget", free: true, w: 1 },
    { id: "mic", kind: "thing", name: "Mic on a stand", gems: 40, w: 1 }, { id: "couch", kind: "thing", name: "The couch", gems: 90, w: 3 }, { id: "lamp", kind: "thing", name: "Red lamp", gems: 40, w: 1 }, { id: "rug", kind: "flat", name: "Bat rug", gems: 70, w: 3 }, { id: "arcade", kind: "thing", name: "Arcade cabinet", gems: 220, w: 2 }, { id: "shelf", kind: "hang", name: "Record shelf", gems: 60, w: 2 }, { id: "neon", kind: "hang", name: "VAMP neon", gems: 160, w: 3 }, { id: "poster", kind: "hang", name: "Tour poster", gems: 30, w: 1 },
    { id: "fridge", kind: "thing", name: "Fridge, labeled REX", need: ["rex", 65], w: 2 }, { id: "console", kind: "thing", name: "Silver's old console", need: ["silver", 65], w: 4 }, { id: "amp", kind: "thing", name: "Dino's amp", need: ["dino", 65], w: 2 }, { id: "clipboard", kind: "hang", name: "The guest list", need: ["girl", 65], w: 1 }, { id: "throne", kind: "thing", name: "A smaller throne", need: ["king", 65], w: 2 }, { id: "typewriter", kind: "thing", name: "Fangs's typewriter", need: ["fang", 65], w: 2 }, { id: "pads", kind: "thing", name: "Drum machine that rattles", need: ["dreads", 65], w: 2 }, { id: "record", kind: "hang", name: "The record from the wall", need: ["spirit", 65], w: 1 },
    { id: "studio-b", kind: "room", name: "Studio B, twice the space", main: "m8" }
  ];

  // everything above, plugged into the rest of the crew
  K.ANSWERS.forEach(function (a) { var t = K.TREES.filter(function (q) { return q.id === a[0]; })[0], n = t && t.nodes[a[1]]; ((n && n.pick) || []).forEach(function (p) { if (p[0] === a[2]) { p[2] = p[2] || ""; p[3] = a[3]; } }); });
  K.TREES = K.TREES.concat(K.TREES2); K.SIDE = K.SIDE.concat(K.SIDE2, K.MAIN);
})();
