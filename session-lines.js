// THE SESSION (words). Don asks you to run a recording for him. Change anything in quotes.
// Don's side is the mission at the top. Everything at the studio is under SESSION, in the order it happens.
(function () {
  "use strict";
  var K = window.VAMPCREW;
  if (!K) return;
  K.SIDE = K.SIDE.concat([
    {
      id: "press-record", from: "silver", to: "silver", title: "Just Press Record", ev: "record", goal: 1, top: 1, gems: 40, xp: 60, page: "studios",
      hint: "Handling business. By himself. In a closet.",
      how: "Run Don's session at Red Dot Recording. All you have to do is press record.",
      offer: "Yo bro, pull up on me real quick. I gotta go handle some business. Can you handle this one for me?",
      ask1: "What's the catch?",
      catch: "Ain't no catch, broski. Simple stuff. It's in the videos. Just press record.",
      pay: "Forty gems. That's a lot for one button. Don't think about it.",
      yes: "My man. He's already in there. Don't stare at him.",
      no: "It's cool. I'll tell him you're sick. You look a little sick.",
      claim: "You pressed it? And he was in there? ...Nah. You didn't see nobody. Here's forty."
    }
  ]);

  K.SESSION = {
    where: ["Red Dot Recording, Miami", "Inside peermusic. Don's chair. Don's not in it."],
    who: "???",
    // he asks, you say yep or no
    ready: "Yo. Ready?",
    yep: "Yep",
    no: "No",
    // you say this out loud when you pick no
    notReady: "I'm not ready for this.",
    // what he says back, one each time you say no
    wait: ["Take your time. It's Don's clock.", "It's one button, bro.", "I can sit here all day. I'm good at sitting."],
    okay: "Okay. Ready",
    leave: "I gotta go",
    // you look down at the keyboard
    press: "Press record",
    how: "Hit the red 3. Or Command and Space.",
    howPhone: "Tap the red 3.",
    wrong: ["Not that one.", "That's a different button.", "The red one."],
    // the light drops and there he is
    seen: "We rolling? ...Turn that light back on.",
    ask: ["Are you an iguana?", "Who are you?"],
    answers: ["I'm a guitar player. Write down guitar player.", "Nobody. Nobody plays real good, too."],
    shady: "You didn't see me. Don didn't see me. We been not seeing me since March.",
    out: "I didn't see nothing",
    done: "That's a take"
  };
})();
