#!/usr/bin/env python3
"""
BLEACH: SOUL SURVIVORS v2.8.0 — Procedural DSP Ultimate SFX & 14-Hero Bankai BGM Generator
Creates 15 bespoke ultimate SFX OGGs and 14 distinct hero Bankai BGM OGGs (44.1kHz stereo)
with unique SHA-256 hashes, zero copyrighted audio, CC0/MIT project license.
"""
import os, subprocess, tempfile, wave, struct
import numpy as np

SR = 44100
SFX_DIR = "public/assets/audio/sfx"
BGM_DIR = "public/assets/audio/bgm"
os.makedirs(SFX_DIR, exist_ok=True)
os.makedirs(BGM_DIR, exist_ok=True)

def save_ogg(stereo_f32, out_path, q="4"):
    stereo = np.clip(stereo_f32, -0.96, 0.96)
    pcm = (stereo * 32767.0).astype(np.int16)
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tf:
        wav_path = tf.name
    try:
        with wave.open(wav_path, "wb") as wf:
            wf.setnchannels(2)
            wf.setsampwidth(2)
            wf.setframerate(SR)
            wf.writeframes(pcm.tobytes())
        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-i", wav_path, "-c:a", "libvorbis", "-q:a", q, out_path],
            check=True,
        )
    finally:
        if os.path.exists(wav_path):
            os.remove(wav_path)

def make_stereo(mono, pan=0.0, delay_ms=14.0):
    d = int(SR * delay_ms / 1000.0)
    r = np.roll(mono, d)
    r[:d] = 0.0
    l_gain = np.clip(1.0 - max(0.0, pan), 0.2, 1.0)
    r_gain = np.clip(1.0 + min(0.0, pan), 0.2, 1.0)
    return np.stack([mono * l_gain, r * r_gain], axis=1)

def norm(sig, peak=0.88):
    m = np.max(np.abs(sig)) + 1e-9
    return sig * (peak / m)

def build_sfx():
    rng = np.random.default_rng(2800)

    # 1. ult_ichigo_getsuga: compressed dark blade whoosh + sub-bass crescent release
    t = np.linspace(0, 1.15, int(SR * 1.15), endpoint=False)
    noise = rng.normal(0, 1, len(t))
    env = np.exp(-t * 3.8) * (1 - np.exp(-t * 60))
    sweep = np.sin(2 * np.pi * (420 * np.exp(-t * 2.5) + 55) * t) * np.exp(-t * 3.2)
    blade = np.sin(2 * np.pi * 1180 * t) * np.exp(-t * 14.0) * 0.35
    sig = (sweep * 0.7 + blade + noise * env * 0.45) * env
    save_ogg(make_stereo(norm(sig), 0.05, 11.0), f"{SFX_DIR}/ult_ichigo_getsuga.ogg")

    # 2. ult_toshiro_dragon: deep resonant ice-dragon roar + blizzard wind
    t = np.linspace(0, 1.6, int(SR * 1.6), endpoint=False)
    f0 = 130 * (1 - 0.35 * t / 1.6) + 12 * np.sin(2 * np.pi * 6.5 * t)
    phase = np.cumsum(2 * np.pi * f0 / SR)
    roar = (np.sin(phase) + 0.5 * np.sin(2.01 * phase) + 0.3 * np.sin(3.03 * phase))
    wind = np.convolve(rng.normal(0, 1, len(t)), np.ones(60)/60, mode="same") * 0.65
    env = np.sin(np.pi * np.clip(t / 1.6, 0, 1)) ** 0.7
    save_ogg(make_stereo(norm((roar * 0.6 + wind) * env), -0.05, 18.0), f"{SFX_DIR}/ult_toshiro_dragon.ogg")

    # 3. ult_toshiro_icegrow: crystalline frost chimes
    t = np.linspace(0, 0.75, int(SR * 0.75), endpoint=False)
    sig = np.zeros_like(t)
    for idx, freq in enumerate([1320, 1760, 2349, 3136]):
        st = idx * 0.07
        m = t >= st
        dt = t[m] - st
        sig[m] += np.sin(2 * np.pi * freq * dt) * np.exp(-dt * 10.0) * 0.35
    save_ogg(make_stereo(norm(sig), 0.1, 13.0), f"{SFX_DIR}/ult_toshiro_icegrow.ogg")

    # 4. ult_toshiro_shatter: heavy ice pillar shatter + sub impact
    t = np.linspace(0, 1.1, int(SR * 1.1), endpoint=False)
    sub = np.sin(2 * np.pi * (95 * np.exp(-t * 5) + 38) * t) * np.exp(-t * 4.5)
    glass = np.zeros_like(t)
    for k in range(12):
        st = k * 0.028
        m = t >= st
        dt = t[m] - st
        glass[m] += np.sin(2 * np.pi * (1600 + k * 290) * dt) * np.exp(-dt * 18.0) * 0.22
    crackle = rng.normal(0, 1, len(t)) * np.exp(-t * 8.5) * 0.5
    save_ogg(make_stereo(norm(sub * 0.7 + glass + crackle), 0.0, 15.0), f"{SFX_DIR}/ult_toshiro_shatter.ogg")

    # 5. ult_yamamoto_heat: ultra-low thermal rumble + condensed sear
    t = np.linspace(0, 1.4, int(SR * 1.4), endpoint=False)
    rumble = np.sin(2 * np.pi * 48 * t) + 0.5 * np.sin(2 * np.pi * 72 * t)
    hiss = rng.normal(0, 1, len(t)) * (1 - np.exp(-t * 15)) * np.exp(-t * 2.2)
    sear = np.sin(2 * np.pi * (620 - 340 * t / 1.4) * t) * np.exp(-t * 4.0) * 0.3
    env = np.exp(-t * 1.9) * (1 - np.exp(-t * 35))
    save_ogg(make_stereo(norm((rumble * 0.65 + hiss * 0.5 + sear) * env), 0.0, 16.0), f"{SFX_DIR}/ult_yamamoto_heat.ogg")

    # 6. ult_kenpachi_slam: massive heavy cleaver slam + earth crack
    t = np.linspace(0, 1.2, int(SR * 1.2), endpoint=False)
    thud = np.sin(2 * np.pi * (140 * np.exp(-t * 12) + 36) * t) * np.exp(-t * 5.0)
    crack = rng.normal(0, 1, len(t)) * np.exp(-t * 9.5) * 0.75
    clang = (np.sin(2 * np.pi * 310 * t) + 0.5 * np.sin(2 * np.pi * 515 * t)) * np.exp(-t * 8.0) * 0.4
    save_ogg(make_stereo(norm(thud * 0.85 + crack + clang), 0.0, 12.0), f"{SFX_DIR}/ult_kenpachi_slam.ogg")

    # 7. ult_rukia_silence: eerie hush + pure absolute-zero glass bell
    t = np.linspace(0, 1.35, int(SR * 1.35), endpoint=False)
    bell = (np.sin(2 * np.pi * 1046.5 * t) * 0.6 + np.sin(2 * np.pi * 2093 * t) * 0.28 + np.sin(2 * np.pi * 3136 * t) * 0.15) * np.exp(-t * 2.8)
    breath = np.convolve(rng.normal(0, 1, len(t)), np.ones(120)/120, mode="same") * np.exp(-t * 2.4) * 0.35
    save_ogg(make_stereo(norm(bell + breath), 0.0, 22.0), f"{SFX_DIR}/ult_rukia_silence.ogg")

    # 8. ult_shunsui_koto: somber plucked koto string + water ripple
    t = np.linspace(0, 1.3, int(SR * 1.3), endpoint=False)
    sig = np.zeros_like(t)
    for idx, f in enumerate([220.0, 261.63, 329.63, 440.0]):
        st = idx * 0.11
        m = t >= st
        dt = t[m] - st
        sig[m] += (np.sin(2 * np.pi * f * dt) + 0.4 * np.sin(4 * np.pi * f * dt)) * np.exp(-dt * 4.2) * 0.4
    save_ogg(make_stereo(norm(sig), -0.08, 19.0), f"{SFX_DIR}/ult_shunsui_koto.ogg")

    # 9. ult_urahara_stitch: spatial tear + metallic needle stitch
    t = np.linspace(0, 0.9, int(SR * 0.9), endpoint=False)
    sig = np.zeros_like(t)
    for k in range(5):
        st = k * 0.09
        m = t >= st
        dt = t[m] - st
        sig[m] += np.sin(2 * np.pi * (880 + k * 140) * dt) * np.exp(-dt * 18.0) * 0.4
    tear = rng.normal(0, 1, len(t)) * np.exp(-t * 10.0) * 0.45
    save_ogg(make_stereo(norm(sig + tear), 0.05, 10.0), f"{SFX_DIR}/ult_urahara_stitch.ogg")

    # 10. ult_aizen_mirror: glass shatter + ominous spatial chord
    t = np.linspace(0, 1.3, int(SR * 1.3), endpoint=False)
    chord = (np.sin(2 * np.pi * 110 * t) + np.sin(2 * np.pi * 164.8 * t) + np.sin(2 * np.pi * 233.1 * t)) * np.exp(-t * 2.3) * 0.45
    shatter = np.zeros_like(t)
    for k in range(10):
        st = k * 0.02
        m = t >= st
        dt = t[m] - st
        shatter[m] += np.sin(2 * np.pi * (2200 + k * 310) * dt) * np.exp(-dt * 22.0) * 0.25
    save_ogg(make_stereo(norm(chord + shatter), 0.0, 20.0), f"{SFX_DIR}/ult_aizen_mirror.ogg")

    # 11. ult_yoruichi_thunder: sharp thunderclap + electric crackle
    t = np.linspace(0, 1.0, int(SR * 1.0), endpoint=False)
    zap = np.sin(2 * np.pi * (1800 * np.exp(-t * 18) + 90) * t) * np.exp(-t * 6.0)
    crackle = rng.normal(0, 1, len(t)) * np.exp(-t * 7.5) * 0.7
    save_ogg(make_stereo(norm(zap * 0.65 + crackle), 0.08, 9.0), f"{SFX_DIR}/ult_yoruichi_thunder.ogg")

    # 12. ult_ulquiorra_lanza: deep emerald lance hum + huge detonation
    t = np.linspace(0, 1.5, int(SR * 1.5), endpoint=False)
    hum = np.sin(2 * np.pi * 65 * t) * np.exp(-t * 2.0) * 0.7
    boom = np.sin(2 * np.pi * (120 * np.exp(-t * 6) + 34) * t) * np.exp(-t * 3.1)
    blast = rng.normal(0, 1, len(t)) * np.exp(-t * 4.0) * 0.55
    save_ogg(make_stereo(norm(hum + boom * 0.8 + blast), 0.0, 18.0), f"{SFX_DIR}/ult_ulquiorra_lanza.ogg")

    # 13. ult_uryu_reishi: bowstring snap + high-speed piercing chime
    t = np.linspace(0, 0.85, int(SR * 0.85), endpoint=False)
    snap = np.sin(2 * np.pi * (1400 * np.exp(-t * 14) + 220) * t) * np.exp(-t * 8.0)
    ring = (np.sin(2 * np.pi * 1760 * t) + 0.4 * np.sin(2 * np.pi * 2637 * t)) * np.exp(-t * 5.0) * 0.45
    save_ogg(make_stereo(norm(snap * 0.7 + ring), -0.05, 11.0), f"{SFX_DIR}/ult_uryu_reishi.ogg")

    # 14. ult_grimmjow_roar: feral panther roar + triple claw slash
    t = np.linspace(0, 1.15, int(SR * 1.15), endpoint=False)
    growl = (np.sin(2 * np.pi * 105 * t) + 0.6 * np.sin(2 * np.pi * 158 * t) + 0.4 * rng.normal(0, 1, len(t))) * np.exp(-t * 3.0)
    claws = np.zeros_like(t)
    for k in range(3):
        st = 0.08 * k
        m = t >= st
        dt = t[m] - st
        claws[m] += rng.normal(0, 1, len(dt)) * np.exp(-dt * 18.0) * 0.45
    save_ogg(make_stereo(norm(growl * 0.7 + claws), 0.0, 12.0), f"{SFX_DIR}/ult_grimmjow_roar.ogg")

    # 15. ult_renji_zabimaru: metallic segmented whip snap + heavy thud
    t = np.linspace(0, 1.1, int(SR * 1.1), endpoint=False)
    sig = np.zeros_like(t)
    for k in range(6):
        st = k * 0.045
        m = t >= st
        dt = t[m] - st
        sig[m] += (np.sin(2 * np.pi * (420 + k * 75) * dt) + 0.5 * np.sin(2 * np.pi * (890 + k * 110) * dt)) * np.exp(-dt * 15.0) * 0.3
    thud = np.sin(2 * np.pi * 62 * t) * np.exp(-t * 5.5) * 0.5
    save_ogg(make_stereo(norm(sig + thud), 0.0, 13.0), f"{SFX_DIR}/ult_renji_zabimaru.ogg")
    print("Generated 15 bespoke ultimate SFX OGGs!")

def build_bgm():
    # 14 distinct hero Bankai BGM cues (20s seamless loops, distinct BPM, root, scale, timbre)
    profiles = {
        "ichigo":    dict(bpm=152, root=146.83, scale=[0, 3, 5, 7, 10, 12], mode="drive"),
        "byakuya":   dict(bpm=128, root=220.00, scale=[0, 2, 3, 7, 8, 12],  mode="koto_noble"),
        "toshiro":   dict(bpm=134, root=196.00, scale=[0, 2, 3, 5, 7, 10],  mode="ice_bell"),
        "yamamoto":  dict(bpm=112, root=110.00, scale=[0, 1, 4, 5, 7, 8],   mode="taiko_inferno"),
        "kenpachi":  dict(bpm=160, root=123.47, scale=[0, 3, 6, 7, 10, 12], mode="heavy_rock"),
        "rukia":     dict(bpm=96,  root=246.94, scale=[0, 2, 3, 7, 11, 12], mode="glass_zero"),
        "shunsui":   dict(bpm=104, root=164.81, scale=[0, 1, 5, 7, 8, 12],  mode="shamisen_dark"),
        "urahara":   dict(bpm=130, root=174.61, scale=[0, 2, 4, 6, 9, 11],  mode="tactical"),
        "aizen":     dict(bpm=118, root=138.59, scale=[0, 1, 4, 7, 8, 11],  mode="choir_warp"),
        "yoruichi":  dict(bpm=164, root=207.65, scale=[0, 3, 5, 7, 10, 12], mode="electro_rush"),
        "ulquiorra": dict(bpm=116, root=130.81, scale=[0, 1, 3, 7, 8, 12],  mode="espada_dark"),
        "uryu":      dict(bpm=140, root=261.63, scale=[0, 2, 4, 7, 9, 12],  mode="quincy_harp"),
        "grimmjow":  dict(bpm=158, root=146.83, scale=[0, 3, 5, 6, 7, 10],  mode="feral_metal"),
        "renji":     dict(bpm=144, root=130.81, scale=[0, 3, 5, 7, 10, 12], mode="warrior_drum"),
    }
    dur = 16.0
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    for hid, cfg in profiles.items():
        beat_dur = 60.0 / cfg["bpm"]
        step_dur = beat_dur / 2.0
        n_steps = int(dur / step_dur)
        mono = np.zeros_like(t)
        rng = np.random.default_rng(abs(hash(hid)) % (2**31))

        # Bass + Kick pulse
        for s in range(n_steps):
            st = s * step_dur
            en = min(dur, st + step_dur)
            m = (t >= st) & (t < en)
            dt = t[m] - st
            semi = cfg["scale"][(s * 2) % len(cfg["scale"])]
            f_bass = (cfg["root"] * 0.5) * (2.0 ** (semi / 12.0))
            if cfg["mode"] in ("drive", "heavy_rock", "feral_metal", "electro_rush"):
                bass = np.tanh(2.2 * np.sin(2 * np.pi * f_bass * dt)) * np.exp(-dt * 4.5) * 0.42
            else:
                bass = np.sin(2 * np.pi * f_bass * dt) * np.exp(-dt * 3.0) * 0.45
            mono[m] += bass

            # Kick on even steps
            if s % 2 == 0:
                kick = np.sin(2 * np.pi * (110 * np.exp(-dt * 22) + 42) * dt) * np.exp(-dt * 12.0) * 0.55
                mono[m] += kick

            # Lead motif
            if s % 2 == 0 or rng.random() < 0.65:
                l_semi = cfg["scale"][(s * 3 + 1) % len(cfg["scale"])]
                f_lead = cfg["root"] * 2.0 * (2.0 ** (l_semi / 12.0))
                if cfg["mode"] in ("ice_bell", "glass_zero", "quincy_harp"):
                    lead = (np.sin(2 * np.pi * f_lead * dt) + 0.35 * np.sin(4 * np.pi * f_lead * dt)) * np.exp(-dt * 5.0) * 0.30
                elif cfg["mode"] in ("koto_noble", "shamisen_dark"):
                    lead = (np.sin(2 * np.pi * f_lead * dt) + 0.5 * np.sin(3 * np.pi * f_lead * dt)) * np.exp(-dt * 7.5) * 0.32
                else:
                    lead = np.tanh(1.6 * np.sin(2 * np.pi * f_lead * dt) + 0.4 * np.sin(4 * np.pi * f_lead * dt)) * np.exp(-dt * 4.5) * 0.28
                mono[m] += lead

        # Smooth loop fade (25ms)
        fade = int(SR * 0.025)
        mono[:fade] *= np.linspace(0, 1, fade)
        mono[-fade:] *= np.linspace(1, 0, fade)
        save_ogg(make_stereo(norm(mono, 0.82), 0.0, 14.0), f"{BGM_DIR}/bankai_{hid}.ogg", q="3")
    print("Generated 14 bespoke hero Bankai BGM OGGs!")

if __name__ == "__main__":
    build_sfx()
    build_bgm()
