export function mountNeuralCloud(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  onGather: () => void,
  onError: (error: Error) => void,
): { dispose(): void; replay(): void };
