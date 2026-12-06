// 音量包络：在 start/end 之间把增益拉到 volume，两端各留 10ms 斜坡避免爆音。
// @why 字段必须显式声明：类在 strict 模式下不允许靠构造函数赋值来隐式建属性。
// @constraint exponentialRampToValueAtTime 不接受 0，所以这里是 volume 而非 0 的端点。
class VolumeEffect {
    audioContext: AudioContext;
    input: GainNode;
    output: GainNode;
    gain: GainNode;
    rampLength: number;

    constructor (audioContext: AudioContext, volume: number, startSeconds: number, endSeconds: number) {
        this.audioContext = audioContext;

        this.input = this.audioContext.createGain();
        this.output = this.audioContext.createGain();

        this.gain = this.audioContext.createGain();

        // Smoothly ramp the gain up before the start time, and down after the end time.
        this.rampLength = 0.01;
        this.gain.gain.setValueAtTime(1.0, Math.max(0, startSeconds - this.rampLength));
        this.gain.gain.exponentialRampToValueAtTime(volume, startSeconds);
        this.gain.gain.setValueAtTime(volume, endSeconds);
        this.gain.gain.exponentialRampToValueAtTime(1.0, endSeconds + this.rampLength);

        this.input.connect(this.gain);
        this.gain.connect(this.output);
    }
}

export default VolumeEffect;
