/** A small network trained to answer "is exactly one switch on?" (XOR). The last weight of each neuron is its bias. */
export const WEIGHTS: number[][][] = [
  [[-1.3, 2.1, 0], [1.8, -1.6, 0.6], [-1.1, 0.7, 1], [1.2, 0, -0.7], [-0.1, -0.1, -1.3]],
  [[2.3, -1.9, 1.8, -1, -0.6, 1.1], [1.1, 0.4, -0.2, 1.1, 0.3, -1.4], [-0.5, -0.4, 0, 0, -1.2, 0.6], [2.1, -2.4, -0.2, -0.7, 1, -0.8], [1.7, -1.6, -0.2, -0.5, 0.2, -1.1]],
  [[-7, -3, 2.5, 4.8, 2.5, 2.1]],
];

/** Activations of every layer, the input first. Hidden layers use tanh, the output a sigmoid. */
export function forward(input: number[]): number[][] {
  const layers = [input];
  WEIGHTS.forEach((neurons, depth) => {
    const previous = layers[depth];
    layers.push(
      neurons.map((weights) => {
        const sum = weights.reduce((total, weight, i) => total + weight * (i < previous.length ? previous[i] : 1), 0);
        return depth === WEIGHTS.length - 1 ? 1 / (1 + Math.exp(-sum)) : Math.tanh(sum);
      }),
    );
  });
  return layers;
}
