export type Microphone = {
  /** Loudness right now, 0..1. */
  level: () => number;
  stop: () => void;
};

/** Listens to the microphone. The sound is only measured: never stored or sent. */
export async function openMicrophone(): Promise<Microphone> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const context = new AudioContext();
  const analyser = context.createAnalyser();
  analyser.fftSize = 1024;
  context.createMediaStreamSource(stream).connect(analyser);
  const wave = new Float32Array(analyser.fftSize);
  return {
    level: () => {
      analyser.getFloatTimeDomainData(wave);
      return loudness(wave);
    },
    stop: () => {
      stream.getTracks().forEach((it) => it.stop());
      void context.close();
    },
  };
}

function loudness(wave: Float32Array) {
  let sum = 0;
  for (const it of wave) sum += it * it;
  // Decibels follow hearing: -55 dB is a quiet room, -12 dB is loud speech.
  const decibels = 20 * Math.log10(Math.sqrt(sum / wave.length) + 1e-6);
  return Math.min(1, Math.max(0, (decibels + 55) / 43));
}
