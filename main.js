//font and controls
const font = new Font("assets/lost_castedral.otf");
const pad = Pads.get(0);
font.scale = 0.75;
Screen.setParam(Screen.DEPTH_TEST_ENABLE, false);

//main campaign
import { pathwaysDict, setPathway } from "./assets/pathways.js";
import { randomEvents, setRandomEvents } from "./assets/randomEvents.js";
let setLocation = "Greater Valorian Region";
let setYear = "1987";

//ui sfx
let begin = Sound.Sfx("assets/begin.ogg");
let select = Sound.Sfx("assets/select.ogg");
Sound.setVolume(100);

//intro
let introAudio = Sound.Stream("assets/output.ogg");
let intro = new Video("assets/video.m2v");

//import backgrounds
let bgSplash = new Image("assets/bg_splash.png");
let bgBlur = new Image("assets/bg_blur.png");
let bgInfo = new Image("assets/bg_info.png");
let bgTitle = new Image("assets/bg_title.png");
let overlayText = new Image("assets/bg_dim_textbox.png");
let overlayText1 = new Image("assets/bg_dim_textbox_1.png");
let overlayText2 = new Image("assets/bg_dim_textbox_2.png");

//optimize backgrounds
bgSplash.optimize();
bgBlur.optimize();
bgInfo.optimize();
bgTitle.optimize();
overlayText.optimize();
overlayText1.optimize();
overlayText2.optimize();

//------------------------------------------------------------------------------------------------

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

function playSFX(file) {
    return;
}

//------------------------------------------------------------------------------------------------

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
        font.print(235, 85, `${metrics.economy}          ${metrics.humanities}           ${metrics.military}`);
        mainText(node.text);

        //option 1
        if (typewriter.done) {
            font.print(30, 297, node.option1);
            if (pad.pressed(Pads.CROSS)) {
                waitInterval = false;
                typewriter.done = false;
                if (!randomEvent) processDecision(node.nextNodeA);
                else processConsequences(nodeId, "A");
            };

            //option 2, if availible
            if (node.option2) {
                font.print(30, 245, node.option2);
                if (pad.pressed(Pads.CIRCLE)) {
                    waitInterval = false;
                    typewriter.done = false;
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

    if (!typewriter.done && Date.now() - typewriter.last > 50) {
        typewriter.idx++;
        typewriter.shown = typewriter.text.slice(0, typewriter.idx);
        typewriter.last = Date.now();
        if (typewriter.idx >= typewriter.text.length) typewriter.done = true;
    }

    const lines = typewriter.shown.match(/.{1,70}(\s|$)/g) || [typewriter.shown];
    lines.forEach((line, i) => font.print(30, 360 + i * 22, line.trim()));
}

// trigger ending
function beginEnding(nodeId) {
    const node = pathwaysDict[nodeId];
    if (!node) return;

    typewriter = { text: "", shown: "", idx: 0, done: true, last: 0 };
    if (node.sfx) {
        for (const key in node.sfx) playSFX(node.sfx[key]);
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

//------------------------------------------------------------------------------------------------

//online selector
let onlineSel = 0;
function onlineMenu(data) {
    pad.update();
    larpLoad(true, `(${onlineSel + 1}/${data.length}) ` + data[onlineSel].name, data[onlineSel].desc);
    if (pad.pressed(Pads.UP) && onlineSel > 0) onlineSel--;
    if (pad.pressed(Pads.DOWN) && onlineSel < data.length - 1) onlineSel++;
    if (pad.pressed(Pads.CROSS)) {
        downloadOnline(data[onlineSel].id)
        return;
    };

    os.setTimeout(() => onlineMenu(data), 0);
}

//fetch online content
function loadOnline() {
    larpLoad(true, "Please wait...", "Initializing internet connection");
    IOP.loadModule("SMAP");
    Network.init();

    larpLoad(true, "Please wait...", "Downloading online content");
    let r = new Request();
    r.asyncGet("https://horangstudios.github.io/corcdn/");

    while (!r.ready(2)) System.sleep(1);
    onlineMenu(std.parseExtJSON(r.getAsyncData()));
}

//download and start online game
function downloadOnline(id) {
    larpLoad(true, "Please wait...", "Downloading online content");
    let r = new Request();
    r.asyncGet(`https://horangstudios.github.io/corcdn/content/${id}.json`);

    while (!r.ready(2)) System.sleep(1);
    let getContent = std.parseExtJSON(r.getAsyncData());

    setLocation = getContent.setLocation;
    setYear = getContent.setYear;
    setPathway(getContent.pathways);
    setRandomEvents(getContent.randomEvents);
    startSeq();
}

//------------------------------------------------------------------------------------------------

//title screen
let titleSelection = 0;
function titleScreen() {
    Screen.clear();
    pad.update(); //update controller input

    //title image
    bgTitle.draw(0, 0, 640, 448);
    font.color = Color.new(255, 255, 255, (titleSelection == 0) ? 128 : 32);
    font.print(300, 235, "PLAY");
    font.color = Color.new(255, 255, 255, (titleSelection == 1) ? 128 : 32);
    font.print(240, 260, "ONLINE CONTENT");
    font.color = Color.new(255, 255, 255, 128);

    if (pad.pressed(Pads.UP)) { titleSelection = 0 };
    if (pad.pressed(Pads.DOWN)) { titleSelection = 1 };
    if (pad.pressed(Pads.CROSS)) { (titleSelection == 0) ? startSeq() : loadOnline(); return; };

    Screen.flip();
    os.setTimeout(titleScreen, 0);
}

//game start sequence
function startSeq() {
    Screen.clear();
    Screen.flip();
    os.setTimeout(() => larpLoad(false, setYear, ""), 1000);
    os.setTimeout(() => larpLoad(false, setYear, setLocation), 1500);
    os.setTimeout(() => processDecision("welcome"), 4000);
}

//memory card loading screen
function larpLoad(isBg, t1, t2) {
    Screen.clear();
    if (isBg) bgInfo.draw(0, 0, 640, 448);
    font.print(30, 220, t1);
    font.print(30, 240, t2);
    Screen.flip();
}

//intro sequence
let splash = 0;
function introSeq() {
    pad.update();
    if (splash <= 300) {
        //studio splash screen
        Screen.clear();
        bgSplash.draw(0, 0);
        Screen.flip();

        splash++;
        if (pad.pressed(Pads.CROSS)) { splash = 301 };
        if (splash == 300) { introAudio.play(); intro.play(); }
        os.setTimeout(introSeq, 0);
    } else if ((intro && introAudio) && intro.currentFrame < 1630 && intro.playing) {
        //intro video
        Screen.clear();
        intro.update();
        intro.draw(0, 0, 640, 448);
        Screen.flip();

        if (pad.pressed(Pads.CROSS)) { intro.stop(); introAudio.pause(); };
        os.setTimeout(introSeq, 0); //next frame
    } else {
        //start game
        if (intro) intro.free();
        if (introAudio) introAudio.free();

        //clear screen
        larpLoad(true, "Please do not remove the Memory Card (8MB) (for PlayStation®2)", "while data is being loaded or saved. NOW LOADING...");
        os.setTimeout(titleScreen, 5000);
    }
}; introSeq();