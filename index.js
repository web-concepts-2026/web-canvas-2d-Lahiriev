'use strict'
const canvas = document.querySelector(".my-canvas");
const ctx = canvas.getContext("2d");

ctx.canvas.width = 480;
ctx.canvas.height = 320;

const colorElem = document.querySelector("#color")
const widthElem = document.querySelector("#width")

ctx.strokeStyle = colorElem.value
ctx.lineWidth = widthElem.value
const canvasStates = new Array();

colorElem.addEventListener("change", (event) => {ctx.strokeStyle = event.target.value})
widthElem.addEventListener("change", (event) => {ctx.lineWidth = event.target.value})

ctx.lineCap = "round"

let lastX = undefined;
let lastY = undefined;

function onDraw(x, y) {
    ctx.beginPath();
    ctx.moveTo(lastX, lastY);
    ctx.lineTo(x, y);
    ctx.stroke()

    lastX = x;
    lastY = y;
}

function onIdle(x, y) {
    lastX = x;
    lastY = y;
}

const stateMachine = state(onDraw, onIdle)

window.addEventListener("mousemove", stateMachine.next);
canvas.addEventListener("mousedown", stateMachine.next);
window.addEventListener("mouseup", stateMachine.next);

function state(onDraw, onIdle) {
    const STATE = {
        IDLE: "idle",
        DRAW: "draw",
    }

    let currentState = STATE.IDLE;

    function handleState(event) {
        if (event.button === 0) {
            switch(event.type) {
                case "mousemove":
                    if (currentState === STATE.IDLE) {
                        onIdle(event.offsetX, event.offsetY);
                    } else if (currentState === STATE.DRAW) {
                        if (event.target.className === "my-canvas") {
                            onDraw(event.offsetX, event.offsetY);
                        }
                    }
                    break;
                case "mouseup":
                    if (currentState === STATE.DRAW) {
                        currentState = STATE.IDLE;
                    }
                    break;
                case "mousedown":
                    if (currentState === STATE.IDLE) {
                        captureCanvas();
                        console.log(canvasStates[canvasStates.length - 1])
                        currentState = STATE.DRAW;
                    }
                    break;
            }
        }
    }
    return { next: handleState }
}

const clearButton = document.querySelector("#clear")
clearButton.addEventListener("click", () => ctx.clearRect(0, 0, canvas.width, canvas.height))

function captureCanvas() {
    canvasStates.push(ctx.getImageData(0,0,canvas.width,canvas.height))
}

const undoButton = document.querySelector("#undo")
undoButton.addEventListener("click", () => {
    if (canvasStates.length) {
        const state = canvasStates.pop()
        ctx.putImageData(state,0,0)
    }
})