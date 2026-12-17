export function flexBinding(element: HTMLElement, kind: "attach" | "detach"): Animation {
  const attaching = kind === "attach";
  const keyframes = attaching
    ? [
        { transform: "translate3d(0, 0, 0)", offset: 0 },
        { transform: "translate3d(0, 0, 0)", offset: 0.42 },
        { transform: "translate3d(-1px, 2.2px, 0)", offset: 0.76 },
        { transform: "translate3d(0, -0.4px, 0)", offset: 0.9 },
        { transform: "translate3d(0, 0, 0)", offset: 1 },
      ]
    : [
        { transform: "translate3d(0, 0, 0)", offset: 0 },
        { transform: "translate3d(2.6px, -1.5px, 0)", offset: 0.22 },
        { transform: "translate3d(-0.6px, 0.5px, 0)", offset: 0.52 },
        { transform: "translate3d(0, 0, 0)", offset: 1 },
      ];
  return element.animate(keyframes, {
    duration: attaching ? 560 : 500,
    easing: "cubic-bezier(0.22, 1, 0.36, 1)",
  });
}
