// entry of the cinematic (non-cartoon) films: TOON_ENTRY=src/film.ts with foto.mjs / render.mjs. The story exports FILM (engine/film/Film.tsx)
import {registerRoot} from 'remotion'; import {FilmRoot} from './engine/film/Film';
registerRoot(FilmRoot);
