import "@testing-library/jest-dom/vitest";

if (typeof HTMLDialogElement !== "undefined") {
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function close(returnValue?: string) {
    if (returnValue !== undefined) {
      this.returnValue = returnValue;
    }
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
}

if (typeof HTMLFormElement !== "undefined") {
  HTMLFormElement.prototype.requestSubmit = function requestSubmit(
    submitter?: HTMLElement | null
  ) {
    if (this.getAttribute("method") === "dialog") {
      const dialog = this.closest("dialog");
      if (dialog) {
        const value =
          submitter instanceof HTMLButtonElement ? submitter.value : undefined;
        dialog.close(value);
        return;
      }
    }
    this.dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true })
    );
  };
}
