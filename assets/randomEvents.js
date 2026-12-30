export var randomEvents = {
    volcanic_eruption: {
        text: "A volcanic eruption occurred! What should we do?",

        option1: "Relocate the population!",
        militaryA: -1.5,
        humanitiesA: 1,
        economyA: -0.5,

        option2: "Save military assets!",
        militaryB: 1.5,
        humanitiesB: -1.5,
        economyB: -0.5
    },
    economic_surplus: {
        text: "Gold reserves discovered! What should we do?",

        option1: "Fund the military.",
        militaryA: 1.5,
        humanitiesA: -1.5,
        economyA: 0.5,

        option2: "Fund the people.",
        militaryB: -1.5,
        humanitiesB: 1,
        economyB: 0.5
    },
    generals_demand: {
        text: "Military leadership demands more autonomy.",

        option1: "Approve it.",
        militaryA: 1.5,
        humanitiesA: -1,
        economyA: -1.5,

        option2: "Reject it.",
        militaryB: -1.5,
        humanitiesB: 1,
        economyB: 0
    }
};

export function setRandomEvents(newValue) {
  randomEvents = newValue;
}