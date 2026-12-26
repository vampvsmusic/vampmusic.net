// WORDS ONLY. The rooms in the building, and the crew's group chat.
//
//  ROOMS   id: what it's called inside the code, leave it. name and note are what people read. to: the page it opens. more: other doors in the same room
//  CHAT    one block is one day in the group chat. A new one opens every day somebody comes back, then it goes around again
//          ["girl", "words"]        somebody says something
//          ["girl", { song: 1 }]    somebody drops a song and you swipe it LIGHT or VAMP. Which song is picked for you
//          { say: ["one", "two"] }  what you can say back. Always two
//          { job: 1 }               a mission that's open right now, if there is one
//          { gems: 5 }              money, once a day
(function () {
  "use strict";
  window.VAMPAPP = {
    ROOMS: [
      { id: "news", name: "The roof", note: "What's new around here.", to: "news" },
      { id: "feed", name: "Studio A", note: "New songs play in here. Vote on them.", to: "feed", crew: ["dreads", "fang"] },
      { id: "groups", name: "The booth", note: "Group chats and voice rooms.", to: "groups", crew: ["silver", "dino"] },
      { id: "library", name: "Record room", note: "Your likes, your playlists, everything you've played.", to: "library" },
      { id: "championships", name: "The hall", note: "Win cash.", to: "championships", crew: ["king"] },
      { id: "missions", name: "The office", note: "Your job, your pay, and who needs a favor.", to: "missions", crew: ["rex"] },
      { id: "me", name: "Front desk", note: "Your page.", to: "me", crew: ["girl"] },
      { id: "shop", name: "The shop", note: "Coffins, badges, colors.", to: "shop" },
      { id: "studio", name: "Your room", note: "Your own studio. Put stuff in it.", to: "studio", crew: ["spirit"] },
      { id: "people", name: "The lobby", note: "Everybody on VAMP.", to: "explore", more: [["explore", "explore"], ["artists", "artists"], ["producers", "producers"], ["members", "members"], ["influencers", "influencers"], ["sponsors", "sponsors"], ["studios", "studios"], ["staff", "the crew"]] }
    ],
    CHATNAME: "The building",
    CHAT: [
      [["girl", "you up? somebody just dropped and I need a second opinion"], ["girl", { song: 1 }], ["dreads", "that snare is mine. I want it on record"], { say: ["It's a good snare", "You sold it"] }, ["dreads", "...for forty dollars"], ["rex", "Did everybody eat?"], { job: 1 }, ["king", "I have entered the championship. Prepare the crown."], ["rex", "He hasn't. YOU should, though."], { gems: 5 }, ["girl", "okay that's the shift. it's in your pocket. go to bed"]],
      [["dino", "GOOD MORNING"], ["fang", "it's 9 PM"], ["dino", "GOOD MORNING"], ["dino", { song: 1 }], ["dino", "I cried. Which part did YOU cry at?"], { say: ["The hook", "I didn't cry"] }, ["dino", "That's okay! I cried for two!"], ["silver", "there's a hum in here."], ["silver", "it's the king."], ["king", "I was composing."], { job: 1 }, { gems: 5 }],
      [["king", "Who changed the name of this chat."], ["girl", "it was called \"The King And Others\""], ["king", "It was accurate."], ["fang", { song: 1 }], ["fang", "I wrote three words about this one. One of them was \"the\""], { say: ["What were the others?", "That's a hook"] }, ["fang", "you're not ready"], ["spirit", "I think I've been in this chat since before it was made."], { job: 1 }, { gems: 5 }],
      [["rex", "Somebody left the front door open again."], ["spirit", "I don't use the door."], ["rex", "I know, Spirit."], ["dreads", { song: 1 }], ["dreads", "tell me if the drums are late or if I'm early"], { say: ["You're early", "The drums are late"] }, ["dreads", "okay. okay. that's what the last guy said"], ["girl", "there's a line outside. it's one person and he brought a chair"], { job: 1 }, { gems: 5 }],
      [["silver", "listen to this one with the lights off."], ["silver", { song: 1 }], ["king", "Mine are always off. It's the sunglasses."], { say: ["Take them off", "Never take them off"] }, ["king", "I don't take notes. I give them."], ["dino", "Can I be a note?"], ["rex", "You're a whole song, buddy."], { job: 1 }, { gems: 5 }],
      [["fang", "second verse update"], ["fang", "there's no update"], ["girl", { song: 1 }], ["girl", "she did this in one take. ask me how I know"], { say: ["How do you know?", "Were you there?"] }, ["girl", "I held the door shut"], ["spirit", "It was me. I was also holding the door."], ["dreads", "what day is it"], ["rex", "Saturday."], ["dreads", "still?"], { job: 1 }, { gems: 5 }],
      [["dino", "I made us a band name"], ["dino", "it's BAND"], ["fang", "taken"], ["dino", { song: 1 }], { say: ["Is this BAND?", "It's better than BAND"] }, ["dino", "Nobody's better than BAND! We haven't started!"], ["king", "I'll allow one of you to open for me."], ["silver", "...open what."], { job: 1 }, { gems: 5 }]
    ]
  };
})();
