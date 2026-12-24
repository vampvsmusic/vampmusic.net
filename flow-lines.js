// WORDS ONLY. Talks where you answer back and it goes somewhere. Safe to edit without knowing code.
//
//  Every talk is written like this:
//
//    TALK: a name for it, only you see it
//    WHO: Don
//    WHEN: first time
//
//    START
//    Don: What he says.
//    Don: The next thing he says.
//    A right: Something you can say back.
//    B wrong: The other thing you can say back.
//
//    A
//    Don: What he says if you picked A.
//
//    B
//    Don: What he says if you picked B.
//
//  The name of a step is just the letters you picked to get there. Pick A, then B, and you're at AB.
//  A step with no answers under it is the end of the talk.
//  right is worth +2, wrong takes 1 away. Leave the word off and it's worth nothing.
//  "Don name:" is the line where he tells you his name. Until then he shows up as ???
//  "..." by itself is him going quiet for a second.
//  GO TO: AA   sends two answers to the same step.
//  WHEN: first time, anytime, tapped, late, morning, shop, studios, people, missions
//  LEVEL: 2   only shows up once you two are at level 2. 1 is Stranger, 2 Cool, 3 Friend, 4 Family.
//  Try them out on the preview: "Write a talk" in the orange bar.
window.VAMPCREW.FLOWS = `

TALK: First time
WHO: Don
WHEN: first time

START
Don: What's good player.
A right: Sup.
B wrong: Do I know you?

A
Don: ...
Don: You new around here.
Don: I think Iggy is coming in tonight.
A right: Who's Iggy?
B wrong: Everybody knows Iggy.

AA
Don: You'll see.
Don: My first night, nobody told me who anybody was either. I fixed a cable and sat down. Eleven years ago.
Don name: I'm Don. I do the sound. Don't touch the green button.

AB
Don: ...
Don: You don't know Iggy.

B
Don: ...
Don: You don't.
A right: Fair. I'm new.
B wrong: So who are you?

BA
Don: See, nobody says new. They say who they opened for.
Don name: Don. I do the sound. That's my chair, but you can have it for a minute.

BB
Don: Somebody who was here first.


TALK: First time
WHO: Rex
WHEN: first time

START
Rex: Hold on. You eat today?
A right: Not yet.
B wrong: Who's asking?

A
Rex: See, that's what I thought. Sit.
Rex: Half of this is yours. It's turkey.
A right: What do I owe you?
B wrong: Is it cut in half already?

AA
Rex: Nothing. Lady fed me the same way when I had a crate of records and no car.
Rex name: Rex. Chief Rex if somebody's mad. My name's on the fridge, you'll see it.

AB
Rex: It was going to be. Now it's a whole one. Mine.

B
Rex: A man holding a sandwich.
A right: That's a good answer.
B wrong: I don't take food from strangers.

BA
Rex: I've had that one ready since March.
Rex name: I'm Rex. I run days. Come back hungry.

BB
Rex: Smart. Terrible for lunch, but smart.


TALK: First time
WHO: Dino
WHEN: first time

START
Dino: You're here! I've been waiting for you!
A right: You have?
B wrong: I think you mean somebody else.

A
Dino: Not you exactly. Somebody. It's you now!
Dino: Do you want to be in a band? It's me so far.
A right: What do I play?
B wrong: Are you any good?

AA
Dino: That's the first time anybody asked what and not why.
Dino name: I'm Dino! I'm guitar! You can be the other thing!

AB
Dino: I'm almost good. It's been almost for a while.

B
Dino: Oh. Is he behind you?
A right: You can wait with me.
B wrong: There's nobody there.

BA
Dino: Last time I waited with somebody we wrote a song. Well, we wrote the title.
Dino name: It's called Dino. That's also me. I'm Dino.

BB
Dino: That's okay! I'll wait over here. Where there's also nobody.


TALK: First time
WHO: Vamp Girl
WHEN: first time

START
Vamp Girl: You signed in. I've got you down as "that one."
A right: That one's fine.
B wrong: You forgot my name?

A
Vamp Girl: Most people fight me on it.
Vamp Girl: You want to know what I've got down for me?
A right: What's it say?
B wrong: Front desk, I guess.

AA
Vamp Girl: Nothing. Two years on that desk and nobody ever flipped the page around to look.
Vamp Girl name: It's Vamp Girl. I sing. The desk is just where I keep my stuff.

AB
Vamp Girl: Yeah. That's what everybody guesses.

B
Vamp Girl: I have forty names in here. Nine of them are Marcus.
A right: What's yours?
B wrong: I'm not a Marcus.

BA
Vamp Girl: Huh. Nobody asks the desk.
Vamp Girl name: Vamp Girl. Lead vocals. Write it down somewhere, see how you like it.

BB
Vamp Girl: That's what the last Marcus said.


TALK: First time
WHO: King
WHEN: first time

START
King: You may look at me.
A right: Nice crown.
B wrong: Who are you?

A
King: It's heavy. You wouldn't know.
King: Do you know who I am?
A right: Tell me.
B wrong: The mascot?

AA
King: Finally. I had it announced once. The guy lost his voice at "King."
King name: King Vamp. You heard it from me, so it counts double.

AB
King: Leave. Not far. I want to be asked again.

B
King: Who am I. WHO am I.
A right: I'll wait.
B wrong: Do you not know?

BA
King: The last one who waited for me got a county. It was a small county. It was a parking spot.
King name: King Vamp. You may repeat it. Quietly, it's late.

BB
King: Everybody knows. I just like hearing the list.


TALK: First time
WHO: Fangs
WHEN: first time

START
Fangs: Quick. What rhymes with "leave me alone."
A right: "Write it at home."
B wrong: "Pick up the phone."

A
Fangs: ...
Fangs: That's annoying. That's usable.
A right: Keep it.
B wrong: I want a credit.

AA
Fangs: Somebody gave me a line for free once. I put his name in the song so he'd hear it. He never said anything. It was a good name, too.
Fangs name: Mine's Fangs. Don't rhyme it.

AB
Fangs: There it is. Take your line back.

B
Fangs: Everybody says phone.
A right: What were you going to say?
B wrong: Because it's good.

BA
Fangs: I wasn't. That's why I'm out here asking strangers. Second verse has been empty since the spring.
Fangs name: Fangs. I write the words. Most of one side of them.

BB
Fangs: It's fine. Fine is the worst thing I can say to somebody.


TALK: First time
WHO: Dreads
WHEN: first time

START
Dreads: What day is it.
A right: What day do you want?
B wrong: It's on your phone.

A
Dreads: Huh. Sunday. Nobody calls on Sunday.
Dreads: You hear that snare?
A right: Play it again.
B wrong: There's no snare.

AA
Dreads: I've played it four thousand times. You're the first one who asked for four thousand and one.
Dreads name: Dreads. I make the beats. If I fall asleep standing up, that's normal.

AB
Dreads: That's what I was afraid of.

B
Dreads: My phone's the snare right now.
A right: How long have you been up?
B wrong: Go to bed.

BA
Dreads: Last person who asked me that turned the lights off so I'd sleep. I made the best beat of my life in the dark.
Dreads name: I'm Dreads. Leave the lights how they are.

BB
Dreads: I have a bed. It's got hi-hats on it.


TALK: First time
WHO: Spirit
WHEN: first time

START
Spirit: Oh. You can see me.
A right: Is that not normal?
B wrong: Are you a ghost?

A
Spirit: It comes and goes. Mostly it's Tuesdays.
Spirit: Would you say hello? It's been a while since the last one.
A right: Hello.
B wrong: Since when?

AA
Spirit: There it is. A girl used to say it to me every night, right by that door. She'd say hello, and then my name, so I wouldn't lose it.
Spirit name: Spirit. There. Now you've got it too.

AB
Spirit: I'd have to look at the wallpaper.

B
Spirit: That's a bit forward.
A right: Sorry. What do people call you?
B wrong: So, yes.

BA
Spirit: They used to call me for dinner. Then they stopped setting a plate, and I picked up the guitar.
Spirit name: It's Spirit. You're very polite for this century.

BB
Spirit: I'm a producer. It's worse.

`;
