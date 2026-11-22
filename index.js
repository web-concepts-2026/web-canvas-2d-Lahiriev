'use strict'
const canvas = document.querySelector(".my-canvas");
const ctx = canvas.getContext("2d");

ctx.canvas.width = 480;
ctx.canvas.height = 320;

const colorElem = document.querySelector("#color")
const widthElem = document.querySelector("#width")

colorElem.addEventListener("change", (event) => {ctx.strokeStyle = String(event.target.value)})
widthElem.addEventListener("change", (event) => {ctx.lineWidth = event.target.value})

ctx.lineCap = "round"

let lastX = undefined;
let lastY = undefined;

const canvasOffset = canvas.getBoundingClientRect()
const xOffset = canvasOffset.left
const yOffset = canvasOffset.top


function offsetCoords(inX, inY) {
    return {
        x: inX - xOffset,
        y: inY - yOffset
    }
}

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

//canvas.addEventListener("mousemove", stateMachine.next);
window.addEventListener("mousemove", stateMachine.next);
window.addEventListener("mousedown", stateMachine.next);
//canvas.addEventListener("mouseup", stateMachine.next);
window.addEventListener("mouseup", stateMachine.next);

function state(onDraw, onIdle) {
    const STATE = {
        IDLE: "idle",
        DRAW: "draw",
    }

    let currentState = STATE.IDLE;
    
    function handleState(event) {
        const coords = offsetCoords(event.clientX, event.clientY)
        function insideCanvas(func) {
            
        }
        if (event.button === 0) {
            switch(event.type) {
                case "mousemove":
                    if (currentState === STATE.IDLE) {
                        onIdle(coords.x, coords.y);
                    } else if (currentState === STATE.DRAW) {
                        onDraw(coords.x, coords.y);
                    }
                    break;
                case "mouseup":
                    if (currentState === STATE.DRAW) {
                        currentState = STATE.IDLE;
                    }
                    break;
                case "mousedown":
                    if (currentState === STATE.IDLE) {
                        currentState = STATE.DRAW;
                    }
                    break;
            }
        }
    }
    return { next: handleState }
}