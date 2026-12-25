// Change the words here. Use plain text for every title, caption and message.
const birthday = {
  name: "",
  sender: "Abubakar",
  notes: [
    {title: "The birthday rule", text: "Cake for breakfast counts as a balanced meal today."},
    {title: "A little wish", text: "May your best plans work out and your group chats stay funny."},
    {title: "One more thing", text: "You make ordinary days a lot more fun. Happy birthday!"}
  ],
  // Optional example: {title: "Birthday mix", src: "personal/mix.mp3"}
  date: "", age: null, voice: "", hiddenPhoto: "",
  // Cover may be a local photo path. A photo from the gallery is used otherwise.
  tracks: [
    {title:"Sugar Rush",src:"music/sugar-rush.mp3",message:"Because every birthday deserves a soundtrack.",cover:"",hue:0},
    {title:"Cherry Soda",src:"music/cherry-soda.mp3",message:"Main character energy activated.",cover:"",hue:38},
    {title:"Pocket Stars",src:"music/pocket-stars.mp3",message:"For the part where you win everything.",cover:"",hue:287},
    {title:"Peach Skies",src:"music/peach-skies.mp3",message:"Something to make your day a little better.",cover:"",hue:194},
    {title:"Afterglow",src:"music/afterglow.mp3",message:"Here’s to another year of excellent nonsense.",cover:"",hue:325}
  ],
  effectsFile:"music/foley.mp3",
  features:{booth:true,wrapped:true,wheel:true,letters:true,mic:true,cut:true,secrets:true,effects:true},
  maxRedemptions:1,
  prizes:[
    {id:"star",name:"Yellow star",reward:"One ice cream on me",color:"#ffed88",win:"Star catch!"},
    {id:"bunny",name:"Pink bunny",reward:"Your favourite chocolate on me",color:"#ffb8d8",win:"Hop, skip, chocolate!"},
    {id:"teddy",name:"Purple teddy",reward:"One pizza treat on me",color:"#dcbdff",win:"Pizza party unlocked!"},
    {id:"cup",name:"Coffee cup",reward:"One cold coffee on me",color:"#a3efd8",win:"A very cool catch!"},
    {id:"box",name:"Mystery box",reward:"A surprise treat of your choice",color:"#ffd286",win:"You found the golden box!"}
  ],
  stats:[["Cuteness","100%"],["Overthinking","999%"],["Drama","Unlimited"],["Main Character Energy","1000%"],["Professional Yapping","Legendary"],["Spreading Smiles","Off the Charts"],["Being a Good Friend","Priceless"]],
  badge:"FRIENDSHIP LEVEL: LEGENDARY",
  // Physical wheel prizes share the same allowance as claw prizes.
  wheel:[
    {label:"Extra slice",title:"Extra slice of cake",treat:true},
    {label:"Chocolate",title:"One chocolate",treat:true},
    {label:"Queen",title:"Birthday queen for the day",note:"You get the crown and full control of the playlist."},
    {label:"Kind words",title:"Mystery compliment",note:"You make it easy for people to be themselves. That’s a rare thing."},
    {label:"Free favour",title:"One free favour",treat:true},
    {label:"A secret",title:"Secret birthday message",note:"I was going to keep this short. Then I built an entire arcade."},
    {label:"Bonus play",title:"Bonus arcade attempt",note:"Your next grab is a guaranteed win.",bonus:true},
    {label:"Surprise",title:"Surprise gift",treat:true}
  ],
  letters:[
    ["you’re sad","You don’t have to be the funny one today. I can do the talking, or we can just sit quietly. Either way, I’m here."],
    ["you’re stressed","Put your shoulders down. Have a sip of water. Pick one tiny thing to do next. The rest can wait its turn."],
    ["you’re bored","Your mission is to invent the worst possible pizza topping. Send me your answer. I’m already regretting this."],
    ["you need motivation","Think of something you can do now that once felt impossible. You got there a bit at a time. Start with five minutes today."],
    ["it’s a bad day","One rough day doesn’t get to write the whole story. If you need a friend to complain to, I volunteer."],
    ["you need a laugh","I tried to write you a joke about a broken pencil. There was no point. Yes, you’re allowed to groan."],
    ["it’s your next birthday","A whole year later and you still have this! I hope something you wished for came true. Happy birthday all over again."]
  ],
  secrets:{star:"Five taps! You’re officially a certified birthday legend.",tape:"Yes, I put a secret button on a cherry. Very productive day.",mystery:"You found every hidden star! Thanks for noticing the little things. I hope today has been full of them.",cut:"The first slice is yours. The second one is also yours. Birthday rules."},
  finalMessage:`I could have just sent you a normal birthday message, but where's the fun in that?

So here's a little something I made especially for you.

I hope this year brings you happiness, unexpected adventures, good health, amazing opportunities and countless reasons to smile.

Keep being your funny, sweet and wonderfully unique self.

I'm genuinely glad we're friends.

Happy Birthday!`,
  // Optional example: {src: "personal/pic.jpg", caption: "Birthday legend", focus: "50% 35%"}
  photos: [],
  captions: ["Birthday legend", "Good vibes only", "The birthday wave"],
  wish: "Happy birthday! I’m glad we’re friends."
};
