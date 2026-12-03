import { useCallback, useEffect, useRef, useState } from 'react';
import { createTransport } from './audio.js';

export default function useTransport({ out, song }) {
  const transport = useRef(null);
  const audioRef = useRef({ playing: false, clock: null });
  const [sound, setSound] = useState({ state: 'off', song: null });

  useEffect(() => {
    const audio = audioRef.current;
    const engine = createTransport(setSound);
    transport.current = engine;
    audio.clock = engine.clock;
    return () => {
      audio.clock = null;
      engine.close();
      transport.current = null;
    };
  }, []);
  useEffect(() => {
    const audio = audioRef.current;
    audio.playing = sound.state === 'playing';
    return () => { audio.playing = false; };
  }, [sound.state]);
  useEffect(() => transport.current?.setOn(out), [out]);
  useEffect(() => transport.current?.setSong(song), [song]);

  const unlock = useCallback(() => transport.current?.unlock(), []);
  return { sound, transport, unlock, audioRef };
}
