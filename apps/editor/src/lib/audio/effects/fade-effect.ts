// 淡入/淡出包络。
// @constraint 末尾那行 setValueAtTime(1, endSeconds) 会把增益弹回 1；上游行为如此，
// 改掉会让 fadeOut 之后的音频突然复声，不要在“清理”时顺手删。
class FadeEffect {
    audioContext: AudioContext;
    input: GainNode;
    output: GainNode;
    gain: GainNode;

    constructor (audioContext: AudioContext, fadeIn: boolean, startSeconds: number, endSeconds: number) {
        this.audioContext = audioContext;

        this.input = this.audioContext.createGain();
        this.output = this.audioContext.createGain();

        this.gain = this.audioContext.createGain();

        this.gain.gain.setValueAtTime(1, 0);

        if (fadeIn) {
            this.gain.gain.setValueAtTime(0, startSeconds);
            this.gain.gain.linearRampToValueAtTime(1, endSeconds);
        } else {
            this.gain.gain.setValueAtTime(1, startSeconds);
            this.gain.gain.linearRampToValueAtTime(0, endSeconds);
        }

        this.gain.gain.setValueAtTime(1, endSeconds);

        this.input.connect(this.gain);
        this.gain.connect(this.output);
    }
}

export default FadeEffect;
