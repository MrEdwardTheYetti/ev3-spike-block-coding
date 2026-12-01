let workspace;

const platformSelect = document.getElementById("platform");
const codeOutput = document.getElementById("code");

Blockly.Blocks["robot_print"] = {
  init: function () {
    this.appendDummyInput().appendField("print")
      .appendField(new Blockly.FieldTextInput("Hello robot!"), "TEXT");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(20);
  }
};

Blockly.Blocks["wait_seconds"] = {
  init: function () {
    this.appendDummyInput().appendField("wait")
      .appendField(new Blockly.FieldNumber(1, 0), "SECONDS")
      .appendField("seconds");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(120);
  }
};

Blockly.Blocks["motor_run"] = {
  init: function () {
    this.appendDummyInput().appendField("run motor")
      .appendField(new Blockly.FieldTextInput("A"), "PORT")
      .appendField("at")
      .appendField(new Blockly.FieldNumber(500, -1000, 1000), "SPEED");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(230);
  }
};

Blockly.Python["robot_print"] = function (block) {
  return `print(${JSON.stringify(block.getFieldValue("TEXT"))})\n`;
};

Blockly.Python["wait_seconds"] = function (block) {
  const seconds = block.getFieldValue("SECONDS");
  return `time.sleep(${seconds})\n`;
};

Blockly.Python["motor_run"] = function (block) {
  const port = block.getFieldValue("PORT");
  const speed = block.getFieldValue("SPEED");
  return `motor_${port}.run(${speed})\n`;
};

function createToolbox() {
  return {
    kind: "flyoutToolbox",
    contents: [
      { kind: "block", type: "robot_print" },
      { kind: "block", type: "wait_seconds" },
      { kind: "block", type: "motor_run" }
    ]
  };
}

function ev3Code(body) {
  return `from pybricks.hubs import EV3Brick
from pybricks.ev3devices import Motor
from pybricks.parameters import Port
import time

brick = EV3Brick()
motor_A = Motor(Port.A)

${body}`;
}

function spikeCode(body) {
  return `from hub import port
from runtime import Timer
import motor
import time

${body}`;
}

function updateCode() {
  const body = Blockly.Python.workspaceToCode(workspace);
  codeOutput.textContent = platformSelect.value === "ev3"
    ? ev3Code(body)
    : spikeCode(body);
}

workspace = Blockly.inject("workspace", {
  toolbox: createToolbox(),
  trashcan: true,
  scrollbars: true,
  zoom: { controls: true, wheel: true }
});

workspace.addChangeListener(updateCode);
platformSelect.addEventListener("change", updateCode);

document.getElementById("download").addEventListener("click", () => {
  const blob = new Blob([codeOutput.textContent], { type: "text/x-python" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${platformSelect.value}-program.py`;
  link.click();
  URL.revokeObjectURL(url);
});

updateCode();
