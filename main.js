//font and controls
const font = new Font("default");
const pad = Pads.get(0);
font.scale = 0.75;
Screen.setParam(Screen.DEPTH_TEST_ENABLE, false);

//import assets
import { pathwaysDict } from "./assets/pathways.js";
import { randomEvents } from "./assets/randomEvents.js";
let introAudio = Sound.Stream("assets/output.ogg");
let intro = new Video("assets/video.m2v");
let bgBlur = new Image("assets/bg_blur.png");
let overlayText = new Image("assets/bg_dim_textbox.png");
let overlayText1 = new Image("assets/bg_dim_textbox_1.png");
let overlayText2 = new Image("assets/bg_dim_textbox_2.png");

// GLOBAL GAME STATE
var currentNode = null;
var gameBegun = false;
var pathwaysTaken = [];
var processBranch = 0;
var metrics = {
    military: 5.0,
    humanities: 5.0,
    economy: 5.0,
};

// MAIN DECISION PROCESSOR
let node, waitInterval;
function processDecision(nodeId, randomEvent = false) {
    //endings
    if (metrics.military >= 10) { beginEnding("ending_death_by_coup"); return; };
    if (metrics.military <= 0) { beginEnding("ending_death_by_invade"); return; };
    if (metrics.humanities >= 10) { beginEnding("ending_death_by_totalitarianism"); return; };

    // LOAD NODE
    if (pathwaysDict[nodeId]) {
        node = pathwaysDict[nodeId];
        currentNode = nodeId;
    } else {
        node = randomEvents[nodeId];
    }

    // START GAME FLAG
    if (nodeId === "overlord_plan") gameBegun = true;
    if (gameBegun && !randomEvent) processBranch++;

    //unknown node failsafe
    if (!node) {
        const keys = Object.keys(randomEvents);
        if (!keys.length) { console.log("Missing node:", nodeId); return; }

        processBranch = 0;
        const randomKey = keys[Math.floor(Math.random() * keys.length)];
        processDecision(randomKey, true);
        return;
    }
    if (node.ending) { beginEnding(nodeId); return; };

    // RANDOM EVENT TRIGGER
    if (!randomEvent && processBranch >= 3) {
        processBranch = 0;

        const keys = Object.keys(randomEvents);
        if (!keys.length) return;
        const randomKey = keys[Math.floor(Math.random() * keys.length)];

        processDecision(randomKey, true);
        return;
    }

    //PROMPT CHOICE
    waitInterval = true;
    function waitLoop() {
        Screen.clear(); //clear previous frame
        pad.update(); //update controller input

        //background
        if (typewriter.done) {
            node.option2 ? overlayText2.draw(0, 0) : overlayText1.draw(0, 0);
        } else {
            overlayText.draw(0, 0);
        };

        //render texts
        font.print(235, 85, `${metrics.economy}               ${metrics.humanities}               ${metrics.military}`);
        mainText(node.text);

        //option 1
        if (typewriter.done) {
            font.print(30, 297, node.option1);
            if (pad.pressed(Pads.CROSS)) {
                waitInterval = false;
                if (!randomEvent) processDecision(node.nextNodeA);
                else processConsequences(nodeId, "A");
            };

            //option 2, if availible
            if (node.option2) {
                font.print(30, 245, node.option2);
                if (pad.pressed(Pads.CIRCLE)) {
                    waitInterval = false;
                    if (!randomEvent) processDecision(node.nextNodeB);
                    else processConsequences(nodeId, "B");
                };
            }
        }

        Screen.flip(); //show render
        if (waitInterval) os.setTimeout(waitLoop, 0);
    }; waitLoop()

    pathwaysTaken.push(nodeId);
}

// RANDOM EVENT CONSEQUENCES
function processConsequences(eventNode, response) {
    const event = randomEvents[eventNode];
    let suffix = response;

    metrics.military += event["military" + suffix];
    metrics.humanities += event["humanities" + suffix];
    metrics.economy += event["economy" + suffix];

    processDecision(currentNode);
}

let typewriter = { text: "", shown: "", idx: 0, done: true, last: 0 };
function mainText(text) {
    if (typewriter.text !== text) {
        typewriter = { text, shown: "", idx: 0, done: false, last: Date.now() };
    }

    if (!typewriter.done && Date.now() - typewriter.last > 20) {
        typewriter.idx++;
        typewriter.shown = typewriter.text.slice(0, typewriter.idx);
        typewriter.last = Date.now();
        if (typewriter.idx >= typewriter.text.length) typewriter.done = true;
    }

    const lines = typewriter.shown.match(/.{1,70}(\s|$)/g) || [typewriter.shown];
    lines.forEach((line, i) => font.print(30, 360 + i * 25, line.trim()));
}

// trigger ending
function beginEnding(nodeId) {
    const node = pathwaysDict[nodeId];
    if (!node) return;

    typewriter = { text: "", shown: "", idx: 0, done: true, last: 0 };
    if (node.sfx) {
        for (const key in node.sfx) {
            //playSFX(node.sfx[key]);
        }
    }

    //loop ending screen
    function endingLoop() {
        Screen.clear(); //clear previous frame
        pad.update(); //update controller input

        //background & text
        bgBlur.draw(0, 0);
        font.print(30, 297, node.text);
        mainText(node.subtext);

        Screen.flip(); //show render
        os.setTimeout(endingLoop, 0);
    }; endingLoop();
}

//intro sequence
function introSeq() {
    pad.update();
    if (intro.currentFrame != 1630 && !pad.pressed(Pads.CROSS)) {
        Screen.clear();
        intro.update();
        intro.draw(0, 0, 640, 448);
        Screen.flip();
        os.setTimeout(introSeq, 0); //next frame
    } else {
        intro.free();
        introAudio.free();
        os.setTimeout(() => { processDecision("welcome"); }, 1000);
    }
};

//play intro
Sound.setVolume(100);
introAudio.play();
intro.play();
introSeq();