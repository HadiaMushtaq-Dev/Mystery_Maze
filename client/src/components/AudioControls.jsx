import { Volume2, VolumeX } from 'lucide-react';
import { useEffect, useState } from 'react';

const MUSIC_SOURCE = '/audio/mystery-maze-detective-theme.mp3';
const sharedAudio = new Audio(MUSIC_SOURCE);
sharedAudio.loop = true;
sharedAudio.preload = 'auto';
const AUDIO_PREFERENCE_EVENT = 'mystery-audio-preference';

function getAudioPreference() {
  const preference = localStorage.getItem('mystery-audio-v2');
  if (preference !== null) return preference !== 'off';
  return true;
}

function setAudioPreference(enabled) {
  localStorage.setItem('mystery-audio-v2', enabled ? 'on' : 'off');
  window.dispatchEvent(new CustomEvent(AUDIO_PREFERENCE_EVENT, { detail: enabled }));
}

export default function AudioControls() {
  const [enabled, setEnabled] = useState(getAudioPreference);

  useEffect(() => {
    const syncPreference = (event) => setEnabled(event.detail);
    window.addEventListener(AUDIO_PREFERENCE_EVENT, syncPreference);

    const resumeOnInteraction = () => {
      if (getAudioPreference() && sharedAudio.paused) {
        sharedAudio.play().catch(() => {});
      }
    };

    if (getAudioPreference()) {
      sharedAudio.play().catch(() => {});
    }
    window.addEventListener('pointerdown', resumeOnInteraction, { once: true });
    window.addEventListener('keydown', resumeOnInteraction, { once: true });

    return () => {
      window.removeEventListener(AUDIO_PREFERENCE_EVENT, syncPreference);
      window.removeEventListener('pointerdown', resumeOnInteraction);
      window.removeEventListener('keydown', resumeOnInteraction);
    };
  }, []);

  function toggle() {
    if (!sharedAudio.paused) {
      sharedAudio.pause();
      setEnabled(false);
      setAudioPreference(false);
      return;
    }
    sharedAudio.play().then(() => {
      setEnabled(true);
      setAudioPreference(true);
    }).catch(() => {
      setEnabled(true);
    });
  }

  return <div className="audio-control">
    <button className="icon-button" title={enabled ? 'Mute ambience' : 'Enable ambience'} onClick={toggle}>
      {enabled ? <Volume2 size={17} /> : <VolumeX size={17} />}
    </button>
  </div>;
}
