// 静音包络：在 start/end 之间把增益拉到 0。
// @why 斜坡只有 1ms 且用 linearRamp：静音要“干脆”，linear 能保证端点上真的到 0
// （exponential 永远逼近但不等于 0，会留下可听见的残响）。
class MuteEffect {
    audioContext: AudioContext;
    input: GainNode;
    output: GainNode;
    gain: GainNode;
    rampLength: number;

    constructor (audioContext: AudioContext, startSeconds: number, endSeconds: number) {
        this.audioContext = audioContext;

        this.input = this.audioContext.createGain();
        this.output = this.audioContext.createGain();

        this.gain = this.audioContext.createGain();

        // Smoothly ramp the gain down before the start time, and up after the end time.
        this.rampLength = 0.001;
        this.gain.gain.setValueAtTime(1.0, Math.max(0, startSeconds - this.rampLength));
        this.gain.gain.linearRampToValueAtTime(0, startSeconds);
        this.gain.gain.setValueAtTime(0, endSeconds);
        this.gain.gain.linearRampToValueAtTime(1.0, endSeconds + this.rampLength);

        this.input.connect(this.gain);
        this.gain.connect(this.output);
    }
}

export default MuteEffect;
