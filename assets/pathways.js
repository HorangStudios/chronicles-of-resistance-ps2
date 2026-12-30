export var pathwaysDict = {
    speech: {
        text: "We should write a speech for New Year.",
        option1: "Okay",
        nextNodeA: "welcome"
    },
    welcome: {
        text: "               ... Hi!",
        option1: "Who's this?",
        nextNodeA: "welcome2"
    },
    welcome2: {
        text: "Oh don't mind me. I'm just the voice in your head. You'll be hearing about me through the entire game!",
        option1: "Oh that's cool",
        nextNodeA: "welcome3"
    },
    welcome3: {
        text: "Anyways, I've got some things to say. Currently you are the vice secretary of the Greater Valorian Region, it is a colony of the Portian Overlords, a powerful position, but a checked one.",
        option1: "Uh huh",
        nextNodeA: "welcome4"
    },
    welcome4: {
        text: "Your job is to manage decisions as well as those three metrics you probably notice.",
        option1: "Okay, I understand",
        nextNodeA: "welcome5"
    },
    welcome5: {
        text: "Perfect! Your decisions influence events and endings.",
        option1: "Uh huh",
        nextNodeA: "welcome6"
    },
    welcome6: {
        text: "Guess the tutorial is done now.",
        option1: "Uh.. what?",
        nextNodeA: "welcome4",

        option2: "I'm ready!",
        nextNodeB: "overlord_plan"
    },
    overlord_plan: {
        text: "The Office of Internal Administration issued new directives. Valoria may be fully integrated.",

        option1: "Valoria would disappear from the map!",
        nextNodeA: "missing_munitions"
    },
    missing_munitions: {
        text: "Reports coming in. Missing munitions from an arms factory.",

        option1: "Storm is brewing. I want to talk with the revolutionaries.",
        nextNodeA: "revolution1"
    },
    revolution1: {
        text: "Are we sure?",

        option1: "Yes, get me with the revolutionaries.",
        details: "Contact revolutionary elements",

        nextNodeA: "revolution2"
    },
    revolution2: {
        text: "They'll let us in.",

        option1: "That's good.",
        nextNodeA: "ultimatum"
    },
    ultimatum: {
        text: "The Portian Overlords ordered a direct military occupation.",

        option1: "Damn it!",
        nextNodeA: "response1"
    },
    response1: {
        text: "We need a response now. What do we do?!",

        option1: "Covert response.",
        nextNodeA: "response_covert",

        option2: "Overt response.",
        nextNodeB: "response_overt"
    },
    response_covert: {
        text: "Godspeed. How will we do that?",

        option1: "Let them in peacefully.",
        nextNodeA: "response-covert",

        option2: "Send saboteurs behind enemy lines!",
        nextNodeB: "response-overt"
    },
    response_overt: {
        text: "Understood. How should we proceed?",

        option1: "Shut down the media.",
        nextNodeA: "disinformation",

        option2: "Mobilize the militia.",
        nextNodeB: "militia"
    },
    militia: {
        text: "Mobilization is successful. Looks like we're winning.",

        option1: "It's time.",
        nextNodeA: "ending_good"
    },
    disinformation: {
        text: "The disinformation campaign caused unrest everywhere.",

        option1: "Oh shoot",
        nextNodeA: "ending_anarchy"
    },
    ending_anarchy: {
        text: "State of Anarchy",
        subtext: "Chaos from military struggle and disinformation destroyed the nation.",
        length: 10,
        sfx: {
            1: "assets/sfx/helicopter-sound.mp3",
            2: "assets/sfx/gunfire.mp3"
        },

        ending: true
    },
    ending_good: {
        text: "The New Republic",
        subtext: "After years of struggle, Valoria finally stands independent.",
        length: 10,
        sfx: {
            1: "assets/sfx/capitulate.mp3"
        },

        ending: true
    },
    ending_death_by_coup: {
        text: "Betrayal From Within",
        subtext: "The military seized the capital. Civilian government collapsed.",
        length: 10,
        sfx: {
            1: "assets/sfx/helicopter-sound.mp3",
            2: "assets/sfx/gunfire.mp3"
        },

        ending: true
    },
    ending_death_by_invade: {
        text: "Capitulation",
        subtext: "Foreign invasion reached the capital within hours.",
        length: 10,
        sfx: {
            1: "assets/sfx/capitulate.mp3"
        },

        ending: true
    },
    ending_death_by_totalitarianism: {
        text: "Totalitarian Control",
        subtext: "Dissent disappeared. Freedom disappeared.",
        length: 10,
        sfx: {
            1: "assets/sfx/trumpet.mp3"
        },

        ending: true
    }
};

export function setPathway(newValue) {
  pathwaysDict = newValue;
}