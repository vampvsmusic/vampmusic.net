// WORDS ONLY. Your job here (intern and up), things you can offer people, and what they say when you pick a side.
// Safe to edit without knowing code. Keep the quotes and commas.
//
//  JOBS   titles the staff gives you. at: points. A favor is 1, a story chapter or a lesson from the king is 3.
//         pay: gems an hour while you're here. A finished photo job adds 5 more. The most anybody makes is 100 (PAY)
//         who: who gives you the news. say: what they say. gems: what comes with it
//  HEAR   how people talk to you depending on your job. "poke+intern" (new), "poke+staff" (after that), "poke+boss" (near the top)
//  GIFTS  what you can hand somebody. cost in gems. art is the picture, one letter a pixel (colors are at the bottom of bond.js)
//  LIKES  love is +5, like is +2, hate takes 2 back. Anything not listed is a like
//  SIDES  two people are talking and you get asked. won: you agreed with them. lost: you didn't. both: you said they're both wrong
(function () {
  "use strict";
  var K = window.VAMPCREW;

  K.JOBS = [
    { at: 0, title: "Intern", pay: 10, who: "girl", gems: 0, say: "You're the intern. Everybody was the intern. Except the king, he skipped it, and you can tell." },
    { at: 2, title: "Coffee Runner", pay: 15, who: "rex", gems: 15, say: "You came back. Most of them don't. You're on coffee now. The king takes oat milk. He thinks it's from a unicorn. Leave it." },
    { at: 5, title: "Second Assistant", pay: 20, who: "silver", gems: 20, say: "Second assistant. There's no first. I didn't want to say there was a race and you were losing it." },
    { at: 9, title: "Assistant", pay: 25, who: "dreads", gems: 25, say: "You're an assistant now. That means I ask if it's too loud and you say no. That's the whole interview." },
    { at: 14, title: "Regular", pay: 30, who: "fang", gems: 30, say: "Nobody's asked who you are in a week. That's a title in this building. I wrote it down. Regular." },
    { at: 20, title: "Night Manager", pay: 40, who: "girl", gems: 40, say: "Here's the front door key. If it's raining, let people in. If it's a guy named Marcus, it's not raining." },
    { at: 28, title: "House Name", pay: 50, who: "dino", gems: 50, say: "They put your name on the wall. In pen. PEN. I'm still in pencil. I'm not upset, I'm proud of us." },
    { at: 38, title: "Right Hand", pay: 60, who: "spirit", gems: 75, say: "I've known four right hands in this building. You're the first who knocks. It'll be strange when you're a story I tell." },
    { at: 50, title: "Partner", pay: 75, who: "rex", gems: 100, say: "I put you on the mailbox. Partner. Your mail comes here now. So do you. Did you eat?" }
  ];

  // the clock. top: most gems an hour. photo: what each finished photo job adds to your hour. shift: hours a day that pay. away: minutes of doing nothing before it stops
  K.PAY = { top: 100, photo: 5, shift: 3, away: 5, shot: 40 };

  K.HEAR = [
    ["rex", "poke+intern", "You're the intern, right? First rule. If the sandwich has a name on it, it has a family."],
    ["rex", "poke+intern", "Interns get lunch here. I don't care what the king says. I packed two."],
    ["silver", "poke+intern", "You're new. If a light's red, don't touch it. If it's green, also don't."],
    ["dino", "poke+intern", "I was an intern for eleven years! They forgot to tell me it was over."],
    ["girl", "poke+intern", "Badge? You don't have one. I'll draw you one. Hold still."],
    ["girl", "poke+intern", "Every intern asks me where the bathroom is. You're allowed. It's haunted, but you're allowed."],
    ["king", "poke+intern", "Intern. Stand over there. No. There. Good. You're load bearing now."],
    ["king", "poke+intern", "I don't learn intern names. I got attached once. He's a dentist now."],
    ["fang", "poke+intern", "The last intern lasted two verses. No pressure. That's not true, it's a lot of pressure."],
    ["dreads", "poke+intern", "Intern. What day is it. Don't look it up. Feel it."],
    ["spirit", "poke+intern", "I trained an intern once. Lovely boy. He'd be a hundred and four."],
    ["rex", "poke+staff", "There you are. I told the new kid to do it how you do it."],
    ["silver", "poke+staff", "You closed the door without letting it click. I noticed. That's all."],
    ["dino", "poke+staff", "You work here! I work here! We should get jackets!"],
    ["girl", "poke+staff", "You don't have to sign in anymore. I still like it when you do."],
    ["king", "poke+staff", "You're staff now. You may look at me for three seconds. Four on holidays."],
    ["fang", "poke+staff", "You're still here. I had a goodbye verse ready and everything."],
    ["dreads", "poke+staff", "You've got keys now. Do you know what the third one opens. Neither do I."],
    ["spirit", "poke+staff", "You've started leaving a bit of yourself in the walls. It's how it begins. It's nice."],
    ["rex", "poke+boss", "I don't have to check your work. I still check it. It's how I say good morning."],
    ["silver", "poke+boss", "I turned it up before you asked. I think that means something."],
    ["dino", "poke+boss", "People ask me what you're like. I say tall. I don't know why I say that."],
    ["girl", "poke+boss", "People at the desk ask for you by name now. I tell them you're in a meeting. You're welcome."],
    ["king", "poke+boss", "I sat in your chair. It's a good chair. I'm not worried. Why would I be worried."],
    ["fang", "poke+boss", "I put you in a song. You don't get a cut. You get the bridge."],
    ["dreads", "poke+boss", "You're the one person who can tell me to go home. Don't. But you could."],
    ["spirit", "poke+boss", "One day somebody will tap on you and you'll have a story. You've got a few already."]
  ];

  K.GIFTS = [
    { id: "coffee", name: "a coffee", cost: 5, art: ["....w..w....", "...w..w.....", "....w..w....", "............", ".kkkkkkkk...", ".knnnnnnkkk.", ".kwwwwwwk.k.", ".krrrrrrk.k.", ".krrrrrrkkk.", ".kwwwwwwk...", "..kkkkkk....", "............"] },
    { id: "sandwich", name: "a sandwich", cost: 8, art: ["............", "...kkkkkk...", "..kooooook..", ".koyoooyook.", ".kooooooook.", ".kgggggggggk", "kggwggwgggk.", ".krrrrrrrrk.", ".kyyyyyyyyk.", ".kooooooook.", "..kkkkkkkk..", "............"] },
    { id: "strings", name: "guitar strings", cost: 10, art: ["............", ".kkkkkkkkkk.", ".kvvvvvvvvk.", ".kvvsssvvvk.", ".kvsvvvsvvk.", ".kvsvyvsvvk.", ".kvsvvvsvvk.", ".kvvsssvvvk.", ".kwwwwwwwwk.", ".kwkkwkkwwk.", ".kkkkkkkkkk.", "............"] },
    { id: "notebook", name: "a notebook", cost: 8, art: ["............", "..kkkkkkkk..", ".skbbbbbbbk.", "..kbbbbbbbk.", ".skbwwwwwbk.", "..kbwkkkwbk.", ".skbwwwwwbk.", "..kbbbbbbbk.", ".skbbbbbbbk.", "..kbbbbbbbk.", "..kkkkkkkkk.", "............"] },
    { id: "tape", name: "a blank tape", cost: 12, art: ["............", "............", ".kkkkkkkkkk.", ".kpppppppppk", ".kpwwwwwwwpk", ".kpwkkwkkwpk", ".kpwkwwkwwpk", ".kpwkkwkkwpk", ".kpwwwwwwwpk", ".kppkkkkkppk", ".kkkkkkkkkkk", "............"] },
    { id: "mirror", name: "a hand mirror", cost: 15, art: ["...kkkkk....", "..kyyyyyk...", ".kybbbwbyk..", ".kybbwbbyk..", ".kybwbbbyk..", ".kybbbbbyk..", "..kyyyyyk...", "...kkykk....", "....kyk.....", "....kyk.....", "....kyk.....", "....kkk....."] },
    { id: "flowers", name: "flowers", cost: 10, art: ["..kk..kk....", ".kppkkrrkkk.", ".kpykrryrkyk", ".kkppkrrkyyk", "..kkkkkkkyk.", "...kgkgkgk..", "....kgggk...", "...kwwwwwk..", "...kwwwwk...", "....kwwwk...", "....kwwk....", ".....kk....."] },
    { id: "sauce", name: "hot sauce", cost: 6, art: ["....kkkk....", "....kggk....", "....kggk....", "....kkkk....", "....krrk....", "...krrrrk...", "..krrrrrrk..", "..kwwwwwwk..", "..kwkrrkwk..", "..kwwwwwwk..", "..krrrrrrk..", "..kkkkkkkk.."] }
  ];

  K.LIKES = {
    king: { love: ["mirror"], hate: ["notebook"] },
    rex: { love: ["sandwich"], hate: ["mirror"] },
    silver: { love: ["tape"], hate: ["sauce"] },
    dino: { love: ["strings"], hate: ["notebook"] },
    girl: { love: ["flowers"], hate: ["sauce"] },
    fang: { love: ["notebook"], hate: ["flowers"] },
    dreads: { love: ["coffee"], hate: ["sandwich"] },
    spirit: { love: ["strings"], hate: ["coffee"] }
  };
  K.THANKS = {
    king: { love: ["Who is that. Look at him. He gets it.", "Finally, a window with good taste."], like: ["A tribute. I'll have it looked at by nobody.", "I accept this. I accept everything. Hand it to someone."], hate: ["It's empty. You brought the king homework.", "Pages. Blank ones. Is this a threat?"] },
    rex: { love: ["You made this? With your hands? Sit down. We're splitting it.", "I'm putting my name on it. That's the highest thing I do."], like: ["You didn't have to do that. Did you get yourself one?", "That's nice of you. I'm keeping it by the good stapler."], hate: ["A mirror? What do I need to see? I know what's there. It's a hat.", "I'll give it to the king. He'll be gone for a week."] },
    silver: { love: ["Blank. Nothing on it. You have no idea how rare that is.", "Sixty minutes of nothing. I'm going to listen to it first."], like: ["Thanks. I'll put it where it won't rattle.", "Oh. That's kind. Quiet kind."], hate: ["The bottle squeaks. When you open it. Take it outside.", "I ate something loud once. I'm still hearing it."] },
    dino: { love: ["STRINGS. New ones. I've been playing the same four since I was a different shape.", "I'm going to break these by tonight. In your honor."], like: ["For me? From you? We're doing presents now? I love this for us.", "I'm keeping it forever. Or eating it. I'll read the label."], hate: ["Is there a test? You'd tell me if there was a test.", "I'll draw in it. I only know how to draw rocks."] },
    girl: { love: ["Nobody puts flowers on a front desk. They put forms. Come here.", "Okay. You're on the list forever. I'm writing it in pen."], like: ["For the desk? For me? Say for me.", "That's sweet. Don't tell the others, they'll make it weird."], hate: ["I sing for a living. You brought me fire.", "I'll keep it for Marcus."] },
    fang: { love: ["Lined. You got lined. People always get blank, like I'm going to draw a horse.", "This one's for the real verse. I've been waiting on the right paper. That's my excuse gone."], like: ["You shouldn't have. I mean that a little. Thanks.", "I'll use it. I won't tell you for what."], hate: ["Flowers. Who died? Is it the second verse?", "They're dying already. Relatable. Still no."] },
    dreads: { love: ["You're the only person in my life.", "I'm not going to drink it. I'm going to hold it. Okay, now I'm drinking it."], like: ["Is this for me or am I dreaming. Don't answer. Both are fine.", "Thanks. I'll put it with the other thing. I forget the other thing."], hate: ["I have half of one in every drawer. I can't start another relationship.", "If I eat, I sleep. If I sleep, the snare wins."] },
    spirit: { love: ["Fresh strings. The last set was put on by somebody I miss.", "Listen to that. That's what morning used to sound like."], like: ["You brought me something I can hold. That's thoughtful in two ways.", "Thank you. I'll keep it where I keep things. It's a drafty place."], hate: ["It'll go right through me. I'm not being funny. There'll be a puddle.", "I gave that up when I gave up mornings."] }
  };

  K.SIDES = {
    ask: ["What do you think?", "Settle this.", "You. You've got ears. Who's right?", "Okay, tie breaker."],
    won: {
      king: "Correct. Write down what they said. Write down that I was there.", rex: "See? Good head on that one. I've been saying.", silver: "Thank you. I wasn't going to push it.", dino: "I'm RIGHT? About a THING?", girl: "Obviously. But I like hearing it out loud.", fang: "Put it on the record. Put it on a record.", dreads: "I've been awake for this moment. I've been awake for all of them.", spirit: "How nice. It took me ninety years to win one."
    },
    lost: {
      king: "History will be very embarrassed for you.", rex: "That's fine. I'm still making you a plate.", silver: "Okay. I heard that. I hear everything.", dino: "That's fair! I also thought I was wrong!", girl: "Noted. In the book. The one I keep behind the desk.", fang: "Betrayed. That's four bars, easy.", dreads: "I'll remember this if I ever sleep.", spirit: "Ah well. I'll outlast it."
    },
    both: {
      king: "Both? There's no both. There's me and there's weather.", rex: "Ha. Alright. Everybody back to work.", silver: "That's the first true thing said in here today.", dino: "We're both wrong! Together! That's friendship!", girl: "Brave. Correct, but brave.", fang: "Wrong is where the good ones come from anyway.", dreads: "I'll allow it. I don't know what we were talking about.", spirit: "That's usually how it goes, in the end."
    }
  };

  K.HEAR.forEach(function (l) { K.LINES.push(l); });
})();
