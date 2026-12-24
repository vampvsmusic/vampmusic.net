// WORDS ONLY. What the crew says when you tap them, what they say when you've already had it, and the missions about people. Safe to edit.
//
//  SAYS   56 of these, 7 each. [who, "first box", "second box"]. The first box sets it up, tapping to the next one is the punchline.
//         You get them in a random order that's yours, and none comes back until you've heard all 7 from that person.
//  BYE    what they say if you tap again too soon. One for each level: 1 stranger, 2 cool, 3 friend, 4 family.
//  BYE_ALL  same idea, but anybody can say it
//  PEOPLE side missions. Same shape as SIDE in leads-lines.js, plus two new kinds of thing to do:
//         ev: "invite"  you write somebody an invite        ev: "fetch"  go get something from somebody (ask) and bring it back. hand = what they say when they give it to you
//  No real people, no jokes about small artists, no slang that'll be old by summer. The joke's on the business, the clout, or whoever's talking.
(function () {
  "use strict";
  var K = window.VAMPCREW; if (!K) return;

  K.SAYS = [
    // CHIEF REX
    ["rex", "I let a guy record here for free once.", "He thanked God, his mom and a vape shop. In that order."],
    ["rex", "Somebody asked me for the wifi password.", "I said buy a plate first. That's also the password. Buyaplatefirst. One word."],
    ["rex", "My nephew's a brand ambassador now.", "I asked which brand. He said they're still deciding."],
    ["rex", "This whole building runs on one extension cord.", "If the fridge sounds nervous, that's why."],
    ["rex", "A kid offered me two percent of his future.", "I took it. He manages a car wash now. I get one wash a month."],
    ["rex", "They wanted to put a DJ booth where the microwave is.", "We took a vote. The microwave won. It wasn't close."],
    ["rex", "Landlord came by. Said the neighbors hear bass at four in the morning.", "I said thank you."],
    // DON
    ["silver", "A guy asked me to make his voice sound expensive.", "I took out the parts where he talked."],
    ["silver", "I own nine pairs of headphones.", "One's for music. The rest are so nobody starts a conversation."],
    ["silver", "He said he'd pay me when it blows up.", "I've got four of those this week. I'm very rich in the future."],
    ["silver", "There's a knob in there that isn't connected to anything.", "When somebody says the mix is off, I turn it. They always hear it."],
    ["silver", "I shut the AC off so the room would be quiet.", "It was ninety-one degrees. Best vocal we ever got. He thought he was dying."],
    ["silver", "Rapper brought eleven friends to the session.", "I recorded all of them breathing. That's the intro now."],
    ["silver", "Somebody left a voice note on my door.", "On paper. It said 'voice note.' I respect it."],
    // DINO
    ["dino", "I told everybody I'm in a band!", "So now I have to go get one."],
    ["dino", "I put 'open to work' on my guitar.", "Two people wrote back. One was a couch."],
    ["dino", "My manager says I need a story.", "I said I survived an asteroid. He said something people can relate to."],
    ["dino", "I played a gig at a gas station!", "Nobody booked it. I was just there a while. A lady gave me a hot dog."],
    ["dino", "I learned the last chord first.", "So I know how everything ends. I just don't know how to get there."],
    ["dino", "Somebody yelled 'play something we know.'", "I said hi, Mom."],
    ["dino", "I've got a tour bus!", "It's the regular bus. But the driver waves at me, so."],
    // VAMP GIRL
    ["girl", "A man told me he's on the list.", "I said what name. He said 'The List.'"],
    ["girl", "Marcus came back in a fake mustache.", "It was a really good mustache. I let the mustache in."],
    ["girl", "Somebody tried to pay me in exposure.", "I told him to put it in the tip jar. He did the little motion and everything."],
    ["girl", "I went out with a guy who had a podcast.", "He broke up with me in two parts."],
    ["girl", "A guy goes, 'Do you know who my dad is?'", "I said no. He said, 'Me neither.' We talked for an hour."],
    ["girl", "I turned away a whole entourage last night.", "There was nobody in the middle. It was just entourage."],
    ["girl", "My voicemail is me singing.", "My dentist calls to hear it. I've never had an appointment. I don't know how he got the number."],
    // KING VAMP
    ["king", "I've decided to be humble.", "I'll be the best at it by Thursday."],
    ["king", "I bought a star. In the sky. It came with a certificate.", "I've written to it twice. Nothing."],
    ["king", "The throne doesn't fit through the door.", "So we're looking at other buildings."],
    ["king", "I have people for that.", "I don't. But say it out loud sometime. It's wonderful."],
    ["king", "A reporter asked what I do here.", "I looked out the window until she left. That's what I do here."],
    ["king", "I blocked a man for agreeing with me.", "He did it too fast."],
    ["king", "I tried being regular for a day.", "A stranger said 'excuse me' to me in a store. I had to sit down in the cereal."],
    // FANGS
    ["fang", "I wrote a love song.", "My lawyer says change her name, the street and the dog."],
    ["fang", "Guy told me his whole album's a concept.", "The concept is there's an album."],
    ["fang", "I don't have writer's block.", "I have a writer's homeowners association. Every line has to be approved by somebody I can't stand."],
    ["fang", "I ghostwrote a guy's apology.", "She took him back. Now I have to do the vows."],
    ["fang", "He wanted something from the heart.", "I sent him an invoice. That's where my heart was."],
    ["fang", "I looked up a rhyme for 'fine.'", "The dictionary said, 'Are you?'"],
    ["fang", "My mom heard the new verse.", "She said, 'Is everything okay at home?' So it's good."],
    // DREADS
    ["dreads", "I have two hundred beats called 'final.'", "And one called 'actual final.' That one's a grocery list."],
    ["dreads", "I took a nap once.", "I still talk about it."],
    ["dreads", "Somebody said my hi-hats are too fast.", "They're not fast. He's just rested."],
    ["dreads", "A guy wants the beat for free because his cousin's famous.", "So I sent the bill to the cousin."],
    ["dreads", "I named a kick drum after my landlord.", "It hits on the first of every month."],
    ["dreads", "I sent the file.", "Okay, don't open it. I sent another one. Don't open that one either."],
    ["dreads", "I tried decaf.", "I met a guy named Carl and we talked for six hours. There was no Carl."],
    // SPIRIT
    ["spirit", "I haunted a studio in Hialeah for a while.", "They blamed the plugins."],
    ["spirit", "I was on a hit record once.", "If you listen to the very end, that's me asking if anybody's still here."],
    ["spirit", "I tried one of those meditation apps.", "It told me to let go. I went through the floor."],
    ["spirit", "A psychic came by to reach me.", "I was in the kitchen. She spoke to a lamp for an hour. I didn't want to embarrass her."],
    ["spirit", "The landlord keeps bringing up rent.", "Then the lights do a thing, and he remembers he's late for something."],
    ["spirit", "They say you can't take it with you.", "I took a guitar, a sweater and half a sandwich. Please don't tell Rex."],
    ["spirit", "I've been on hold with the phone company since before I passed.", "I'm third in line."]
  ];

  K.BYE = {
    rex: ["I've got a plate with no name on it. That's all I've got.", "You're alright. I told the fridge about you.", "Aight bro. The good chair's yours.", "You're family. Family can just stand here."],
    silver: ["...", "We're good. I'd hear it if we weren't.", "Nothing to say. That's a compliment.", "Stay as long as you want. You're quiet in the right places."],
    dino: ["I'm still thinking of the next one!", "You're cool! I'm writing that down!", "Best friend! That's it! That's the whole thing!", "I'd put you in the band. You ARE the band."],
    girl: ["You're signed in. That's as far as we've gotten.", "You're good. I moved you up a page.", "Okay, bestie, I'm on the clock.", "Love you. If anybody asks, you own the place."],
    king: ["You've had your moment. It was that one.", "I am satisfied with you. Don't mess up.", "You may stand near me for free.", "If I ever leave, you get the crown. I'm never leaving. But still."],
    fang: ["That was the material.", "You're fine. From me that's a parade.", "Aight. You got it. I'm not writing you a verse. I'm thinking about it.", "Everything I've got left is about you, so no."],
    dreads: ["I already said a thing today.", "You're solid. Same tempo every time.", "Ok aight bro, you got it.", "You can hear the unfinished ones. Nobody hears the unfinished ones."],
    spirit: ["I've only just gotten here. I think.", "You're lovely company for somebody breathing.", "I remembered your name twice today.", "When you go, come find me. No rush. Truly, no rush."]
  };
  K.BYE_ALL = [
    ["You good.", "That's it. We just met."],
    ["You're good with me.", "I'm satisfied with you. Don't mess up."],
    ["Ok aight bro, you got it.", "Nothing new. Still like you."],
    ["Love you. That's it. That's the line.", "You already know."]
  ];

  K.PEOPLE = [
    { id: "plus-one", from: "girl", to: "girl", title: "One Real Person", ev: "invite", goal: 1, gems: 25, xp: 40, page: "members", hint: "At the desk, crossing out a Marcus.", how: "Write 1 person an invite.", offer: "There's forty names on my list and nine of them are Marcus. Bring me one real person.", pay: "Twenty-five gems, and your friend skips the line. There's no line. I'll make one.", yes: "First name's fine. If it's Marcus, we're going to have a talk.", no: "Okay. It's just me and the Marcuses, then.", claim: "A whole new name. Look at that. I'm putting it in pen. Here." },
    { id: "eight-people", from: "king", to: "rex", title: "The Kingdom Is Eight People", ev: "invite", goal: 3, gems: 60, xp: 90, page: "missions", hint: "Making eleven sandwiches instead of eight.", how: "Write 3 people an invite.", offer: "I counted my subjects. Eight. One of them's a dinosaur, and he was counting me. I need three more.", pay: "Sixty gems. Rex pays. I collect the taxes, he does the paying. That's government.", yes: "Three. I'll be at the window, practicing the wave.", no: "Fine. I'll knight a chair.", claim: "He's been waving at the parking lot since you left. Here's your sixty. Did the new ones eat?" },
    { id: "car-singer", from: "dreads", to: "dreads", title: "Windows Up", ev: "invite", goal: 1, gems: 30, xp: 45, page: "producers", hint: "Looping four bars, staring at a chair.", how: "Write 1 person who sings an invite.", offer: "This beat needs a singer. You know somebody who only sings in the car with the windows up. Everybody knows one.", pay: "Thirty gems. And I'll open the file. For them. Not for you.", yes: "Don't tell them it's for a beat. They get weird. Tell them there's snacks.", no: "Then it's an instrumental. It's sad now. You did that.", claim: "You wrote them? For real? I'm going to go clean the booth. I'm not. But I thought about it." },
    { id: "group-chat", from: "fang", to: "dino", title: "The Dead Group Chat", ev: "invite", goal: 2, gems: 45, xp: 65, page: "artists", hint: "Tuning up for an audience of two.", how: "Write 2 people an invite.", offer: "You've got a group chat that died. One person in there still makes music and won't say it. Get that one. And one more, so it's not a thing.", pay: "Forty-five. Dino's got it. He offered. I didn't ask why he had it.", yes: "Two. Don't write a paragraph. Nobody ever joined anything because of a paragraph.", no: "It's fine. It's already dead. That's what makes it a good song.", claim: "Two people! That's a crowd! That's legally a crowd! Fangs said to give you this. I counted it twice and got different numbers." },
    { id: "luis", from: "dino", to: "girl", title: "A Friend for Luis", ev: "invite", goal: 1, gems: 25, xp: 40, page: "members", hint: "Holding a ticket somebody drew.", how: "Write 1 person an invite.", offer: "I've got a show and one guy's coming. Luis. He's nice, but he's there to fix the lights. Can you get Luis a friend?", pay: "Twenty-five gems! Vamp Girl's got it. I kept putting it in the guitar.", yes: "Yes! Tell them there's a seat! There's all the seats!", no: "That's okay. Me and Luis will figure it out. He's got a ladder.", claim: "Dino drew them a ticket. It's a drawing of a ticket. I'm honoring it. Here's yours." },

    { id: "good-cord", from: "rex", to: "rex", title: "The Good Extension Cord", ev: "fetch", ask: "silver", goal: 1, gems: 20, xp: 30, page: "studios", hint: "Standing in the dark, being calm about it.", how: "Get the extension cord from Don and bring it back.", item: "The good cord", hand: "He wants it back. ...Okay. Unplug it slow. Tell him Gerald was using it.", offer: "Half the building's dark. Don's got my good cord. I'd ask him, but he does this thing where he looks at me.", pay: "Twenty gems, and lights.", yes: "It's orange. It says REX on it. Everything says REX on it.", no: "That's fine. I know where everything is. Ow.", claim: "There she is. He tell you Gerald had it? Who's Gerald? Don't answer that. Here." },
    { id: "borrowed-pick", from: "silver", to: "silver", title: "Something in the Wall", ev: "fetch", ask: "dino", goal: 1, gems: 20, xp: 30, page: "studios", hint: "Ear on the drywall.", how: "Get Don's little hammer back from Dino.", item: "The little hammer", hand: "Oh! This is a hammer? I've been playing guitar with it! That explains the review.", offer: "Something's ticking in the wall. Dino borrowed my little hammer in the spring. Don't ask him why. It takes an hour.", pay: "Twenty. It's in the drawer that doesn't squeak.", yes: "Thanks. Walk soft, it stops when it hears you.", no: "Okay. We'll just tick.", claim: "...It was my watch. Don't tell anybody. Here's twenty." },
    { id: "napkin", from: "girl", to: "girl", title: "Evidence", ev: "fetch", ask: "fang", goal: 1, gems: 25, xp: 35, page: "members", hint: "Humming something she isn't supposed to know.", how: "Get the napkin from Fangs and bring it back.", item: "The napkin", hand: "She wants the napkin. ...It's the best thing I ever wrote and it has mustard on it. Don't read it. Did you read it?", offer: "Fangs wrote a whole hook on a napkin and he's going to throw it out. I need that napkin. This is a rescue.", pay: "Twenty-five, and when it's a hit you can say you carried it.", yes: "He'll say no. Just stand there. He can't handle it.", no: "Then it's in the trash by midnight. That's on both of us.", claim: "Mustard and everything. Oh, that's a chorus. He's never getting this back. Take your cut." },
    { id: "royal-pen", from: "king", to: "king", title: "The Royal Pen", ev: "fetch", ask: "fang", goal: 1, gems: 20, xp: 30, page: "news", hint: "Signing the air.", how: "Get the royal pen from Fangs and bring it back.", item: "The royal pen", hand: "The royal pen. It's a hotel pen. It's from a hotel. ...It writes really nice, though. Go. Before I change my mind.", offer: "My pen has been taken. The songwriter has it. I'd get it myself, but then I'd have to say his name.", pay: "Twenty gems and an autograph. The autograph's the good part.", yes: "Be firm. If he cries, take two pens.", no: "Then the laws will be in crayon again.", claim: "At last. Hold still. ...There. You're signed. You're worth more now. Here's twenty, for the difference." },
    { id: "other-sweater", from: "spirit", to: "spirit", title: "My Other Sweater", ev: "fetch", ask: "dreads", goal: 1, gems: 20, xp: 30, page: "groups", hint: "Shivering, out of habit.", how: "Get the sweater from Dreads and bring it back.", item: "The sweater", hand: "That's whose it is? I've had it over the speaker for two years. It sounds amazing. ...Yeah. Yeah, take it.", offer: "I left a sweater here in the fall. Not this fall. Dreads has it over a speaker. I don't feel the cold, but I do miss the pockets.", pay: "Twenty gems. They were in the other sweater. So you'd be helping us both.", yes: "How kind. It's gray. Or I am. One of us is gray.", no: "That's alright. I've waited longer for less.", claim: "Oh, it smells like coffee now. And drums. Here, look, there was still a bus ticket in it. And your twenty." }
  ];
  K.SIDE = K.SIDE.concat(K.PEOPLE);
})();
