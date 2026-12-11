"use strict";

const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");
const setup = document.querySelector("#setup");
const answer = document.querySelector("#answer");
const ending = document.querySelector("#ending");
const play = document.querySelector("#play");
const seek = document.querySelector("#seek");
const exportButton = document.querySelector("#export");
const status = document.querySelector("#status");
if (location.protocol === "file:") {
  document.querySelector("#source").href = "https://reels.iftodo.ai/night-shift/night-shift-source-v3.zip?v=2";
}
const duration = 8;
const frameRate = 12;
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
let elapsed = 0;
let running = !reducedMotion;
let lastFrame;
let exporting = false;

function cut(color, points) {
  ctx.fillStyle = color;
  ctx.beginPath();
  points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
  ctx.fill();
}

function disk(x, y, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function ease(value, start, end) {
  const x = Math.max(0, Math.min(1, (value - start) / (end - start)));
  return x * x * (3 - 2 * x);
}

const paper = document.createElement("canvas");
paper.width = canvas.width;
paper.height = canvas.height;
const grain = paper.getContext("2d");
let seed = 41;
function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}

for (let i = 0; i < 21500; i += 1) {
  grain.fillStyle = i % 2 ? "#fcf4d31c" : "#010c1852";
  grain.fillRect(random() * 540, random() * 960, 1 + random() * 3, 1);
}

const stars = Array.from({ length: 28 }, () => [30 + random() * 480, 35 + random() * 520, random() * 2.5]);

function caption(text, y, color) {
  ctx.font = "bold 33px Archivo, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const lines = [""];
  for (const char of text) {
    const index = lines.length - 1;
    const candidate = lines[index] + char;
    if (ctx.measureText(candidate).width > 424) {
      const breakAt = lines[index].lastIndexOf(" ");
      if (breakAt >= 0) {
        const previous = lines[index];
        lines[index] = previous.slice(0, breakAt);
        lines.push((previous.slice(breakAt + 1) + char).trimStart());
      } else {
        lines.push(char.trimStart());
      }
    } else {
      lines[index] = candidate;
    }
  }
  ctx.fillStyle = "#0e1926";
  ctx.fillRect(32, y - 10, 476, lines.length * 38 + 22);
  ctx.fillStyle = color;
  lines.forEach((line, i) => ctx.fillText(line, 270, y + 20 + i * 38));
}

function currentCut() {
  return { setupLine: setup.value, answerLine: answer.value, moonAction: ending.value };
}

function draw(time, { setupLine, answerLine, moonAction } = currentCut()) {
  const t = Math.floor(time * frameRate + 0.000001) / frameRate;
  ctx.fillStyle = "#18283f";
  ctx.fillRect(0, 0, 540, 960);
  stars.forEach(([x, y, r]) => disk(x, y, r, "#d5d6b7"));
  const moonDrop = moonAction === "set" ? 615 * ease(t, 4.05, 6.85) : 0;
  disk(389, 233 + moonDrop, 81, "#102134");
  disk(382, 225 + moonDrop, 77, "#ffe4a0");
  disk(359, 207 + moonDrop, 11, "#dec388");
  disk(400, 247 + moonDrop, 17, "#e4ca8b");
  disk(419, 188 + moonDrop, 8, "#dec388");
  const cover = moonAction === "cloud" ? ease(t, 4.05, 5.1) : 0;
  const x = 563 - 190 * cover;
  cut("#22354a", [[x-102,244],[x-75,197],[x-46,190],[x-12,156],[x+36,161],[x+66,191],[x+104,200],[x+121,246],[x+92,290],[x-83,297]]);

  const high = ease(t, .7, 2.05) * (1 - ease(t, 5.25, 6.5));
  cut("#42626e", [[155,479],[540,463-324*high],[540,656-264*high]]);
  cut("#6e7c77", [[155,479],[540,505-302*high],[540,602-274*high]]);
  cut("#27465b", [[0,728],[146,713],[368,737],[540,723],[540,960],[0,960]]);
  cut("#315468", [[0,799],[259,778],[540,794],[540,818],[280,809],[0,827]]);
  cut("#3b6474", [[0,883],[129,868],[313,879],[540,859],[540,893],[154,901],[0,916]]);
  cut("#111d2a", [[0,810],[102,748],[180,728],[243,757],[307,814],[246,845],[0,859]]);
  cut("#d8c8a9", [[105,777],[131,507],[191,506],[221,775]]);
  cut("#af473c", [[117,649],[207,632],[214,703],[109,724]]);
  cut("#efe2b9", [[127,446],[198,446],[200,510],[125,514]]);
  cut("#28313a", [[111,450],[162,403],[213,443],[202,454],[123,456]]);
  cut("#ffcf72", [[139,457],[187,455],[190,497],[137,500]]);
  cut("#5a4942", [[162,456],[168,456],[168,498],[162,500]]);
  cut("#111d2a", [[154,776],[155,735],[177,734],[179,777]]);
  ctx.drawImage(paper, 0, 0);
  if (t >= .75 && t < 3.75) caption(setupLine, 86, "#fff0cf");
  if (t >= 4.25 && t < 7.7) caption(answerLine, 86, "#ffcb68");
  if (t >= 7.7) {
    ctx.fillStyle = "#fff0cf";
    ctx.font = "bold 19px Archivo, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("made by SLIME", 270, 919);
  }
}

function tick(now) {
  if (running && lastFrame !== undefined) {
    elapsed = Math.min(duration, elapsed + (now - lastFrame) / 1000);
    if (elapsed === duration) running = false;
  }
  lastFrame = now;
  play.textContent = running ? "Pause" : elapsed === duration ? "Replay" : "Play";
  seek.value = elapsed;
  if (!exporting) draw(elapsed);
  requestAnimationFrame(tick);
}

function showLine(time) {
  running = false;
  elapsed = time;
}

function describeEnding() {
  const descriptions = {
    cloud: "The moon slides a paper cloud across its face.",
    stay: "The moon stays visible in the sky.",
    set: "The moon sinks behind the sea.",
  };
  canvas.setAttribute("aria-label", `A paper lighthouse swings its beam up to ask the moon to cover its shift. ${descriptions[ending.value]}`);
}

describeEnding();
window.addEventListener("hashchange", () => {
  describeEnding();
  elapsed = 0;
  running = !reducedMotion && !exporting;
});
setup.addEventListener("input", () => showLine(2.2));
answer.addEventListener("input", () => showLine(5.2));
ending.addEventListener("change", () => {
  describeEnding();
  showLine(6.7);
});
seek.addEventListener("input", () => showLine(Number(seek.value)));
play.addEventListener("click", () => {
  if (elapsed >= duration) elapsed = 0;
  running = !running;
});

function saveVideo(buffer, mimeType, extension) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([buffer], { type: mimeType }));
  link.download = `night-shift.${extension}`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}

exportButton.addEventListener("click", async () => {
  if (exporting) return;
  if (!window.VideoEncoder) {
    status.textContent = "Open this scene in a browser with video encoding, such as a current Chrome or Edge.";
    return;
  }
  const controls = [setup, answer, ending, play, seek, exportButton];
  const cut = currentCut();
  exporting = true;
  running = false;
  status.textContent = "Rendering eight seconds…";
  controls.forEach(control => { control.disabled = true; });
  let output;
  try {
    await document.fonts.ready;
    const { BufferTarget, CanvasSource, Mp4OutputFormat, Output, WebMOutputFormat, canEncodeVideo } = Mediabunny;
    const options = { width: canvas.width, height: canvas.height, bitrate: 2500000 };
    const useMp4 = await canEncodeVideo("avc", options);
    const target = new BufferTarget();
    output = new Output({ format: useMp4 ? new Mp4OutputFormat() : new WebMOutputFormat(), target });
    const video = new CanvasSource(canvas, { codec: useMp4 ? "avc" : "vp8", bitrate: options.bitrate });
    output.addVideoTrack(video, { frameRate });
    await output.start();
    for (let frame = 0; frame < duration * frameRate; frame += 1) {
      draw(frame / frameRate, cut);
      await video.add(frame / frameRate, 1 / frameRate);
    }
    await output.finalize();
    saveVideo(target.buffer, useMp4 ? "video/mp4" : "video/webm", useMp4 ? "mp4" : "webm");
    status.textContent = "Your video is ready.";
  } catch (error) {
    if (output && output.state !== "finalized") await output.cancel().catch(() => {});
    console.error(error);
    status.textContent = "Video export failed. Try opening the scene in a current Chrome or Edge.";
  } finally {
    controls.forEach(control => { control.disabled = false; });
    exporting = false;
  }
});

requestAnimationFrame(tick);
