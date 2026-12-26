// THE PHOTO JOBS (words). Two people stop you in the hall, you take the job, you walk into Studio A, you get the shot or you don't.
//
//  == name          a step. "start" is where it begins, "back" is how it begins after you reported them
//  king: words      somebody says something. "you:" is you
//  > words -> name  something you can say, and the step it goes to. Always two
//  !! words -> name you can INTERRUPT the line above with this. If nobody interrupts, the next line happens instead
//  -> name          go to that step
//  * words          a sign on the screen
//  @ words          moves people around (shoot.js reads these, leave them alone)
//
//  Steps every job needs: start, back, studio, got (you took the picture) and kept (you didn't)
(function () {
  "use strict";
  var K = window.VAMPCREW;
  if (!K) return;

  K.SHOOT = {
    title: "Photo jobs",
    about: "The building needs a photographer. Ask about the last one. Don't, actually.",
    open: "HEAR THEM OUT",
    again: "TRY AGAIN",
    shutter: "TAKE THE PICTURE",
    interrupt: "INTERRUPT",
    left: "They left. They'll come find you in a couple of hours.",
    waitReport: "They're not speaking to you. Give it",
    waitKept: "They're finding you another camera. Give it",
    camera: ["You got a camera", "It's a little banged up. So was the last guy."],
    go: "GO TO STUDIO A"
  };

  K.SHOOTS = [
    {
      id: "mice", title: "Get the Shot", who: ["girl", "king"], keep: "I won't say nothing",
      come: "Yo. You got a second? It's about tomorrow.", caption: "studio a. suspects.", cut: 3, cutWhy: "Your cut from Grat and Toosie",
      text: `
== start
@ in girl left
girl: Yo. We have a bunch of big clients coming in tomorrow. Make sure you eat before coming into work.
> Okay, that's fine. -> zay
> Is lunch not included? -> lunch
== lunch
girl: Lunch is included. It's Rex's. So eat before.
-> zay
== zay
@ in king right
girl: They also said they need a photographer. What ever happened to Zay? He doesn't work here anymore?
king: Zay.
king: Passed.
king: Very tragic.
king: In my defense, I thought cameramen were immortal.
> I'm reporting you. -> report
> Oh. Let's move on. -> job
== report
king: ...
girl: ...
@ leave
== back
@ in girl left
@ in king right
king: We talked about it. We forgive you.
girl: He wrote "sorry" on a napkin. Then he billed me for the napkin.
> Fine. What's the job? -> job
> Would Zay forgive you? -> would
== would
king: He'd want us to move on. He was always moving. That was the problem.
-> job
== job
king: Just get the shot and you have nothing to be worried about.
king: And make sure you get good content. For my VAMP profile.
king: First one's easy. It's a performance. One of the VAMP users, doing their own song. All you have to do is stand there, hold it steady, and whatever you do, don't make any sudden
!! So cameras shoot back? -> shoot
king: ...movements. That's it. That's the whole job.
-> kid
== shoot
king: Not quite. But in this line of work, anything can happen.
-> kid
== kid
king: Listen, kid. Are you the person for the job?
> Yeah, I can get it done. -> yes
> What happened to his camera? -> cam
== cam
king: It's right here. Not a scratch on it. That's the tragic part.
-> yes
== yes
king: Excellent! Make sure you tell all the clients how great of a boss I am, so
girl: I can't.
king: Listen. It's all a mentality thing.
king: I actually think you'd be a good photographer!
@ camera
== studio
@ walkin client mic
client: Oh. It's you.
client: You still ain't see me.
> See who? -> who
> You're the performance? -> perf
== who
client: My man.
-> dip
== perf
client: I told you. Guitar player.
-> dip
== dip
client: I gotta get a sandwich. Don't let nobody touch that mic.
@ out client right
@ in grat left
@ in toosie left
grat: Okay. Engineer dipped. Grab the mic. No one's looking.
toosie: Why do I gotta grab it?
grat: Because I said it first.
@ stack
@ raise
toosie: Ooh. It's heavy. This is a rich people mic.
@ caught
grat: ...
toosie: Oh, man.
grat: You didn't see anything.
@ freeze
== got
@ drop
toosie: He got me blinking!
grat: You always blink! Run!
@ flee
@ hall
king: Who are they?
girl: They're robbing us.
king: They're robbing us in beautiful light.
girl: The mic's still here. That's the first time a picture's saved us money.
king: I love it. I love you. Don't tell anybody I said the first one. Or the second one.
girl: He's giving you a raise. I already typed it up.
@ paid
== kept
@ drop
grat: Aye, bro, you are the man.
toosie: We'll definitely give you a cut.
@ flee mic camera
@ hall
girl: Where's the mic?
king: Where's the camera?
> What camera? -> what
> They had nice faces. -> faces
== what
king: Zay never lost a camera.
girl: That's the only thing Zay didn't lose.
-> more
== faces
girl: They had MY mic. In their nice faces.
-> more
== more
king: There's one more camera. It's the good one. Don't ask why I gave you the bad one first.
@ lost
`
    },
    {
      id: "sandwich", title: "The Fridge Portrait", who: ["rex", "silver"], keep: "I didn't see nothing",
      come: "Hold on. You took that picture of the mice, right? I got one for you.", caption: "for the fridge.",
      text: `
== start
@ in rex left
@ in silver right
rex: Somebody ate my sandwich.
rex: It had my name on it. In two places.
silver: I heard it happen.
rex: You HEARD it?
silver: Rye.
> Who was it? -> who
> I'm calling the cops. -> report
== report
rex: ...
silver: ...
@ leave
== back
@ in rex left
@ in silver right
rex: The cops came. They asked what kind of sandwich.
silver: Then they got hungry and left.
> So who did it? -> who
> What kind was it? -> kind
== kind
rex: Turkey. I'm not ready to talk about the mustard.
-> who
== who
silver: I'm not saying who.
silver: I'm saying he's in Studio A. And he's not done.
rex: I'm not mad. I just want a picture. For the fridge. So every time he opens that door, he's got to look at himself, and he's got to think about
!! So it's a mugshot? -> mug
rex: ...what turkey costs.
-> ask
== mug
rex: It's a portrait. With consequences.
-> ask
== ask
rex: You good for it?
> I was born for this. -> yes
> How big was the sandwich? -> big
== big
rex: Don't ask me that. I'm trying to heal.
-> yes
== yes
silver: Walk on the left side of the hall. The right side creaks.
@ camera
== studio
@ walkin client sandwich
client: Mm.
client: Mmm.
client: It says REX on it. I figured that's the brand.
@ raise
@ look client
client: ...
client: Oh, man. You didn't see nothing.
@ freeze
== got
@ drop
client: At least tell me you got the sandwich's good side.
@ out client right
@ hall
rex: Look at him. He's so happy.
silver: You can hear it through the picture.
rex: I can't even be mad.
rex: I'm still mad.
rex: Here. Get yourself a sandwich. Write your name on it. It doesn't help, but write it.
@ paid
== kept
@ drop
client: Aye, bro, you the man. You want the crust?
@ out client right camera
@ hall
rex: So who was it?
> I saw a guitar player. -> guitar
> He offered me the crust. -> crust
== guitar
silver: He's lying. His voice went up.
-> more
== crust
rex: MY crust?
-> more
== more
rex: I got one more camera. It's in the fridge. There's room in there now.
@ lost
`
    },
    {
      id: "sleep", title: "Proof of Sleep", who: ["fang", "spirit"], keep: "You were checking the floor",
      come: "You're the camera person. Good. Don't talk, just listen.", caption: "not a blink.",
      text: `
== start
@ in fang left
@ in spirit right
fang: Dreads is asleep.
spirit: Standing up. It's lovely.
fang: He hasn't slept since the spring. He's going to wake up and say he didn't. I need proof.
> Proof for what? -> what
> I'm telling Dreads. -> report
== report
fang: ...
spirit: ...
@ leave
== back
@ in fang left
@ in spirit right
fang: You told him. He stayed up two more days about it.
spirit: He's down again now. Like a tree.
> Okay. I owe him one. -> what
> Is he alright? -> alright
== alright
spirit: He's snoring in four four. He's better than alright.
-> what
== what
fang: I bet him twenty gems he's a person.
fang: So you go in. You don't breathe. You don't step on the pedal. And whatever happens, do not, under any circumstances, let the
!! Does he have a blanket? -> blanket
fang: ...snare hear you.
-> ask
== blanket
spirit: I put one on him. It went through my hands. It's on the floor, if you want to be helpful.
-> ask
== ask
fang: Can you be quiet?
> (Nod.) -> yes
> YES. -> loud
== loud
fang: Somebody else. Anybody else.
spirit: There isn't anybody else.
fang: Okay. You.
-> yes
== yes
spirit: If he talks in his sleep, write it down. That's how we got the last album.
@ camera
== studio
@ walkin dreads
@ nap dreads
dreads: ...one more snare...
dreads: ...not that one...
dreads: ...who's Marcus...
@ raise
@ look dreads
dreads: I'm awake.
dreads: You didn't see that. I was checking the floor.
@ nap dreads
dreads: ...it's a good floor...
@ freeze
== got
@ drop
dreads: That was a blink. I blink long.
@ hall
fang: That's six hours. That's not a blink, that's a flight.
spirit: He looks peaceful. I'd know.
fang: I owe you one. I don't say that. Write down that I said it.
@ paid
== kept
@ drop
dreads: My man. Let me hold that. If I'm holding something, I stay up.
@ out dreads right camera
@ hall
fang: Did you get it?
> He was checking the floor. -> floor
> He needs a bed. -> bed
== floor
fang: That's what he said about the ceiling.
-> more
== bed
spirit: He has one. He records in it.
-> more
== more
spirit: There's another camera. It's from 1911. It works if you're polite to it.
@ lost
`
    },
    {
      id: "band", title: "The Band Photo", who: ["dino", "spirit"], keep: "I only see one of you",
      come: "It's you! You're the camera! We need the camera!", caption: "the band. both of them.",
      text: `
== start
@ in dino left
dino: We need a band photo! We're a band now! It's two of us!
@ in spirit right
spirit: I should say, I don't usually come out.
dino: He's shy!
spirit: It isn't that.
> What do you mean? -> what
> I'm reporting a ghost. -> report
== report
spirit: ...
dino: ...
@ leave
== back
@ in dino left
@ in spirit right
dino: You reported my band!
spirit: They sent a man. He walked through me twice and wrote down "no issues."
> I'm sorry. Let's do the photo. -> what
> Twice? -> twice
== twice
spirit: He came back for his pen.
-> what
== what
spirit: There's a family portrait from 1912. I'm in the middle. It's a chair.
dino: It's easy! You point it at us, and we look cool, and it goes on a poster, and the poster goes on a wall, and then a guy sees the wall, and the guy says
!! Is the guy Luis? -> luis
dino: ...and the guy is Luis!
-> ask
== luis
dino: How do you KNOW Luis?
-> ask
== ask
dino: Are you our photographer?
> I'm your photographer. -> yes
> What do I get? -> get
== get
dino: You get to be in the band! In the front! Behind the camera!
-> yes
== yes
spirit: Shall I smile? I'll smile. It's good manners.
@ camera
== studio
@ walkin dino spirit
dino: Okay! Look cool! Not yet! I'm not cool yet!
spirit: Should I lean in?
@ raise
@ play dino
@ play spirit
dino: Now! Now now now now!
@ freeze
== got
@ drop
dino: Did we look cool? I closed my eyes to be cooler!
@ hall
dino: That's us! That's both of us!
spirit: You can see me in that?
dino: Yeah! You're right there. You're being shy.
spirit: ...
spirit: Would you make me a copy?
@ paid
== kept
@ drop
spirit: It's alright. This is usually where people put it down.
dino: I'll hold the camera! I'm so good at holding!
@ out dino left camera
@ hall
dino: I took forty pictures! They're all my thumb!
> It's a good thumb. -> thumb
> Where's the camera? -> where
== thumb
spirit: It has presence.
-> more
== where
dino: In the guitar! It fell in the guitar!
-> more
== more
dino: We've got one more! It's a phone! It's MY phone!
@ lost
`
    },
    {
      id: "profile", title: "The Profile Picture", who: ["king", "girl"], keep: "I saw nothing but wind",
      come: "It's time. Bring the camera. Bring the good eye.", caption: "all me.",
      text: `
== start
@ in king left
@ in girl right
king: It's time.
girl: Don't say it like that.
king: My VAMP profile. Right now the picture's a drawing of me. I did it. In the dark.
> Let's get you a real one. -> go
> I'm reporting the drawing. -> report
== report
king: ...
girl: ...
@ leave
== back
@ in king left
@ in girl right
king: I showed the drawing to a professional.
girl: He showed it to Rex.
king: He asked if it was a boat.
> Let's fix that. -> go
> Is it a boat? -> boat
== boat
king: It has a crown on it.
girl: So it's a royal boat.
-> go
== go
king: I'll be performing. Live. My own voice. Nobody else's.
girl: ...
king: And when the curtain's behind me and the light hits the crown, you're going to feel something in your chest. That's normal. The doctors call it
!! Why is there a curtain? -> curtain
king: ...awe.
-> ask
== curtain
king: For the wind.
girl: There's no wind.
-> ask
== ask
king: Listen, kid. Are you still the person for the job?
> Yeah. I can get it done. -> yes
> Are you? -> you
== you
king: Zay asked me that once.
-> yes
== yes
king: Excellent! And you'll notice nothing about my mouth.
@ camera
== studio
@ walkin king girl curtain
@ play king
king: Ooooooh.
king: Thank you. Thank you. That was all me.
@ raise
king: Ooooooooh, yeah.
@ play girl
@ curtain
girl: ...
king: ...
king: Oh, man. You didn't see anything.
@ freeze
== got
@ drop
king: Give me that.
@ hall
king: Delete it.
girl: Frame it.
king: You can see her.
girl: You can see ME.
king: It is a very good picture of the crown.
king: Fine. It's my profile. It's our profile. Don't tell anybody I said our.
@ paid
== kept
@ drop
king: You are the man. I'll give you a cut. Of something.
@ out king right camera
@ hall
girl: You saw me back there.
> I saw wind. -> wind
> You sounded great. -> great
== wind
girl: The wind had a really good high note.
-> more
== great
girl: Say it again. Slower. I'm recording.
-> more
== more
girl: Go back in. Get the shot. Do it for the wind.
@ lost
`
    }
  ];
})();
