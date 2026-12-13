/** Keyboard input — only active while the canvas has focus (spec §6). */

export type KeyInput = {
  left: boolean;
  right: boolean;
  jumpHeld: boolean;
  jumpQueued: boolean; // edge press, consumed by the loop
};

export function createKeyInput(): KeyInput {
  return { left: false, right: false, jumpHeld: false, jumpQueued: false };
}

export function attachKeyboard(el: HTMLElement, input: KeyInput, onEnter: () => void) {
  const keyOr = (e: KeyboardEvent) => {
    const k = e.key;
    if (k === "ArrowLeft" || k === "a" || k === "A") input.left = true;
    else if (k === "ArrowRight" || k === "d" || k === "D") input.right = true;
    else if (k === " ") {
      if (!input.jumpHeld) input.jumpQueued = true;
      input.jumpHeld = true;
    } else if (k === "ArrowUp" || k === "w" || k === "W") {
      if (!input.jumpHeld) input.jumpQueued = true;
      input.jumpHeld = true;
    } else return;
    e.preventDefault();
  };
  const keyUp = (e: KeyboardEvent) => {
    const k = e.key;
    if (k === "ArrowLeft" || k === "a" || k === "A") input.left = false;
    else if (k === "ArrowRight" || k === "d" || k === "D") input.right = false;
    else if (k === " " || k === "ArrowUp" || k === "w" || k === "W") input.jumpHeld = false;
    else if (k === "Escape") el.blur();
  };
  const keyDownEnter = (e: KeyboardEvent) => {
    if (e.key === "e" || e.key === "E" || e.key === "Enter") {
      onEnter();
      e.preventDefault();
    }
  };
  const reset = () => {
    input.left = input.right = input.jumpHeld = input.jumpQueued = false;
  };
  el.addEventListener("keydown", keyOr);
  el.addEventListener("keydown", keyDownEnter);
  el.addEventListener("keyup", keyUp);
  el.addEventListener("blur", reset);
  return () => {
    el.removeEventListener("keydown", keyOr);
    el.removeEventListener("keydown", keyDownEnter);
    el.removeEventListener("keyup", keyUp);
    el.removeEventListener("blur", reset);
  };
}
