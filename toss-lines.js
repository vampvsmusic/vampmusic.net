// WORDS ONLY. What everybody says when you pick them up, and when they come back after you throw them. Safe to edit.
//
//  UP    three each. The first is right away, the second after about 3 seconds of holding, the third after about 6.
//  BACK  three each, one per toss, in order. Then it starts over.
(function () {
  "use strict";
  var K = window.VAMPCREW; if (!K) return;
  K.TOSS = {
    rex: {
      up: ["Hey. Hey. I had a plate in my hand.", "I can see the top of the fridge. It's bad up here.", "If you let go fast, aim for the couch."],
      back: ["I landed on my keys. All of them.", "I'm not mad. I'm writing it on the fridge.", "That's a week with no eggs for you."]
    },
    silver: {
      up: ["...", "The room sounds different from here.", "You're about to throw me. I can hear it."],
      back: ["Bad landing. Good reverb.", "You threw me in stereo. Left, then right.", "I'm fine. My chair's upset."]
    },
    dino: {
      up: ["Am I flying? Is this flying?", "My arms are small! I can't hold on to anything!", "Swing me! Wait. Don't swing me!"],
      back: ["I saw the whole building! Then the floor!", "My ancestors looked up right before it happened, too.", "I bit my own tail. Best friends don't do that."]
    },
    girl: {
      up: ["Excuse me. Is your name on the list for this?", "The headphones cost more than you do. Careful.", "Flick me and I'm crossing you off. In pen."],
      back: ["I was gone two seconds and somebody let in a Marcus.", "One eyelash. You owe me one eyelash.", "You're on a new list. It's shorter."]
    },
    king: {
      up: ["Unhand the king. Or at least use both hands.", "From up here you all look like you owe me money.", "You wouldn't throw a king. That was not a hint."],
      back: ["I meant to do that. Tell people I meant to do that.", "The crown bounced twice. I counted. That's two crimes.", "I've been overthrown. I hate that that's the word for it."]
    },
    fang: {
      up: ["Great. A metaphor.", "Keep holding. I'm getting a verse out of this.", "The verse ends with me hitting the floor, doesn't it."],
      back: ["What rhymes with 'lawsuit'?", "I wrote four bars on the way down. They're about you.", "You throw like you write. No follow-through."]
    },
    dreads: {
      up: ["Is this a dream? What tempo is it?", "Put me down slow. I'm full of coffee.", "I haven't slept in two days. I might just stay up here."],
      back: ["I closed my eyes in the air. Best nap all year.", "The file was open. You threw me and the file was open.", "I hit the floor right on the one."]
    },
    spirit: {
      up: ["Oh. You can touch me. That's new.", "I should be going through your hand. This is embarrassing.", "Last time I went toward a light, it took a while to get back."],
      back: ["I went through three walls. Hialeah says hi.", "It's rude to throw the dead. We have so few hobbies.", "For a second I remembered being alive. It was mostly falling."]
    },
    vampy: {
      up: ["Bro. I was asleep.", "I don't fly when I just woke up. Look at this. This isn't flying.", "Let go of me one more time. See what happens."],
      back: ["You threw me. I have a title.", "Shift lead. Not a football. Shift. Lead.", "I'm going back to sleep. Think about what you did."],
      eagle: "I took ONE flying lesson. From an eagle."
    },
    halo: {
      up: ["Okay. This is not on the clipboard.", "I'd like it noted that I'm being lifted.", "The form for throwing me is nine pages. You haven't filled it out."],
      back: ["Incident report, page one. 'I was thrown.'", "I'm not angry. The clipboard's angry.", "Zero days since our last incident. I just changed the sign."],
      eagle: "Per my last flight. SCREEE."
    }
  };
  // TEMPO, when you pinch it as far as it goes
  K.PINCH = { big: ["That's as big as I get. I've already got my own weather.", "Any bigger and you'd owe me rent."], small: ["Great. Now I'm a marble.", "I had moons, you know. Now I've got a crumb."] };
})();
